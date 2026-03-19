import { z } from 'zod';

export const InitiatePaymentSchema = z.object({
  tenantId: z.string().uuid(),
  orderId: z.string().uuid(),
  amountMinor: z.number().int().positive(),
  currencyCode: z.string().length(3).toUpperCase(),
  provider: z.enum(['mpesa', 'stripe', 'manual']),
  customerRef: z.string().optional(),
});

export type InitiatePaymentInput = z.infer<typeof InitiatePaymentSchema>;

export const PaymentStatusSchema = z.enum([
  'initiated',
  'authorized',
  'captured',
  'completed',
  'failed',
  'refunded',
]);

export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;
