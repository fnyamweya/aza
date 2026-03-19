import { DomainEvent } from '../event-bus/event.types';

export interface Projection {
  readonly eventType: string;
  apply(event: DomainEvent): Promise<void>;
}
