import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { EventBusService } from '../event-bus/event-bus.service';
import { DomainEvent } from '../event-bus/event.types';
import { Projection } from './projection.types';

@Injectable()
export class ProjectionRunner implements OnModuleDestroy {
  private readonly projections = new Map<string, Projection[]>();
  private unsubscribeAll: (() => void) | null = null;

  constructor(private readonly eventBus: EventBusService) {
    this.unsubscribeAll = this.eventBus.subscribe('*', async (event) => this.dispatch(event));
  }

  register(projection: Projection): void {
    const items = this.projections.get(projection.eventType) ?? [];
    items.push(projection);
    this.projections.set(projection.eventType, items);
  }

  private async dispatch(event: DomainEvent): Promise<void> {
    const handlers = this.projections.get(event.eventType) ?? [];
    for (const projection of handlers) {
      await projection.apply(event);
    }
  }

  onModuleDestroy(): void {
    this.unsubscribeAll?.();
    this.unsubscribeAll = null;
  }
}
