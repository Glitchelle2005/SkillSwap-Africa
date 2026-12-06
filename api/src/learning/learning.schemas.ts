import { z } from 'zod';

export const skillIdParamSchema = z.object({
  skillId: z.coerce.number().int().positive(),
});

export const updateProgressBodySchema = z.object({
  status: z.enum(['not_started', 'learning', 'done']),
});

export type UpdateProgressBody = z.infer<typeof updateProgressBodySchema>;
