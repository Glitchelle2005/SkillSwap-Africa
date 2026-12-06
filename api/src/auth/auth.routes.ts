import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rate-limit.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  forgotPasswordController,
  loginController,
  logoutController,
  meController,
  registerController,
  resetPasswordController,
} from './auth.controller';
import {
  forgotPasswordBodySchema,
  loginBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
} from './auth.schemas';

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
authRouter.post(
  '/forgot-password',
  authRateLimiter,
  validateBody(forgotPasswordBodySchema),
  forgotPasswordController,
);
authRouter.post(
  '/reset-password',
  authRateLimiter,
  validateBody(resetPasswordBodySchema),
  resetPasswordController,
);
