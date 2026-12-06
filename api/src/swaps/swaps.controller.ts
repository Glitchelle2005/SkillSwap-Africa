import { RequestHandler } from 'express';
import { ListSwapsQuery } from './swaps.schemas';
import {
  acceptSwapRequest,
  cancelSwapRequest,
  createSwapRequest,
  listMySwapRequests,
  rejectSwapRequest,
} from './swaps.service';

export const createSwapController: RequestHandler = async (req, res, next) => {
  try {
    const swap = await createSwapRequest(req.user!.id, req.body);
    res.status(201).json({ swap });
  } catch (err) {
    next(err);
  }
};

export const listSwapsController: RequestHandler = async (req, res, next) => {
  try {
    const query = (req as unknown as { validatedQuery: ListSwapsQuery }).validatedQuery;
    const data = await listMySwapRequests(req.user!.id, query.status);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const acceptSwapController: RequestHandler = async (req, res, next) => {
  try {
    const swap = await acceptSwapRequest(Number(req.params.id), req.user!.id);
    res.status(200).json({ swap });
  } catch (err) {
    next(err);
  }
};

export const rejectSwapController: RequestHandler = async (req, res, next) => {
  try {
    const swap = await rejectSwapRequest(Number(req.params.id), req.user!.id);
    res.status(200).json({ swap });
  } catch (err) {
    next(err);
  }
};

export const cancelSwapController: RequestHandler = async (req, res, next) => {
  try {
    const swap = await cancelSwapRequest(Number(req.params.id), req.user!.id);
    res.status(200).json({ swap });
  } catch (err) {
    next(err);
  }
};
