import { RequestHandler } from 'express';
import {
  completeUserOnboarding,
  getPublicProfileByHandle,
  updateMyProfile,
  updateMySkills,
} from './users.service';

export const getPublicProfileController: RequestHandler = async (req, res, next) => {
  try {
    const profile = await getPublicProfileByHandle(req.params.handle);
    res.status(200).json({ profile });
  } catch (err) {
    next(err);
  }
};

export const completeOnboardingController: RequestHandler = async (req, res, next) => {
  try {
    const user = await completeUserOnboarding(req.user!.id, req.body);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

export const updateProfileController: RequestHandler = async (req, res, next) => {
  try {
    const user = await updateMyProfile(req.user!.id, req.body);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

export const updateSkillsController: RequestHandler = async (req, res, next) => {
  try {
    const user = await updateMySkills(req.user!.id, req.body);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};
