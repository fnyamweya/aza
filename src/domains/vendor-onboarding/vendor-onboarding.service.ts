import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { StartOnboardingInput } from './vendor-onboarding.schemas';

type OnboardingStatus = 'started' | 'kyc_submitted' | 'kyc_verified' | 'approved' | 'rejected' | 'completed';

export interface OnboardingRecord {
  id: string;
  vendorName: string;
  contactEmail: string;
  contactPhone?: string;
  businessType: string;
  countryCode: string;
  status: OnboardingStatus;
  steps: string[];
  createdAt: string;
}

@Injectable()
export class VendorOnboardingService {
  private readonly applications = new Map<string, OnboardingRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async start(input: StartOnboardingInput): Promise<OnboardingRecord> {
    const record: OnboardingRecord = {
      id: randomUUID(),
      vendorName: input.vendorName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      businessType: input.businessType,
      countryCode: input.countryCode,
      status: 'started',
      steps: ['started'],
      createdAt: new Date().toISOString(),
    };

    this.applications.set(record.id, record);
    await this.emitEvent(record, 'onboarding.started');
    return record;
  }

  async submitKyc(applicationId: string): Promise<OnboardingRecord> {
    const record = this.getOrThrow(applicationId);
    record.status = 'kyc_submitted';
    record.steps.push('kyc_submitted');
    await this.emitEvent(record, 'onboarding.kyc_submitted');
    return record;
  }

  async approve(applicationId: string): Promise<OnboardingRecord> {
    const record = this.getOrThrow(applicationId);
    record.status = 'approved';
    record.steps.push('approved');
    await this.emitEvent(record, 'onboarding.application_approved');
    return record;
  }

  async complete(applicationId: string): Promise<OnboardingRecord> {
    const record = this.getOrThrow(applicationId);
    record.status = 'completed';
    record.steps.push('completed');
    await this.emitEvent(record, 'onboarding.completed');
    return record;
  }

  async getById(applicationId: string): Promise<OnboardingRecord | null> {
    return this.applications.get(applicationId) ?? null;
  }

  private getOrThrow(id: string): OnboardingRecord {
    const record = this.applications.get(id);
    if (!record) {
      throw new Error('Application not found');
    }

    return record;
  }

  private async emitEvent(record: OnboardingRecord, eventType: string): Promise<void> {
    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'onboarding',
      eventType,
      payload: { applicationId: record.id, vendorName: record.vendorName, status: record.status },
      metadata: createEventMetadata('vendor-onboarding', null, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }
}
