import { z } from 'zod';

export const SagaStepStatusSchema = z.enum([
  'pending',
  'running',
  'completed',
  'compensating',
  'compensated',
  'failed',
]);

export type SagaStepStatus = z.infer<typeof SagaStepStatusSchema>;

export const SagaStatusSchema = z.enum([
  'running',
  'completed',
  'compensating',
  'compensated',
  'failed',
]);

export type SagaStatus = z.infer<typeof SagaStatusSchema>;

export interface SagaStepDefinition {
  name: string;
  execute: (context: Record<string, unknown>) => Promise<Record<string, unknown>>;
  compensate: (context: Record<string, unknown>) => Promise<void>;
}

export interface SagaState {
  id: string;
  name: string;
  status: SagaStatus;
  context: Record<string, unknown>;
  steps: Array<{
    name: string;
    status: SagaStepStatus;
    startedAt?: string;
    completedAt?: string;
    error?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}
