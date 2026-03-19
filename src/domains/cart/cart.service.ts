import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EVENT_TYPES } from '../../common/constants/event-types';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { AddCartItemInput, RemoveCartItemInput } from './cart.schemas';

interface CartItem {
  productId: string;
  quantity: number;
  unitPriceMinor: number;
  currencyCode: string;
}

export interface CartRecord {
  tenantId: string;
  customerId: string;
  items: CartItem[];
  updatedAt: string;
}

@Injectable()
export class CartService {
  private readonly carts = new Map<string, CartRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async addItem(input: AddCartItemInput): Promise<CartRecord> {
    const key = this.key(input.tenantId, input.customerId);
    const current = this.carts.get(key) ?? {
      tenantId: input.tenantId,
      customerId: input.customerId,
      items: [],
      updatedAt: new Date().toISOString(),
    };

    const existing = current.items.find((item) => item.productId === input.productId);
    if (existing) {
      existing.quantity += input.quantity;
      existing.unitPriceMinor = input.unitPriceMinor;
      existing.currencyCode = input.currencyCode;
    } else {
      current.items.push({
        productId: input.productId,
        quantity: input.quantity,
        unitPriceMinor: input.unitPriceMinor,
        currencyCode: input.currencyCode,
      });
    }

    current.updatedAt = new Date().toISOString();
    this.carts.set(key, current);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: key,
      aggregateType: 'cart',
      eventType: EVENT_TYPES.CART_ITEM_ADDED,
      payload: {
        tenantId: input.tenantId,
        customerId: input.customerId,
        productId: input.productId,
        quantity: input.quantity,
      },
      metadata: createEventMetadata('cart', input.tenantId, input.customerId),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);

    return current;
  }

  async removeItem(input: RemoveCartItemInput): Promise<CartRecord> {
    const key = this.key(input.tenantId, input.customerId);
    const current = this.carts.get(key) ?? {
      tenantId: input.tenantId,
      customerId: input.customerId,
      items: [],
      updatedAt: new Date().toISOString(),
    };

    current.items = current.items.filter((item) => item.productId !== input.productId);
    current.updatedAt = new Date().toISOString();
    this.carts.set(key, current);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: key,
      aggregateType: 'cart',
      eventType: EVENT_TYPES.CART_ITEM_REMOVED,
      payload: {
        tenantId: input.tenantId,
        customerId: input.customerId,
        productId: input.productId,
      },
      metadata: createEventMetadata('cart', input.tenantId, input.customerId),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);

    return current;
  }

  async getCart(tenantId: string, customerId: string): Promise<CartRecord> {
    const key = this.key(tenantId, customerId);
    return (
      this.carts.get(key) ?? {
        tenantId,
        customerId,
        items: [],
        updatedAt: new Date().toISOString(),
      }
    );
  }

  private key(tenantId: string, customerId: string): string {
    return `${tenantId}:${customerId}`;
  }
}
