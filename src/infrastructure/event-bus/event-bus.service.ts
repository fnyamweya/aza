import { Injectable } from '@nestjs/common';
import { DomainEvent, DomainEventSchema } from './event.types';

type EventHandler = (event: DomainEvent) => Promise<void> | void;

@Injectable()
export class EventBusService {
  private readonly eventStore: DomainEvent[] = [];
  private readonly subscribers = new Map<string, Set<EventHandler>>();

  subscribe(eventType: string, handler: EventHandler): () => void {
    const handlers = this.subscribers.get(eventType) ?? new Set<EventHandler>();
    handlers.add(handler);
    this.subscribers.set(eventType, handlers);

    return () => {
      const current = this.subscribers.get(eventType);
      if (!current) {
        return;
      }

      current.delete(handler);
      if (current.size === 0) {
        this.subscribers.delete(eventType);
      }
    };
  }

  async publish(event: DomainEvent): Promise<void> {
    const validated = DomainEventSchema.parse(event);
    this.eventStore.push(validated);

    const exact = this.subscribers.get(validated.eventType) ?? new Set<EventHandler>();
    const wildcard = this.subscribers.get('*') ?? new Set<EventHandler>();

    for (const handler of [...exact, ...wildcard]) {
      await handler(validated);
    }
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }

  async getEventsByAggregate(aggregateId: string): Promise<DomainEvent[]> {
    return this.eventStore.filter((event) => event.aggregateId === aggregateId);
  }
}
