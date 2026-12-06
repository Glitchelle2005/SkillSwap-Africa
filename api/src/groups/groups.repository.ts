import { query, withTransaction } from '../config/db';

export interface GroupSummary {
  id: number;
  name: string;
  description: string | null;
  created_by: number;
  creator_handle: string;
  created_at: string;
  member_count: number;
  is_member: boolean;
  conversation_id: number | null;
}

export interface GroupMemberItem {
  id: number;
  handle: string;
  avatar_url: string | null;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
}

export interface GroupDetail extends GroupSummary {
  members: GroupMemberItem[];
}

export interface GroupsRepository {
  listAllForViewer(viewerUserId: number): Promise<GroupSummary[]>;
  listJoinedByUser(userId: number): Promise<GroupSummary[]>;
  findDetailById(groupId: number, viewerUserId: number): Promise<GroupDetail | null>;
  createGroup(data: {
    name: string;
    description: string | null;
    creatorId: number;
  }): Promise<GroupDetail>;
  joinGroup(groupId: number, userId: number): Promise<void>;
  leaveGroup(groupId: number, userId: number): Promise<void>;
}

const GROUP_SUMMARY_SELECT = `
  SELECT
    g.id,
    g.name,
    g.description,
    g.created_by,
    cu.handle AS creator_handle,
    g.created_at,
    (SELECT COUNT(*)::int FROM group_members gm WHERE gm.group_id = g.id) AS member_count,
    EXISTS (
      SELECT 1 FROM group_members gm2
      WHERE gm2.group_id = g.id AND gm2.user_id = $1
    ) AS is_member,
    CASE
      WHEN EXISTS (
        SELECT 1 FROM group_members gm3
        WHERE gm3.group_id = g.id AND gm3.user_id = $1
      ) THEN c.id
      ELSE NULL
    END AS conversation_id
  FROM groups g
  JOIN users cu ON cu.id = g.created_by
  LEFT JOIN conversations c ON c.group_id = g.id
`;

export const pgGroupsRepository: GroupsRepository = {
  async listAllForViewer(viewerUserId: number): Promise<GroupSummary[]> {
    const res = await query<GroupSummary>(
      `${GROUP_SUMMARY_SELECT}
       ORDER BY g.created_at DESC`,
      [viewerUserId],
    );
    return res.rows;
  },

  async listJoinedByUser(userId: number): Promise<GroupSummary[]> {
    const res = await query<GroupSummary>(
      `${GROUP_SUMMARY_SELECT}
       WHERE EXISTS (
         SELECT 1 FROM group_members gm_self
         WHERE gm_self.group_id = g.id AND gm_self.user_id = $1
       )
       ORDER BY g.created_at DESC`,
      [userId],
    );
    return res.rows;
  },

  async findDetailById(groupId: number, viewerUserId: number): Promise<GroupDetail | null> {
    const summaryRes = await query<GroupSummary>(
      `${GROUP_SUMMARY_SELECT}
       WHERE g.id = $2`,
      [viewerUserId, groupId],
    );
    const group = summaryRes.rows[0];
    if (!group) return null;

    const membersRes = await query<GroupMemberItem>(
      `SELECT u.id, u.handle, u.avatar_url, u.experience_level
       FROM group_members gm
       JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = $1
       ORDER BY (u.id = $2) DESC, u.handle ASC`,
      [groupId, group.created_by],
    );

    return {
      ...group,
      members: membersRes.rows,
    };
  },

  async createGroup({ name, description, creatorId }): Promise<GroupDetail> {
    const groupId = await withTransaction(async (client) => {
      const gRes = await client.query<{ id: number }>(
        `INSERT INTO groups (name, description, created_by)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [name, description, creatorId],
      );
      const gId = gRes.rows[0].id;

      await client.query(
        'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)',
        [gId, creatorId],
      );

      const convRes = await client.query<{ id: number }>(
        'INSERT INTO conversations (group_id) VALUES ($1) RETURNING id',
        [gId],
      );

      await client.query(
        `INSERT INTO conversation_participants (conversation_id, user_id, last_read_at)
         VALUES ($1, $2, NOW())`,
        [convRes.rows[0].id, creatorId],
      );

      return gId;
    });

    const created = await this.findDetailById(groupId, creatorId);
    if (!created) throw new Error('Failed to load created group');
    return created;
  },

  async joinGroup(groupId: number, userId: number): Promise<void> {
    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO group_members (group_id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (group_id, user_id) DO NOTHING`,
        [groupId, userId],
      );

      const convRes = await client.query<{ id: number }>(
        `INSERT INTO conversations (group_id)
         VALUES ($1)
         ON CONFLICT (group_id) DO UPDATE SET group_id = EXCLUDED.group_id
         RETURNING id`,
        [groupId],
      );

      await client.query(
        `INSERT INTO conversation_participants (conversation_id, user_id, last_read_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (conversation_id, user_id) DO NOTHING`,
        [convRes.rows[0].id, userId],
      );
    });
  },

  async leaveGroup(groupId: number, userId: number): Promise<void> {
    await withTransaction(async (client) => {
      await client.query(
        'DELETE FROM group_members WHERE group_id = $1 AND user_id = $2',
        [groupId, userId],
      );
      await client.query(
        `DELETE FROM conversation_participants
         WHERE user_id = $2
           AND conversation_id IN (SELECT id FROM conversations WHERE group_id = $1)`,
        [groupId, userId],
      );
    });
  },
};
