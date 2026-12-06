import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateQuery } from '../middleware/validate.middleware';
import { listMatchesController } from './matching.controller';
import { listMatchesQuerySchema } from './matching.schemas';

export const matchingRouter = Router();

matchingRouter.get(
  '/',
  requireAuth,
  validateQuery(listMatchesQuerySchema),
  listMatchesController,
);
