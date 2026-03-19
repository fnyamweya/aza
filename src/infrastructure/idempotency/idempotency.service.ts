import { Injectable } from '@nestjs/common';
import { z } from 'zod';

const IdempotencyRecordSchema = z.object({
  key: z.string().min(1),
  method: z.string().min(1),
  path: z.string().min(1),
  requestHash: z.string().min(1),
  tenantId: z.string().uuid().nullable(),
  responseCode: z.number().int().nullable(),
  responseBody: z.unknown().nullable(),
  status: z.enum(['PROCESSING', 'COMPLETED', 'FAILED']),
  lockedUntil: z.date().nullable(),
});

type IdempotencyRecord = z.infer<typeof IdempotencyRecordSchema>;

@Injectable()
export class IdempotencyService {
  private readonly records = new Map<string, IdempotencyRecord>();

  async lock(input: Omit<IdempotencyRecord, 'status' | 'responseCode' | 'responseBody'>): Promise<void> {
    const current = this.records.get(input.key);
    if (current?.status === 'PROCESSING') {
      throw new Error('Request is currently being processed');
    }

    this.records.set(
      input.key,
      IdempotencyRecordSchema.parse({
        ...input,
        status: 'PROCESSING',
        responseCode: null,
        responseBody: null,
      }),
    );
  }

  async complete(key: string, responseCode: number, responseBody: unknown): Promise<void> {
    const existing = this.records.get(key);
    if (!existing) {
      throw new Error('Idempotency key not found');
    }

    this.records.set(
      key,
      IdempotencyRecordSchema.parse({
        ...existing,
        status: 'COMPLETED',
        responseCode,
        responseBody,
      }),
    );
  }

  async get(key: string): Promise<IdempotencyRecord | null> {
    return this.records.get(key) ?? null;
  }
}
