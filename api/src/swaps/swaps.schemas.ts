import { z } from 'zod';

export const createSwapBodySchema = z.object({
  receiver_id: z.coerce.number().int().positive('Valid receiver_id is required'),
  intro_message: z
    .string()
    .trim()
    .max(500, 'Intro message cannot exceed 500 characters')
    .optional(),
});

export const listSwapsQuerySchema = z.object({
  status: z.enum(['pending', 'accepted', 'rejected', 'cancelled']).optional(),
});

export const swapIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateSwapBody = z.infer<typeof createSwapBodySchema>;
export type ListSwapsQuery = z.infer<typeof listSwapsQuerySchema>;
