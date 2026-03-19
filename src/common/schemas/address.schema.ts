import { z } from 'zod';

export const AddressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  countryCode: z.string().length(2).toUpperCase(),
  postalCode: z.string().min(1),
});

export type AddressInput = z.infer<typeof AddressSchema>;
