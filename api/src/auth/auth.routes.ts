import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rate-limit.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  loginController,
  logoutController,
  meController,
  registerController,
} from './auth.controller';
import { loginBodySchema, registerBodySchema } from './auth.schemas';

export const authRouter = Router();

authRouter.post(
  '/register',
  authRateLimiter,
  validateBody(registerBodySchema),
  registerController,
);
authRouter.post('/login', authRateLimiter, validateBody(loginBodySchema), loginController);
authRouter.post('/logout', logoutController);
authRouter.get('/me', requireAuth, meController);
