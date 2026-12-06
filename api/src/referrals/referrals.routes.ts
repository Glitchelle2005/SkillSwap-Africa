import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  createReferralController,
  listConnectionsController,
  listReceivedReferralsController,
} from './referrals.controller';
import { createReferralBodySchema } from './referrals.schemas';

export const referralsRouter = Router();

referralsRouter.use(requireAuth);

referralsRouter.get('/connections', listConnectionsController);
referralsRouter.get('/received', listReceivedReferralsController);
referralsRouter.post('/', validateBody(createReferralBodySchema), createReferralController);
