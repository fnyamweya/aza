import { z } from 'zod';

export const CreateTicketSchema = z.object({
  tenantId: z.string().uuid(),
  customerId: z.string().uuid(),
  orderId: z.string().uuid().optional(),
  subject: z.string().min(1).max(500),
  message: z.string().min(1),
  category: z.enum(['order_issue', 'product_issue', 'payment_issue', 'account_issue', 'other']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});

export type CreateTicketInput = z.infer<typeof CreateTicketSchema>;

export const AddMessageSchema = z.object({
  authorId: z.string().uuid(),
  authorType: z.enum(['customer', 'vendor', 'admin', 'system']),
  message: z.string().min(1),
  isInternal: z.boolean().default(false),
});

export type AddMessageInput = z.infer<typeof AddMessageSchema>;
