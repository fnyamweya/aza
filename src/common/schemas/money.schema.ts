import { z } from 'zod';

export const MoneySchema = z.object({
  amountMinor: z.number().int(),
  currencyCode: z.string().length(3).toUpperCase(),
});

export type MoneyInput = z.infer<typeof MoneySchema>;
