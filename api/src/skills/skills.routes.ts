import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import { createSkillController, listSkillsController } from './skills.controller';
import { createSkillBodySchema, listSkillsQuerySchema } from './skills.schemas';

export const skillsRouter = Router();

skillsRouter.get('/', validateQuery(listSkillsQuerySchema), listSkillsController);
skillsRouter.post('/', requireAuth, validateBody(createSkillBodySchema), createSkillController);
