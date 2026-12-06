import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.middleware';
import {
  acceptSwapController,
  cancelSwapController,
  createSwapController,
  listSwapsController,
  rejectSwapController,
} from './swaps.controller';
import { createSwapBodySchema, listSwapsQuerySchema, swapIdParamSchema } from './swaps.schemas';

export const swapsRouter = Router();

swapsRouter.use(requireAuth);

swapsRouter.get('/', validateQuery(listSwapsQuerySchema), listSwapsController);
swapsRouter.post('/', validateBody(createSwapBodySchema), createSwapController);

swapsRouter.post('/:id/accept', validateParams(swapIdParamSchema), acceptSwapController);
swapsRouter.patch('/:id/accept', validateParams(swapIdParamSchema), acceptSwapController);

swapsRouter.post('/:id/reject', validateParams(swapIdParamSchema), rejectSwapController);
swapsRouter.patch('/:id/reject', validateParams(swapIdParamSchema), rejectSwapController);

swapsRouter.post('/:id/cancel', validateParams(swapIdParamSchema), cancelSwapController);
swapsRouter.patch('/:id/cancel', validateParams(swapIdParamSchema), cancelSwapController);
