import { z } from 'zod';

export const groupIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const groupMemberParamSchema = z.object({
  id: z.coerce.number().int().positive(),
  userId: z.coerce.number().int().positive(),
});

export const createGroupBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Group name must be at least 3 characters')
    .max(80, 'Group name cannot exceed 80 characters'),
  description: z
    .string()
    .trim()
    .max(600, 'Group description cannot exceed 600 characters')
    .optional(),
});

export type CreateGroupBody = z.infer<typeof createGroupBodySchema>;
