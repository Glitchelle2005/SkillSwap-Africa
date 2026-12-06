import { z } from 'zod';

export const listSkillsQuerySchema = z.object({
  search: z.string().trim().max(50).optional(),
  category: z.string().trim().max(50).optional(),
});

export const createSkillBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Skill name must be at least 2 characters')
    .max(50, 'Skill name cannot exceed 50 characters'),
  category: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .optional()
    .default('Community'),
});

export type ListSkillsQuery = z.infer<typeof listSkillsQuerySchema>;
export type CreateSkillBody = z.infer<typeof createSkillBodySchema>;
