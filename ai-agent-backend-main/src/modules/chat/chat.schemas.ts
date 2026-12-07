import { z } from 'zod';

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
});

export const renameConversationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give the chat a title')
    .max(80, 'Keep the title under 80 characters'),
});

export const sendMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Type a message first')
    .max(2000, 'Keep the message under 2000 characters'),
});
