import { z } from 'zod';

export const CalculateChargesSchema = z.object({
  tenantId: z.string().uuid(),
  orderId: z.string().uuid(),
  subtotalMinor: z.number().int().nonnegative(),
  currencyCode: z.string().length(3).toUpperCase(),
  taxRatePercent: z.number().nonnegative().max(100).default(16),
  commissionRatePercent: z.number().nonnegative().max(100).default(10),
});

export type CalculateChargesInput = z.infer<typeof CalculateChargesSchema>;
