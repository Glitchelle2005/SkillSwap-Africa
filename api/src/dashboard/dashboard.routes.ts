import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { getDashboardSummaryController } from './dashboard.controller';

export const dashboardRouter = Router();

dashboardRouter.get('/', requireAuth, getDashboardSummaryController);
