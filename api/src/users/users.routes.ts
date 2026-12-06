import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateParams } from '../middleware/validate.middleware';
import {
  completeOnboardingController,
  getPublicProfileController,
  updateProfileController,
  updateSkillsController,
} from './users.controller';
import {
  handleParamSchema,
  onboardingBodySchema,
  updateProfileBodySchema,
  updateSkillsBodySchema,
} from './users.schemas';

export const usersRouter = Router();

usersRouter.put(
  '/me/onboarding',
  requireAuth,
  validateBody(onboardingBodySchema),
  completeOnboardingController,
);
usersRouter.patch('/me', requireAuth, validateBody(updateProfileBodySchema), updateProfileController);
usersRouter.put(
  '/me/skills',
  requireAuth,
  validateBody(updateSkillsBodySchema),
  updateSkillsController,
);
usersRouter.get(
  '/:handle',
  optionalAuth,
  validateParams(handleParamSchema),
  getPublicProfileController,
);
