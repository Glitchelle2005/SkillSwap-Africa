import { z } from 'zod';

export const listMatchesQuerySchema = z.object({
  skill_id: z.coerce.number().int().positive().optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  include_connected: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export type ListMatchesQuery = z.infer<typeof listMatchesQuerySchema>;
