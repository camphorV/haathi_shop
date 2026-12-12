import { z } from 'zod';

export const enquiryPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email address required').max(160),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  company: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
  type: z.enum(['quote', 'viewing']).default('quote'),
  productSlug: z.string().trim().max(160).optional(),
});

export type EnquiryPayload = z.infer<typeof enquiryPayloadSchema>;
