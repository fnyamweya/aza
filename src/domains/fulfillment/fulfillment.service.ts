import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateFulfillmentInput, FulfillmentStatus } from './fulfillment.schemas';

interface FulfillmentItem {
  productId: string;
  quantity: number;
}

export interface FulfillmentRecord {
  id: string;
  tenantId: string;
  orderId: string;
  items: FulfillmentItem[];
  status: FulfillmentStatus;
  shippingCarrier?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class FulfillmentService {
  private readonly fulfillments = new Map<string, FulfillmentRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async create(input: CreateFulfillmentInput): Promise<FulfillmentRecord> {
    const now = new Date().toISOString();
    const record: FulfillmentRecord = {
      id: randomUUID(),
      tenantId: input.tenantId,
      orderId: input.orderId,
      items: input.items,
      status: 'created',
      shippingCarrier: input.shippingCarrier,
      trackingNumber: input.trackingNumber,
      createdAt: now,
      updatedAt: now,
    };

    this.fulfillments.set(record.id, record);
    await this.emitEvent(record, 'fulfillment.created');
    return record;
  }

  async ship(fulfillmentId: string, trackingNumber?: string): Promise<FulfillmentRecord> {
    const record = this.getOrThrow(fulfillmentId);
    record.status = 'shipped';
    record.updatedAt = new Date().toISOString();
    if (trackingNumber) {
      record.trackingNumber = trackingNumber;
    }

    await this.emitEvent(record, 'fulfillment.shipped');
    return record;
  }

  async deliver(fulfillmentId: string): Promise<FulfillmentRecord> {
    const record = this.getOrThrow(fulfillmentId);
    record.status = 'delivered';
    record.updatedAt = new Date().toISOString();
    await this.emitEvent(record, 'fulfillment.delivered');
    return record;
  }

  async getById(fulfillmentId: string): Promise<FulfillmentRecord | null> {
    return this.fulfillments.get(fulfillmentId) ?? null;
  }

  private getOrThrow(fulfillmentId: string): FulfillmentRecord {
    const record = this.fulfillments.get(fulfillmentId);
    if (!record) {
      throw new NotFoundException('Fulfillment not found');
    }

    return record;
  }

  private async emitEvent(record: FulfillmentRecord, eventType: string): Promise<void> {
    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'fulfillment',
      eventType,
      payload: {
        fulfillmentId: record.id,
        orderId: record.orderId,
        tenantId: record.tenantId,
        status: record.status,
        trackingNumber: record.trackingNumber,
      },
      metadata: createEventMetadata('fulfillment', record.tenantId, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }
}
