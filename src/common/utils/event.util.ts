import { randomUUID } from 'crypto';
import { DomainEventMetadata } from '../../infrastructure/event-bus/event.types';

export function createEventMetadata(source: string, tenantId: string | null, userId: string | null): DomainEventMetadata {
  return {
    correlationId: randomUUID(),
    causationId: randomUUID(),
    userId,
    tenantId,
    timestamp: new Date().toISOString(),
    traceId: randomUUID().replace(/-/g, ''),
    spanId: randomUUID().replace(/-/g, '').slice(0, 16),
    version: 1,
    source,
  };
}
