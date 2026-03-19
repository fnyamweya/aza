import { z } from 'zod';

export const CreateReviewSchema = z.object({
  tenantId: z.string().uuid(),
  productId: z.string().uuid(),
  customerId: z.string().uuid(),
  orderId: z.string().uuid().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  body: z.string().max(2000),
});

export type CreateReviewInput = z.infer<typeof CreateReviewSchema>;
