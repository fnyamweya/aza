import { z } from 'zod';

export const DomainEventMetadataSchema = z.object({
  correlationId: z.string().uuid(),
  causationId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  tenantId: z.string().uuid().nullable(),
  timestamp: z.string().datetime(),
  traceId: z.string(),
  spanId: z.string(),
  version: z.number().int().positive(),
  source: z.string(),
});

export type DomainEventMetadata = z.infer<typeof DomainEventMetadataSchema>;

export const DomainEventSchema = z.object({
  id: z.string().uuid(),
  aggregateId: z.string().uuid(),
  aggregateType: z.string(),
  eventType: z.string(),
  payload: z.record(z.unknown()),
  metadata: DomainEventMetadataSchema,
  sequenceNumber: z.number().int().nonnegative(),
});

export type DomainEvent = z.infer<typeof DomainEventSchema>;
