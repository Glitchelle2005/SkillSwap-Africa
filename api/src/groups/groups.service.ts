import { BadRequestError, ForbiddenError, NotFoundError } from '../common/errors';
import {
  GroupDetail,
  GroupsRepository,
  GroupSummary,
  pgGroupsRepository,
} from './groups.repository';
import { CreateGroupBody } from './groups.schemas';

export async function listGroups(
  viewerUserId: number,
  repo: GroupsRepository = pgGroupsRepository,
): Promise<GroupSummary[]> {
  return repo.listAllForViewer(viewerUserId);
}

export async function getGroupDetail(
  groupId: number,
  viewerUserId: number,
  repo: GroupsRepository = pgGroupsRepository,
): Promise<GroupDetail> {
  const detail = await repo.findDetailById(groupId, viewerUserId);
  if (!detail) {
    throw new NotFoundError('Group not found', 'GROUP_NOT_FOUND');
  }
  return detail;
}

export async function createNewGroup(
  creatorId: number,
  input: CreateGroupBody,
  repo: GroupsRepository = pgGroupsRepository,
): Promise<GroupDetail> {
  return repo.createGroup({
    name: input.name,
    description: input.description?.trim() || null,
    creatorId,
  });
}

export async function joinGroupById(
  groupId: number,
  userId: number,
  repo: GroupsRepository = pgGroupsRepository,
): Promise<GroupDetail> {
  const existing = await repo.findDetailById(groupId, userId);
  if (!existing) {
    throw new NotFoundError('Group not found', 'GROUP_NOT_FOUND');
  }
  await repo.joinGroup(groupId, userId);
  return (await repo.findDetailById(groupId, userId))!;
}

export async function leaveGroupById(
  groupId: number,
  userId: number,
  repo: GroupsRepository = pgGroupsRepository,
): Promise<GroupDetail> {
  const existing = await repo.findDetailById(groupId, userId);
  if (!existing) {
    throw new NotFoundError('Group not found', 'GROUP_NOT_FOUND');
  }
  if (existing.created_by === userId) {
    throw new BadRequestError(
      'As the group creator, you cannot leave your own group',
      'CREATOR_CANNOT_LEAVE',
    );
  }
  await repo.leaveGroup(groupId, userId);
  return (await repo.findDetailById(groupId, userId))!;
}

export async function removeGroupMemberByCreator(
  groupId: number,
  actorUserId: number,
  targetUserId: number,
  repo: GroupsRepository = pgGroupsRepository,
): Promise<GroupDetail> {
  const existing = await repo.findDetailById(groupId, actorUserId);
  if (!existing) {
    throw new NotFoundError('Group not found', 'GROUP_NOT_FOUND');
  }
  if (existing.created_by !== actorUserId) {
    throw new ForbiddenError(
      'Only the group creator can remove members',
      'NOT_GROUP_CREATOR',
    );
  }
  if (targetUserId === actorUserId) {
    throw new BadRequestError('Creator cannot remove themselves from the group', 'CANNOT_REMOVE_SELF');
  }
  await repo.leaveGroup(groupId, targetUserId);
  return (await repo.findDetailById(groupId, actorUserId))!;
}
