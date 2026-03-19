import { Injectable } from '@nestjs/common';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { randomUUID } from 'crypto';
import { SetConfigInput, SetFeatureFlagInput } from './configuration.schemas';

interface FeatureFlag {
  key: string;
  enabled: boolean;
  rolloutPercentage?: number;
  tenantIds?: string[];
}

@Injectable()
export class ConfigurationService {
  private readonly configs = new Map<string, unknown>();
  private readonly flags = new Map<string, FeatureFlag>();

  constructor(private readonly eventBus: EventBusService) {}

  async setConfig(input: SetConfigInput): Promise<void> {
    const storeKey = input.tenantId ? `${input.tenantId}:${input.key}` : input.key;
    this.configs.set(storeKey, input.value);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: storeKey,
      aggregateType: 'config',
      eventType: input.scope === 'tenant' ? 'config.tenant.updated' : 'config.platform.updated',
      payload: { key: input.key, tenantId: input.tenantId },
      metadata: createEventMetadata('configuration', input.tenantId ?? null, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }

  getConfig(key: string, tenantId?: string): unknown {
    const tenantKey = tenantId ? `${tenantId}:${key}` : null;
    if (tenantKey && this.configs.has(tenantKey)) {
      return this.configs.get(tenantKey);
    }

    return this.configs.get(key) ?? null;
  }

  async setFeatureFlag(input: SetFeatureFlagInput): Promise<void> {
    this.flags.set(input.key, {
      key: input.key,
      enabled: input.enabled,
      rolloutPercentage: input.rolloutPercentage,
      tenantIds: input.tenantIds,
    });

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: input.key,
      aggregateType: 'feature_flag',
      eventType: 'config.feature_flag.toggled',
      payload: { key: input.key, enabled: input.enabled },
      metadata: createEventMetadata('configuration', null, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }

  isEnabled(flagKey: string, tenantId?: string): boolean {
    const flag = this.flags.get(flagKey);
    if (!flag) {
      return false;
    }

    if (!flag.enabled) {
      return false;
    }

    if (flag.tenantIds && tenantId) {
      return flag.tenantIds.includes(tenantId);
    }

    return true;
  }
}
