import { z } from 'zod';

export const AddCartItemSchema = z.object({
  tenantId: z.string().uuid(),
  customerId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  unitPriceMinor: z.number().int().nonnegative(),
  currencyCode: z.string().length(3).toUpperCase(),
});

export const RemoveCartItemSchema = z.object({
  tenantId: z.string().uuid(),
  customerId: z.string().uuid(),
  productId: z.string().uuid(),
});

export type AddCartItemInput = z.infer<typeof AddCartItemSchema>;
export type RemoveCartItemInput = z.infer<typeof RemoveCartItemSchema>;
