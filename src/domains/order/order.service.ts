import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EVENT_TYPES } from '../../common/constants/event-types';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateOrderInput } from './order.schemas';

interface OrderItem {
  productId: string;
  quantity: number;
  unitPriceMinor: number;
  currencyCode: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  tenantId: string;
  customerId: string;
  status: 'pending' | 'confirmed';
  totalMinor: number;
  currencyCode: string;
  items: OrderItem[];
  createdAt: string;
}

@Injectable()
export class OrderService {
  private readonly orders = new Map<string, OrderRecord>();
  private sequence = 1;

  constructor(private readonly eventBus: EventBusService) {}

  async create(input: CreateOrderInput): Promise<OrderRecord> {
    const currencies = new Set(input.items.map((item) => item.currencyCode));
    if (currencies.size !== 1) {
      throw new BadRequestException('All order items must share the same currency');
    }

    const id = randomUUID();
    const totalMinor = input.items.reduce((sum, item) => sum + item.unitPriceMinor * item.quantity, 0);
    const record: OrderRecord = {
      id,
      orderNumber: `ORD-${this.sequence.toString().padStart(6, '0')}`,
      tenantId: input.tenantId,
      customerId: input.customerId,
      status: 'pending',
      totalMinor,
      currencyCode: input.items[0].currencyCode,
      items: input.items,
      createdAt: new Date().toISOString(),
    };

    this.sequence += 1;
    this.orders.set(record.id, record);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'order',
      eventType: EVENT_TYPES.ORDER_CREATED,
      payload: {
        orderId: record.id,
        orderNumber: record.orderNumber,
        tenantId: record.tenantId,
        customerId: record.customerId,
        totalMinor: record.totalMinor,
        currencyCode: record.currencyCode,
        itemCount: record.items.length,
      },
      metadata: createEventMetadata('order', record.tenantId, record.customerId),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);

    return record;
  }

  async getById(orderId: string): Promise<OrderRecord | null> {
    return this.orders.get(orderId) ?? null;
  }
}
