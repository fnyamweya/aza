import { z } from 'zod';

export const SetConfigSchema = z.object({
  tenantId: z.string().uuid().optional(),
  key: z.string().min(1),
  value: z.unknown(),
  scope: z.enum(['platform', 'tenant']).default('platform'),
});

export type SetConfigInput = z.infer<typeof SetConfigSchema>;

export const SetFeatureFlagSchema = z.object({
  key: z.string().min(1),
  enabled: z.boolean(),
  rolloutPercentage: z.number().nonnegative().max(100).optional(),
  tenantIds: z.array(z.string().uuid()).optional(),
});

export type SetFeatureFlagInput = z.infer<typeof SetFeatureFlagSchema>;
