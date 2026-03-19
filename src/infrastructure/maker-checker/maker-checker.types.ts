import { z } from 'zod';

export const MakerCheckerRequestSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  resourceId: z.string(),
  requestData: z.record(z.unknown()),
  requestedBy: z.string().uuid(),
  tenantId: z.string().uuid(),
  status: z.enum(['pending', 'approved', 'rejected', 'expired', 'cancelled']),
  requiredApprovals: z.number().int().positive().default(1),
  decisions: z.array(z.object({
    decidedBy: z.string().uuid(),
    decision: z.enum(['approve', 'reject']),
    notes: z.string().optional(),
    decidedAt: z.string().datetime(),
  })),
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime().optional(),
});

export type MakerCheckerRequest = z.infer<typeof MakerCheckerRequestSchema>;
