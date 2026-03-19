import { z } from 'zod';

export const SendNotificationSchema = z.object({
  userId: z.string().uuid(),
  tenantId: z.string().uuid().optional(),
  channel: z.enum(['email', 'sms', 'in_app', 'whatsapp', 'push']),
  subject: z.string().optional(),
  body: z.string().min(1),
  eventType: z.string().optional(),
  referenceType: z.string().optional(),
  referenceId: z.string().uuid().optional(),
});

export type SendNotificationInput = z.infer<typeof SendNotificationSchema>;
