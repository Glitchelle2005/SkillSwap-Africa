import { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../common/errors';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues
      .map((issue) => {
        const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
        return `${path}${issue.message}`;
      })
      .join('; ');
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message,
      },
    });
    return;
  }

  // PostgreSQL unique violation (23505) & check violation (23514)
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const pgErr = err as { code?: string; detail?: string };
    if (pgErr.code === '23505') {
      res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'A record with these details already exists',
        },
      });
      return;
    }
    if (pgErr.code === '23514' || pgErr.code === '23503') {
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST',
          message: 'Request violates data integrity constraints',
        },
      });
      return;
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[Unhandled API Error]', err);
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected server error occurred',
    },
  });
};
