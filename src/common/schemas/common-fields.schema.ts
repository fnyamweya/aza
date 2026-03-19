import { z } from 'zod';

export const CommonTimestampsSchema = z.object({
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const SoftDeleteSchema = z.object({
  deletedAt: z.string().datetime().nullable().optional(),
});

export const TenantScopedSchema = z.object({
  tenantId: z.string().uuid(),
});
