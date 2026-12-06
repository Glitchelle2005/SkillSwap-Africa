import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import {
  createOpportunityController,
  importOpportunitiesCronController,
  listOpportunitiesController,
} from './opportunities.controller';
import {
  createOpportunityBodySchema,
  listOpportunitiesQuerySchema,
} from './opportunities.schemas';

export const opportunitiesRouter = Router();

// Secret-protected import endpoint (supports Vercel Cron GET and manual POST)
opportunitiesRouter.get('/import', importOpportunitiesCronController);
opportunitiesRouter.post('/import', importOpportunitiesCronController);

// Authenticated user routes
opportunitiesRouter.get(
  '/',
  requireAuth,
  validateQuery(listOpportunitiesQuerySchema),
  listOpportunitiesController,
);
opportunitiesRouter.post(
  '/',
  requireAuth,
  validateBody(createOpportunityBodySchema),
  createOpportunityController,
);
