import { z } from 'zod';

export const RequestUploadSchema = z.object({
  tenantId: z.string().uuid(),
  uploadedBy: z.string().uuid(),
  originalFilename: z.string().min(1),
  mimeType: z.string().min(1),
  fileSize: z.number().int().positive(),
  context: z.enum(['product', 'avatar', 'document', 'other']).default('other'),
});

export type RequestUploadInput = z.infer<typeof RequestUploadSchema>;
