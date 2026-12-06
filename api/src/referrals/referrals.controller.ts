import { RequestHandler } from 'express';
import {
  createPeerReferral,
  listMyAcceptedConnections,
  listMyReceivedReferrals,
} from './referrals.service';

export const createReferralController: RequestHandler = async (req, res, next) => {
  try {
    const referral = await createPeerReferral(req.user!.id, req.body);
    res.status(201).json({ referral });
  } catch (err) {
    next(err);
  }
};

export const listConnectionsController: RequestHandler = async (req, res, next) => {
  try {
    const connections = await listMyAcceptedConnections(req.user!.id);
    res.status(200).json({ connections });
  } catch (err) {
    next(err);
  }
};

export const listReceivedReferralsController: RequestHandler = async (req, res, next) => {
  try {
    const referrals = await listMyReceivedReferrals(req.user!.id);
    res.status(200).json({ referrals });
  } catch (err) {
    next(err);
  }
};
