import { RequestHandler } from 'express';
import {
  createChallengeEntry,
  deleteChallengeEntry,
  updateChallengeEntry,
} from './challenges.service';

export const createChallengeController: RequestHandler = async (req, res, next) => {
  try {
    const challenge = await createChallengeEntry(req.user!.id, req.body);
    res.status(201).json({ challenge });
  } catch (err) {
    next(err);
  }
};

export const updateChallengeController: RequestHandler = async (req, res, next) => {
  try {
    const challenge = await updateChallengeEntry(
      Number(req.params.id),
      req.user!.id,
      req.body,
    );
    res.status(200).json({ challenge });
  } catch (err) {
    next(err);
  }
};

export const deleteChallengeController: RequestHandler = async (req, res, next) => {
  try {
    await deleteChallengeEntry(Number(req.params.id), req.user!.id);
    res.status(200).json({ message: 'Challenge deleted' });
  } catch (err) {
    next(err);
  }
};
