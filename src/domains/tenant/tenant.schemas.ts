import { z } from 'zod';

export const CreateTenantSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
});

export type CreateTenantInput = z.infer<typeof CreateTenantSchema>;
