import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { authRouter } from './auth/auth.routes';
import { challengesRouter } from './challenges/challenges.routes';
import { ForbiddenError } from './common/errors';
import { env } from './config/env';
import { dashboardRouter } from './dashboard/dashboard.routes';
import { groupsRouter } from './groups/groups.routes';
import { healthRouter } from './health/health.routes';
import { careerPathsRouter, learningRouter } from './learning/learning.routes';
import { matchingRouter } from './matching/matching.routes';
import { messagingRouter } from './messaging/messaging.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { opportunitiesRouter } from './opportunities/opportunities.routes';
import { referralsRouter } from './referrals/referrals.routes';
import { reviewsRouter } from './reviews/reviews.routes';
import { skillsRouter } from './skills/skills.routes';
import { swapsRouter } from './swaps/swaps.routes';
import { usersRouter } from './users/users.routes';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

const normalizeOrigin = (url: string) => url.trim().replace(/\/+$/, '');

const allowedOrigins = env.CLIENT_URL.split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        callback(null, true);
        return;
      }
      callback(new ForbiddenError('Origin not allowed by CORS', 'CORS_FORBIDDEN'));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'SkillSwap Africa API',
    version: '1.0.0',
    health: '/api/v1/health',
  });
});

// Health check endpoints (root /health and /api/v1/health)
app.use('/health', healthRouter);
app.use('/api/v1/health', healthRouter);

// API v1 routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/skills', skillsRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/challenges', challengesRouter);
app.use('/api/v1/learning-path', learningRouter);
app.use('/api/v1/career-paths', careerPathsRouter);
app.use('/api/v1/matches', matchingRouter);
app.use('/api/v1/swaps', swapsRouter);
app.use('/api/v1/conversations', messagingRouter);
app.use('/api/v1/reviews', reviewsRouter);
app.use('/api/v1/opportunities', opportunitiesRouter);
app.use('/api/v1/referrals', referralsRouter);
app.use('/api/v1/groups', groupsRouter);
app.use('/api/v1/dashboard', dashboardRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
