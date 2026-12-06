import { RequestHandler } from 'express';
import { UnauthorizedError } from '../common/errors';
import { env } from '../config/env';
import { ListOpportunitiesQuery } from './opportunities.schemas';
import {
  createCommunityOpportunity,
  listOpportunitiesWithFit,
  runExternalOpportunitiesImport,
} from './opportunities.service';

export const listOpportunitiesController: RequestHandler = async (req, res, next) => {
  try {
    const filters = (req as unknown as { validatedQuery: ListOpportunitiesQuery }).validatedQuery;
    const opportunities = await listOpportunitiesWithFit(req.user!.id, filters);
    res.status(200).json({ opportunities });
  } catch (err) {
    next(err);
  }
};

export const createOpportunityController: RequestHandler = async (req, res, next) => {
  try {
    const opportunity = await createCommunityOpportunity(req.user!.id, req.body);
    res.status(201).json({ opportunity });
  } catch (err) {
    next(err);
  }
};

export const importOpportunitiesCronController: RequestHandler = async (req, res, next) => {
  try {
    const headerSecret = req.headers['x-cron-secret'];
    const bearerHeader = req.headers.authorization;
    const bearerToken =
      bearerHeader && bearerHeader.startsWith('Bearer ')
        ? bearerHeader.slice('Bearer '.length).trim()
        : null;

    const authorized =
      Boolean(env.CRON_SECRET) &&
      (headerSecret === env.CRON_SECRET || bearerToken === env.CRON_SECRET);

    if (!authorized) {
      throw new UnauthorizedError('Invalid or missing CRON_SECRET', 'INVALID_CRON_SECRET');
    }

    const summary = await runExternalOpportunitiesImport();
    res.status(200).json(summary);
  } catch (err) {
    next(err);
  }
};
