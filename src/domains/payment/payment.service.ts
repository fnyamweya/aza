import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { InitiatePaymentInput, PaymentStatus } from './payment.schemas';

export interface PaymentRecord {
  id: string;
  tenantId: string;
  orderId: string;
  amountMinor: number;
  currencyCode: string;
  provider: string;
  customerRef?: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class PaymentService {
  private readonly payments = new Map<string, PaymentRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async initiate(input: InitiatePaymentInput): Promise<PaymentRecord> {
    const now = new Date().toISOString();
    const record: PaymentRecord = {
      id: randomUUID(),
      tenantId: input.tenantId,
      orderId: input.orderId,
      amountMinor: input.amountMinor,
      currencyCode: input.currencyCode,
      provider: input.provider,
      customerRef: input.customerRef,
      status: 'initiated',
      createdAt: now,
      updatedAt: now,
    };

    this.payments.set(record.id, record);

    await this.emitEvent(record, 'payment.transaction.initiated');
    return record;
  }

  async complete(paymentId: string): Promise<PaymentRecord> {
    const record = this.payments.get(paymentId);
    if (!record) {
      throw new Error('Payment not found');
    }

    record.status = 'completed';
    record.updatedAt = new Date().toISOString();
    await this.emitEvent(record, 'payment.transaction.completed');
    return record;
  }

  async fail(paymentId: string): Promise<PaymentRecord> {
    const record = this.payments.get(paymentId);
    if (!record) {
      throw new Error('Payment not found');
    }

    record.status = 'failed';
    record.updatedAt = new Date().toISOString();
    await this.emitEvent(record, 'payment.transaction.failed');
    return record;
  }

  async getById(paymentId: string): Promise<PaymentRecord | null> {
    return this.payments.get(paymentId) ?? null;
  }

  private async emitEvent(record: PaymentRecord, eventType: string): Promise<void> {
    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'payment',
      eventType,
      payload: {
        paymentId: record.id,
        orderId: record.orderId,
        tenantId: record.tenantId,
        amountMinor: record.amountMinor,
        currencyCode: record.currencyCode,
        provider: record.provider,
        status: record.status,
      },
      metadata: createEventMetadata('payment', record.tenantId, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }
}
