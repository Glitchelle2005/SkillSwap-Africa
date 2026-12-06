import { RequestHandler } from 'express';
import { ListSkillsQuery } from './skills.schemas';
import { createSkill, listSkills } from './skills.service';

export const listSkillsController: RequestHandler = async (req, res, next) => {
  try {
    const filters = (req as unknown as { validatedQuery: ListSkillsQuery }).validatedQuery;
    const skills = await listSkills(filters);
    res.status(200).json({ skills });
  } catch (err) {
    next(err);
  }
};

export const createSkillController: RequestHandler = async (req, res, next) => {
  try {
    const skill = await createSkill(req.body);
    res.status(201).json({ skill: { ...skill, resources: [] } });
  } catch (err) {
    next(err);
  }
};
