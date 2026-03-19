import { Injectable, OnModuleInit } from '@nestjs/common';
import { ReadModelRepository } from '../../infrastructure/cqrs/read-model.repository';
import { ProjectionRunner } from '../../infrastructure/cqrs/projection.runner';
import { Projection } from '../../infrastructure/cqrs/projection.types';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';

const PRODUCT_INDEX_NAMESPACE = 'products_index';

@Injectable()
export class ProductCreatedProjection implements Projection {
  readonly eventType = 'product.created';

  constructor(private readonly readModelRepository: ReadModelRepository) {}

  async apply(event: DomainEvent): Promise<void> {
    await this.readModelRepository.upsert(PRODUCT_INDEX_NAMESPACE, event.aggregateId, {
      productId: event.aggregateId,
      tenantId: event.payload.tenantId,
      name: event.payload.name,
      slug: event.payload.slug,
      priceMinor: event.payload.priceMinor,
      currencyCode: event.payload.currencyCode,
      available: 0,
      inStock: false,
      updatedAt: new Date().toISOString(),
    });
  }
}

@Injectable()
export class InventoryChangedProjection implements Projection {
  readonly eventType = 'inventory.stock_changed';

  constructor(private readonly readModelRepository: ReadModelRepository) {}

  async apply(event: DomainEvent): Promise<void> {
    const productId = String(event.payload.productId ?? event.aggregateId);
    await this.readModelRepository.patch(PRODUCT_INDEX_NAMESPACE, productId, {
      available: event.payload.available,
      inStock: Number(event.payload.available ?? 0) > 0,
      updatedAt: new Date().toISOString(),
    });
  }
}

@Injectable()
export class SearchProjectionRegistrar implements OnModuleInit {
  constructor(
    private readonly runner: ProjectionRunner,
    private readonly productCreatedProjection: ProductCreatedProjection,
    private readonly inventoryChangedProjection: InventoryChangedProjection,
  ) {}

  onModuleInit(): void {
    this.runner.register(this.productCreatedProjection);
    this.runner.register(this.inventoryChangedProjection);
  }
}
