import { z } from 'zod';

// ── Contact schema — H-6 ─────────────────────────────────────────────────────
export const ContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  company: z.string().min(1, 'Company is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().optional(),
  status: z.enum(['lead', 'qualified', 'customer'], {
    message: 'Status must be lead, qualified, or customer',
  }),
});

export type ContactFormData = z.infer<typeof ContactSchema>;
export type ContactFieldErrors = z.core.$ZodFlattenedError<z.input<typeof ContactSchema>>['fieldErrors'];
