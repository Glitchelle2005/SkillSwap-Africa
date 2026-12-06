import { z } from 'zod';

export const challengeIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const createChallengeBodySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(150, 'Title cannot exceed 150 characters'),
  skill_id: z.coerce.number().int().positive().nullable().optional(),
  problem: z
    .string()
    .trim()
    .min(10, 'Please describe the challenge (at least 10 characters)')
    .max(2000, 'Challenge description cannot exceed 2000 characters'),
  solution: z
    .string()
    .trim()
    .min(10, 'Please describe how you solved it (at least 10 characters)')
    .max(2000, 'Solution description cannot exceed 2000 characters'),
});

export const updateChallengeBodySchema = createChallengeBodySchema.partial();

export type CreateChallengeBody = z.infer<typeof createChallengeBodySchema>;
export type UpdateChallengeBody = z.infer<typeof updateChallengeBodySchema>;
