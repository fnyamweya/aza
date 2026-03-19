import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EVENT_TYPES } from '../../common/constants/event-types';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { ReserveStockInput, SetStockInput } from './inventory.schemas';

export interface StockRecord {
  tenantId: string;
  productId: string;
  onHand: number;
  reserved: number;
}

@Injectable()
export class InventoryService {
  private readonly stockByProduct = new Map<string, StockRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async setStock(input: SetStockInput): Promise<StockRecord> {
    const current = this.stockByProduct.get(input.productId);
    const next: StockRecord = {
      tenantId: input.tenantId,
      productId: input.productId,
      onHand: input.quantity,
      reserved: current?.reserved ?? 0,
    };

    if (next.reserved > next.onHand) {
      throw new BadRequestException('Reserved stock cannot exceed on hand stock');
    }

    this.stockByProduct.set(input.productId, next);
    await this.emitStockChanged(next);
    return next;
  }

  async reserveStock(input: ReserveStockInput): Promise<StockRecord> {
    const current = this.stockByProduct.get(input.productId) ?? {
      tenantId: input.tenantId,
      productId: input.productId,
      onHand: 0,
      reserved: 0,
    };

    const available = current.onHand - current.reserved;
    if (available < input.quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    const next: StockRecord = { ...current, reserved: current.reserved + input.quantity };
    this.stockByProduct.set(input.productId, next);
    await this.emitStockChanged(next);
    return next;
  }

  async getStock(productId: string): Promise<StockRecord | null> {
    return this.stockByProduct.get(productId) ?? null;
  }

  private async emitStockChanged(record: StockRecord): Promise<void> {
    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.productId,
      aggregateType: 'inventory',
      eventType: EVENT_TYPES.INVENTORY_STOCK_CHANGED,
      payload: {
        productId: record.productId,
        tenantId: record.tenantId,
        onHand: record.onHand,
        reserved: record.reserved,
        available: record.onHand - record.reserved,
      },
      metadata: createEventMetadata('inventory', record.tenantId, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
  }
}
