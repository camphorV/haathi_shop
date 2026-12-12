import { z } from 'zod';

export const enquiryFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(80),
  email: z.string().trim().email('Please enter a valid work email').max(160),
  company: z.string().trim().max(120).optional().or(z.literal('')),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  type: z.enum(['quote', 'viewing']),
  message: z
    .string()
    .trim()
    .min(10, 'Include at least 10 characters on your timeline or inspection scope')
    .max(2000),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;
