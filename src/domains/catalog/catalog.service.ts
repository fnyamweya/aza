import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EVENT_TYPES } from '../../common/constants/event-types';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateProductInput } from './catalog.schemas';

export interface ProductRecord {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  descriptionShort?: string;
  priceMinor: number;
  currencyCode: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class CatalogService {
  private readonly products = new Map<string, ProductRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async createProduct(input: CreateProductInput): Promise<ProductRecord> {
    const now = new Date().toISOString();
    const baseProduct = {
      id: randomUUID(),
      tenantId: input.tenantId,
      name: input.name,
      slug: input.slug,
      priceMinor: input.priceMinor,
      currencyCode: input.currencyCode,
      createdAt: now,
      updatedAt: now,
    };
    const product: ProductRecord = {
      ...baseProduct,
      ...(input.descriptionShort ? { descriptionShort: input.descriptionShort } : {}),
    };

    this.products.set(product.id, product);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: product.id,
      aggregateType: 'product',
      eventType: EVENT_TYPES.PRODUCT_CREATED,
      payload: {
        productId: product.id,
        tenantId: product.tenantId,
        name: product.name,
        slug: product.slug,
        priceMinor: product.priceMinor,
        currencyCode: product.currencyCode,
      },
      metadata: createEventMetadata('catalog', product.tenantId, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);

    return product;
  }

  async getProduct(productId: string): Promise<ProductRecord> {
    const product = this.products.get(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async listProducts(tenantId: string): Promise<ProductRecord[]> {
    return Array.from(this.products.values()).filter((p) => p.tenantId === tenantId);
  }
}
