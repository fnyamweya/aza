import { z } from 'zod';

export const CreatePromotionSchema = z.object({
  tenantId: z.string().uuid(),
  name: z.string().min(1),
  code: z.string().min(3).max(50).toUpperCase(),
  discountType: z.enum(['percentage', 'fixed_amount']),
  discountValue: z.number().positive(),
  currencyCode: z.string().length(3).toUpperCase().optional(),
  minOrderMinor: z.number().int().nonnegative().optional(),
  maxUsageCount: z.number().int().positive().optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
});

export type CreatePromotionInput = z.infer<typeof CreatePromotionSchema>;
