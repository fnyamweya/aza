import { z } from 'zod';

export const CreateRefundSchema = z.object({
  tenantId: z.string().uuid(),
  orderId: z.string().uuid(),
  paymentId: z.string().uuid(),
  amountMinor: z.number().int().positive(),
  currencyCode: z.string().length(3).toUpperCase(),
  reason: z.string().min(1),
  items: z.array(z.object({
    orderItemId: z.string().uuid(),
    quantity: z.number().int().positive(),
    unitRefundAmountMinor: z.number().int().nonnegative(),
  })).min(1),
});

export type CreateRefundInput = z.infer<typeof CreateRefundSchema>;

export const RefundStatusSchema = z.enum([
  'pending',
  'approved',
  'processing',
  'completed',
  'failed',
  'rejected',
]);

export type RefundStatus = z.infer<typeof RefundStatusSchema>;
