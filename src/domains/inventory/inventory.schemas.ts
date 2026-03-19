import { z } from 'zod';

export const SetStockSchema = z.object({
  tenantId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().nonnegative(),
});

export const ReserveStockSchema = z.object({
  tenantId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export type SetStockInput = z.infer<typeof SetStockSchema>;
export type ReserveStockInput = z.infer<typeof ReserveStockSchema>;
