import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email address');

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name is too long'),
  email,
  subject: z.string().trim().min(1, 'Subject is required').max(120, 'Subject is too long'),
  message: z.string().trim().min(1, 'Message is required').max(2000, 'Message is too long'),
  // Hidden honeypot field: real visitors leave it empty, bots fill it in.
  website: z.string().optional(),
});
