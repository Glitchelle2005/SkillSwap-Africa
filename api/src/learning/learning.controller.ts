import { RequestHandler } from 'express';
import {
  getUserCareerAndLearningPath,
  promoteLearnedSkillToOffered,
  updateSkillLearningProgress,
} from './learning.service';

export const getLearningPathController: RequestHandler = async (req, res, next) => {
  try {
    const data = await getUserCareerAndLearningPath(req.user!.id);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getCareerPathsController: RequestHandler = async (req, res, next) => {
  try {
    const data = await getUserCareerAndLearningPath(req.user!.id);
    res.status(200).json({ careerPaths: data.careerPaths });
  } catch (err) {
    next(err);
  }
};

export const updateProgressController: RequestHandler = async (req, res, next) => {
  try {
    const progress = await updateSkillLearningProgress(
      req.user!.id,
      Number(req.params.skillId),
      req.body.status,
    );
    res.status(200).json({ progress });
  } catch (err) {
    next(err);
  }
};

export const promoteSkillController: RequestHandler = async (req, res, next) => {
  try {
    const user = await promoteLearnedSkillToOffered(
      req.user!.id,
      Number(req.params.skillId),
    );
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};
