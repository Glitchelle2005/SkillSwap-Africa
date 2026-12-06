import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createReviewController } from './reviews.controller';
import { createReviewBodySchema } from './reviews.schemas';

export const reviewsRouter = Router();

reviewsRouter.post(
  '/',
  requireAuth,
  validateBody(createReviewBodySchema),
  createReviewController,
);
