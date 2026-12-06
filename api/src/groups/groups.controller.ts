import { RequestHandler } from 'express';
import {
  createNewGroup,
  getGroupDetail,
  joinGroupById,
  leaveGroupById,
  listGroups,
  removeGroupMemberByCreator,
} from './groups.service';

export const listGroupsController: RequestHandler = async (req, res, next) => {
  try {
    const groups = await listGroups(req.user!.id);
    res.status(200).json({ groups });
  } catch (err) {
    next(err);
  }
};

export const getGroupDetailController: RequestHandler = async (req, res, next) => {
  try {
    const group = await getGroupDetail(Number(req.params.id), req.user!.id);
    res.status(200).json({ group });
  } catch (err) {
    next(err);
  }
};

export const createGroupController: RequestHandler = async (req, res, next) => {
  try {
    const group = await createNewGroup(req.user!.id, req.body);
    res.status(201).json({ group });
  } catch (err) {
    next(err);
  }
};

export const joinGroupController: RequestHandler = async (req, res, next) => {
  try {
    const group = await joinGroupById(Number(req.params.id), req.user!.id);
    res.status(200).json({ group });
  } catch (err) {
    next(err);
  }
};

export const leaveGroupController: RequestHandler = async (req, res, next) => {
  try {
    const group = await leaveGroupById(Number(req.params.id), req.user!.id);
    res.status(200).json({ group });
  } catch (err) {
    next(err);
  }
};

export const removeMemberController: RequestHandler = async (req, res, next) => {
  try {
    const group = await removeGroupMemberByCreator(
      Number(req.params.id),
      req.user!.id,
      Number(req.params.userId),
    );
    res.status(200).json({ group });
  } catch (err) {
    next(err);
  }
};
