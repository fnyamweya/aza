import { z } from 'zod';

export const StartOnboardingSchema = z.object({
  vendorName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  businessType: z.string().min(1),
  countryCode: z.string().length(2).toUpperCase(),
});

export type StartOnboardingInput = z.infer<typeof StartOnboardingSchema>;
