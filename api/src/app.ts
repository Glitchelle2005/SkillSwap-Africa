import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { ForbiddenError } from './common/errors';
import { env } from './config/env';
import { healthRouter } from './health/health.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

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

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
