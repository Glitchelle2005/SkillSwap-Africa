import { z } from 'zod';

export const createReferralBodySchema = z.object({
  opportunity_id: z.coerce.number().int().positive(),
  recommended_id: z.coerce.number().int().positive(),
  reason: z
    .string()
    .trim()
    .min(5, 'Please include a short reason (at least 5 characters)')
    .max(400, 'Reason cannot exceed 400 characters'),
});

export type CreateReferralBody = z.infer<typeof createReferralBodySchema>;
