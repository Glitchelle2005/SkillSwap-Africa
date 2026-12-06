import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateParams } from '../middleware/validate.middleware';
import {
  getCareerPathsController,
  getLearningPathController,
  promoteSkillController,
  updateProgressController,
} from './learning.controller';
import { skillIdParamSchema, updateProgressBodySchema } from './learning.schemas';

export const learningRouter = Router();
export const careerPathsRouter = Router();

learningRouter.use(requireAuth);
careerPathsRouter.use(requireAuth);

learningRouter.get('/', getLearningPathController);
learningRouter.put(
  '/progress/:skillId',
  validateParams(skillIdParamSchema),
  validateBody(updateProgressBodySchema),
  updateProgressController,
);
learningRouter.post(
  '/promote/:skillId',
  validateParams(skillIdParamSchema),
  promoteSkillController,
);

careerPathsRouter.get('/', getCareerPathsController);
