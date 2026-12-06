import { z } from 'zod';

export const createReviewBodySchema = z.object({
  swap_request_id: z.coerce.number().int().positive(),
  reviewee_id: z.coerce.number().int().positive().optional(),
  rating: z.coerce
    .number()
    .int()
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5'),
  comment: z
    .string()
    .trim()
    .max(600, 'Comment cannot exceed 600 characters')
    .optional(),
});

export type CreateReviewBody = z.infer<typeof createReviewBodySchema>;
