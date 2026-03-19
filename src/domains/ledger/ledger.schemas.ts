import { z } from 'zod';

export const CreateJournalEntrySchema = z.object({
  tenantId: z.string().uuid(),
  description: z.string().min(1),
  lines: z.array(z.object({
    accountCode: z.string().min(1),
    debitMinor: z.number().int().nonnegative(),
    creditMinor: z.number().int().nonnegative(),
    currencyCode: z.string().length(3).toUpperCase(),
  })).min(2),
  referenceType: z.string().optional(),
  referenceId: z.string().uuid().optional(),
});

export type CreateJournalEntryInput = z.infer<typeof CreateJournalEntrySchema>;
