import { Request, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../common/errors';
import { env } from '../config/env';

export interface AuthUserPayload {
  id: number;
  handle: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}

export function signAccessToken(payload: AuthUserPayload): string {
  return jwt.sign({ sub: payload.id, handle: payload.handle }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): AuthUserPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub?: number | string; handle?: string };
    const id = typeof decoded.sub === 'string' ? Number(decoded.sub) : decoded.sub;
    if (!id || Number.isNaN(id) || !decoded.handle) {
      throw new UnauthorizedError('Invalid authentication token');
    }
    return { id, handle: decoded.handle };
  } catch {
    throw new UnauthorizedError('Invalid or expired authentication token');
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new UnauthorizedError('Authentication token is required');
    }
    req.user = verifyAccessToken(token);
    next();
  } catch (err) {
    next(err);
  }
};

export const optionalAuth: RequestHandler = (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }
  try {
    req.user = verifyAccessToken(token);
  } catch {
    // Ignore invalid optional token on public endpoints
  }
  next();
};
