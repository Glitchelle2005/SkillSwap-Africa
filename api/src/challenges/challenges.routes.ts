import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateParams } from '../middleware/validate.middleware';
import {
  createChallengeController,
  deleteChallengeController,
  updateChallengeController,
} from './challenges.controller';
import {
  challengeIdParamSchema,
  createChallengeBodySchema,
  updateChallengeBodySchema,
} from './challenges.schemas';

export const challengesRouter = Router();

challengesRouter.use(requireAuth);

challengesRouter.post('/', validateBody(createChallengeBodySchema), createChallengeController);
challengesRouter.patch(
  '/:id',
  validateParams(challengeIdParamSchema),
  validateBody(updateChallengeBodySchema),
  updateChallengeController,
);
challengesRouter.delete(
  '/:id',
  validateParams(challengeIdParamSchema),
  deleteChallengeController,
);
