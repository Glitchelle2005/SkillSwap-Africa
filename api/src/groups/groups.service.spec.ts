import { BadRequestError, ForbiddenError } from '../common/errors';
import { GroupsRepository } from './groups.repository';
import { leaveGroupById, removeGroupMemberByCreator } from './groups.service';

const mockGroupRepo: GroupsRepository = {
  listAllForViewer: async () => [],
  listJoinedByUser: async () => [],
  findDetailById: async () => ({
    id: 1,
    name: 'Nairobi Builders',
    description: 'Desc',
    created_by: 10,
    creator_handle: 'amina_dev',
    created_at: new Date().toISOString(),
    member_count: 2,
    is_member: true,
    conversation_id: 5,
    members: [
      { id: 10, handle: 'amina_dev', avatar_url: null, experience_level: 'intermediate' },
      { id: 20, handle: 'kwame_backend', avatar_url: null, experience_level: 'advanced' },
    ],
  }),
  createGroup: async () => {
    throw new Error('unused');
  },
  joinGroup: async () => undefined,
  leaveGroup: async () => undefined,
};

describe('groups.service membership rules', () => {
  it('prevents the group creator from leaving their own group (400)', async () => {
    await expect(leaveGroupById(1, 10, mockGroupRepo)).rejects.toThrow(BadRequestError);
  });

  it('allows only the creator to remove members (403 for non-creator)', async () => {
    await expect(
      removeGroupMemberByCreator(1, 20, 10, mockGroupRepo),
    ).rejects.toThrow(ForbiddenError);
  });
});
