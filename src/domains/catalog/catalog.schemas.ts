import { z } from 'zod';

export const CreateProductSchema = z.object({
  tenantId: z.string().uuid(),
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/),
  descriptionShort: z.string().max(500).optional(),
  priceMinor: z.number().int().nonnegative(),
  currencyCode: z.string().length(3).toUpperCase(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
