import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { authRouter } from './auth/auth.routes';
import { ForbiddenError } from './common/errors';
import { env } from './config/env';
import { healthRouter } from './health/health.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { skillsRouter } from './skills/skills.routes';
import { usersRouter } from './users/users.routes';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

const allowedOrigins = env.CLIENT_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new ForbiddenError('Origin not allowed by CORS', 'CORS_FORBIDDEN'));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: '1mb' }));

// Health check endpoints (root /health and /api/v1/health)
app.use('/health', healthRouter);
app.use('/api/v1/health', healthRouter);

// API v1 routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/skills', skillsRouter);
app.use('/api/v1/users', usersRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
