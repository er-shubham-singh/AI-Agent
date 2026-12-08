import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Your name must be at least 2 characters')
    .max(80, 'Your name must be 80 characters or fewer'),
  // Optional fields are only changed when they are sent, so a partial update
  // never wipes the details it leaves out.
  jobTitle: z.string().trim().max(80, 'Job title must be 80 characters or fewer').optional(),
  phone: z.string().trim().max(30, 'Phone number must be 30 characters or fewer').optional(),
  bio: z.string().trim().max(300, 'Bio must be 300 characters or fewer').optional(),
  department: z.string().trim().max(80, 'Department must be 80 characters or fewer').optional(),
  location: z.string().trim().max(80, 'Location must be 80 characters or fewer').optional(),
  website: z.string().trim().max(160, 'Website must be 160 characters or fewer').optional(),
  skills: z.string().trim().max(200, 'Skills must be 200 characters or fewer').optional(),
});
