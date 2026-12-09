import { z } from 'zod';

export const AVATAR_MAX_BYTES = 1024 * 1024; // 1 MB
export const AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Your name must be at least 2 characters')
    .max(80, 'Your name must be 80 characters or fewer'),
  jobTitle: z.string().trim().max(80, 'Job title must be 80 characters or fewer'),
  phone: z.string().trim().max(30, 'Phone number must be 30 characters or fewer'),
  bio: z.string().trim().max(300, 'Bio must be 300 characters or fewer'),
  department: z.string().trim().max(80, 'Department must be 80 characters or fewer').optional(),
  location: z.string().trim().max(80, 'Location must be 80 characters or fewer').optional(),
  website: z.string().trim().max(160, 'Website must be 160 characters or fewer').optional(),
  skills: z.string().trim().max(200, 'Skills must be 200 characters or fewer').optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
