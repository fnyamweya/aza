import { z } from 'zod';

export const CreateFulfillmentSchema = z.object({
  tenantId: z.string().uuid(),
  orderId: z.string().uuid(),
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().positive(),
  })).min(1),
  shippingCarrier: z.string().optional(),
  trackingNumber: z.string().optional(),
});

export type CreateFulfillmentInput = z.infer<typeof CreateFulfillmentSchema>;

export const FulfillmentStatusSchema = z.enum([
  'created',
  'shipped',
  'in_transit',
  'delivered',
  'failed',
  'returned',
]);

export type FulfillmentStatus = z.infer<typeof FulfillmentStatusSchema>;
