import { RequestHandler } from 'express';
import {
  confirmPasswordReset,
  getCurrentUser,
  loginUser,
  registerUser,
  requestPasswordReset,
} from './auth.service';

export const registerController: RequestHandler = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const loginController: RequestHandler = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const logoutController: RequestHandler = (_req, res) => {
  res.status(200).json({ message: 'Logged out successfully' });
};

export const meController: RequestHandler = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user!.id);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

export const forgotPasswordController: RequestHandler = async (req, res, next) => {
  try {
    const result = await requestPasswordReset(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const resetPasswordController: RequestHandler = async (req, res, next) => {
  try {
    const result = await confirmPasswordReset(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
