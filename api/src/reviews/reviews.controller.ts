import { RequestHandler } from 'express';
import { submitSwapReview } from './reviews.service';

export const createReviewController: RequestHandler = async (req, res, next) => {
  try {
    const review = await submitSwapReview(req.user!.id, req.body);
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
};
