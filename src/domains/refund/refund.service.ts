import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateRefundInput, RefundStatus } from './refund.schemas';

interface RefundItem {
  orderItemId: string;
  quantity: number;
  unitRefundAmountMinor: number;
}

export interface RefundRecord {
  id: string;
  tenantId: string;
  orderId: string;
  paymentId: string;
  amountMinor: number;
  currencyCode: string;
  reason: string;
  items: RefundItem[];
  status: RefundStatus;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class RefundService {
  private readonly refunds = new Map<string, RefundRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async create(input: CreateRefundInput): Promise<RefundRecord> {
    const now = new Date().toISOString();
    const record: RefundRecord = {
      id: randomUUID(),
      tenantId: input.tenantId,
      orderId: input.orderId,
      paymentId: input.paymentId,
      amountMinor: input.amountMinor,
      currencyCode: input.currencyCode,
      reason: input.reason,
      items: input.items,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    this.refunds.set(record.id, record);
    await this.emitEvent(record, 'refund.created');
    return record;
  }

  async approve(refundId: string): Promise<RefundRecord> {
    const record = this.getOrThrow(refundId);
    record.status = 'approved';
    record.updatedAt = new Date().toISOString();
    await this.emitEvent(record, 'refund.approved');
    return record;
  }

  async complete(refundId: string): Promise<RefundRecord> {
    const record = this.getOrThrow(refundId);
    record.status = 'completed';
    record.updatedAt = new Date().toISOString();
    await this.emitEvent(record, 'refund.completed');
    return record;
  }

  async getById(refundId: string): Promise<RefundRecord | null> {
    return this.refunds.get(refundId) ?? null;
  }

  private getOrThrow(refundId: string): RefundRecord {
    const record = this.refunds.get(refundId);
    if (!record) {
      throw new NotFoundException('Refund not found');
    }

    return record;
  }

  private async emitEvent(record: RefundRecord, eventType: string): Promise<void> {
    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'refund',
      eventType,
      payload: {
        refundId: record.id,
        orderId: record.orderId,
        paymentId: record.paymentId,
        tenantId: record.tenantId,
        amountMinor: record.amountMinor,
        currencyCode: record.currencyCode,
        status: record.status,
      },
      metadata: createEventMetadata('refund', record.tenantId, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }
}
