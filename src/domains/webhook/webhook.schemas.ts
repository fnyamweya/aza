import { z } from 'zod';

export const CreateWebhookEndpointSchema = z.object({
  tenantId: z.string().uuid().optional(),
  name: z.string().min(1),
  url: z.string().url(),
  events: z.array(z.string()).min(1),
  headers: z.record(z.string()).optional(),
});

export type CreateWebhookEndpointInput = z.infer<typeof CreateWebhookEndpointSchema>;
