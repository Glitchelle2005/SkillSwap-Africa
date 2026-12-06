import { z } from 'zod';

const experienceLevelSchema = z.enum(['beginner', 'intermediate', 'advanced']);

const avatarUrlSchema = z
  .string()
  .trim()
  .url('Avatar URL must be a valid http/https URL')
  .refine((u) => u.startsWith('http://') || u.startsWith('https://'), {
    message: 'Avatar URL must start with http:// or https://',
  })
  .nullable()
  .optional()
  .or(z.literal('').transform(() => null));

export const onboardingBodySchema = z.object({
  bio: z
    .string()
    .trim()
    .min(10, 'Bio must be at least 10 characters so learners know a bit about you')
    .max(500, 'Bio cannot exceed 500 characters'),
  experience_level: experienceLevelSchema,
  avatar_url: avatarUrlSchema,
  offered_skill_ids: z
    .array(z.number().int().positive())
    .min(1, 'Pick at least one skill you can offer')
    .max(25),
  wanted_skill_ids: z
    .array(z.number().int().positive())
    .min(1, 'Pick at least one skill you want to learn')
    .max(25),
});

export const updateProfileBodySchema = z.object({
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters').optional(),
  experience_level: experienceLevelSchema.optional(),
  avatar_url: avatarUrlSchema,
  offered_skill_ids: z.array(z.number().int().positive()).max(25).optional(),
  wanted_skill_ids: z.array(z.number().int().positive()).max(25).optional(),
});

export const updateSkillsBodySchema = z.object({
  offered_skill_ids: z.array(z.number().int().positive()).max(25),
  wanted_skill_ids: z.array(z.number().int().positive()).max(25),
});

export const handleParamSchema = z.object({
  handle: z
    .string()
    .trim()
    .transform((v) => (v.startsWith('@') ? v.slice(1) : v))
    .pipe(z.string().min(1).max(30)),
});

export type OnboardingBody = z.infer<typeof onboardingBodySchema>;
export type UpdateProfileBody = z.infer<typeof updateProfileBodySchema>;
export type UpdateSkillsBody = z.infer<typeof updateSkillsBodySchema>;
