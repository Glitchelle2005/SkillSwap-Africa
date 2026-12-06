import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateParams } from '../middleware/validate.middleware';
import {
  createGroupController,
  getGroupDetailController,
  joinGroupController,
  leaveGroupController,
  listGroupsController,
  removeMemberController,
} from './groups.controller';
import {
  createGroupBodySchema,
  groupIdParamSchema,
  groupMemberParamSchema,
} from './groups.schemas';

export const groupsRouter = Router();

groupsRouter.use(requireAuth);

groupsRouter.get('/', listGroupsController);
groupsRouter.post('/', validateBody(createGroupBodySchema), createGroupController);
groupsRouter.get('/:id', validateParams(groupIdParamSchema), getGroupDetailController);
groupsRouter.post('/:id/join', validateParams(groupIdParamSchema), joinGroupController);
groupsRouter.post('/:id/leave', validateParams(groupIdParamSchema), leaveGroupController);
groupsRouter.delete(
  '/:id/members/:userId',
  validateParams(groupMemberParamSchema),
  removeMemberController,
);
