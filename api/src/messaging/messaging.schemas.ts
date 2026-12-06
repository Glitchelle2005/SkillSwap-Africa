import { z } from 'zod';

export const conversationIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const sendMessageBodySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message cannot exceed 2000 characters'),
});

export type SendMessageBody = z.infer<typeof sendMessageBodySchema>;
