import { RequestHandler } from 'express';
import { getDashboardSummary } from './dashboard.service';

export const getDashboardSummaryController: RequestHandler = async (req, res, next) => {
  try {
    const dashboard = await getDashboardSummary(req.user!.id);
    res.status(200).json(dashboard);
  } catch (err) {
    next(err);
  }
};
