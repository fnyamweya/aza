import { z } from 'zod';

export const ConvertCurrencySchema = z.object({
  fromCurrency: z.string().length(3).toUpperCase(),
  toCurrency: z.string().length(3).toUpperCase(),
  amountMinor: z.number().int().nonnegative(),
});

export const SetExchangeRateSchema = z.object({
  baseCurrency: z.string().length(3).toUpperCase(),
  quoteCurrency: z.string().length(3).toUpperCase(),
  rate: z.number().positive(),
});

export type ConvertCurrencyInput = z.infer<typeof ConvertCurrencySchema>;
export type SetExchangeRateInput = z.infer<typeof SetExchangeRateSchema>;
