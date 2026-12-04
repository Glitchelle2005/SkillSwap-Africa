import { RequestHandler } from 'express';
import { checkSystemHealth } from './health.service';

export const getHealthController: RequestHandler = async (_req, res, next) => {
  try {
    const health = await checkSystemHealth();
    const httpStatus = health.status === 'ok' ? 200 : 503;
    res.status(httpStatus).json(health);
  } catch (err) {
    next(err);
  }
};
