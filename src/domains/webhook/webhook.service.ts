import { Injectable, OnModuleInit } from '@nestjs/common';
import { createHmac, randomUUID } from 'crypto';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateWebhookEndpointInput } from './webhook.schemas';

interface WebhookEndpoint {
  id: string;
  tenantId?: string;
  name: string;
  url: string;
  secret: string;
  events: string[];
  headers: Record<string, string>;
  isActive: boolean;
  failureCount: number;
}

interface WebhookDelivery {
  id: string;
  endpointId: string;
  eventType: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'delivered' | 'failed';
  attempts: number;
  createdAt: string;
}

@Injectable()
export class WebhookService implements OnModuleInit {
  private readonly endpoints = new Map<string, WebhookEndpoint>();
  private readonly deliveries: WebhookDelivery[] = [];

  constructor(private readonly eventBus: EventBusService) {}

  onModuleInit(): void {
    // Listen for all events and dispatch to registered webhook endpoints
    this.eventBus.subscribe('*', async (event) => this.dispatch(event));
  }

  async register(input: CreateWebhookEndpointInput): Promise<WebhookEndpoint> {
    const endpoint: WebhookEndpoint = {
      id: randomUUID(),
      tenantId: input.tenantId,
      name: input.name,
      url: input.url,
      secret: randomUUID(),
      events: input.events,
      headers: input.headers ?? {},
      isActive: true,
      failureCount: 0,
    };

    this.endpoints.set(endpoint.id, endpoint);
    return endpoint;
  }

  async getDeliveries(endpointId: string): Promise<WebhookDelivery[]> {
    return this.deliveries.filter((d) => d.endpointId === endpointId);
  }

  private async dispatch(event: DomainEvent): Promise<void> {
    for (const endpoint of this.endpoints.values()) {
      if (!endpoint.isActive) {
        continue;
      }

      const matched = endpoint.events.some((pattern) => {
        if (pattern === '*') {
          return true;
        }

        return event.eventType === pattern || event.eventType.startsWith(`${pattern}.`);
      });

      if (!matched) {
        continue;
      }

      const delivery: WebhookDelivery = {
        id: randomUUID(),
        endpointId: endpoint.id,
        eventType: event.eventType,
        payload: event.payload,
        status: 'pending',
        attempts: 0,
        createdAt: new Date().toISOString(),
      };

      this.deliveries.push(delivery);

      // Simulate delivery
      delivery.status = 'delivered';
      delivery.attempts = 1;
    }
  }

  signPayload(secret: string, payload: Record<string, unknown>): string {
    return createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
  }
}
