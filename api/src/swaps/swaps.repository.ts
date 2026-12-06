import { query, withTransaction } from '../config/db';
import { SwapRequestRuleEntity, SwapStatus } from './swap-rules';

export interface SwapPeerSummary {
  id: number;
  handle: string;
  avatar_url: string | null;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
}

export interface SwapRequestItem {
  id: number;
  sender_id: number;
  receiver_id: number;
  match_score: number;
  intro_message: string | null;
  status: SwapStatus;
  created_at: string;
  conversation_id: number | null;
  has_reviewed: boolean;
  sender: SwapPeerSummary;
  receiver: SwapPeerSummary;
}

const SWAP_SELECT_SQL = `
  SELECT
    sr.id,
    sr.sender_id,
    sr.receiver_id,
    sr.match_score,
    sr.intro_message,
    sr.status,
    sr.created_at,
    c.id AS conversation_id,
    EXISTS (
      SELECT 1 FROM reviews rv
      WHERE rv.swap_request_id = sr.id AND rv.reviewer_id = $1
    ) AS has_reviewed,
    json_build_object(
      'id', su.id,
      'handle', su.handle,
      'avatar_url', su.avatar_url,
      'experience_level', su.experience_level
    ) AS sender,
    json_build_object(
      'id', ru.id,
      'handle', ru.handle,
      'avatar_url', ru.avatar_url,
      'experience_level', ru.experience_level
    ) AS receiver
  FROM swap_requests sr
  JOIN users su ON su.id = sr.sender_id
  JOIN users ru ON ru.id = sr.receiver_id
  LEFT JOIN conversations c ON c.swap_request_id = sr.id
`;

export interface SwapsRepository {
  findPairSwaps(userA: number, userB: number): Promise<SwapRequestRuleEntity[]>;
  findByIdForUser(swapId: number, viewerUserId: number): Promise<SwapRequestItem | null>;
  findRuleEntityById(swapId: number): Promise<SwapRequestRuleEntity | null>;
  createSwap(data: {
    senderId: number;
    receiverId: number;
    matchScore: number;
    introMessage: string | null;
  }): Promise<SwapRequestItem>;
  listForUser(
    userId: number,
    status?: SwapStatus,
  ): Promise<{ received: SwapRequestItem[]; sent: SwapRequestItem[]; pendingReceivedCount: number }>;
  acceptSwapAndCreateConversation(
    swapId: number,
    actorUserId: number,
    validateFn: (swap: SwapRequestRuleEntity) => void,
  ): Promise<SwapRequestItem>;
  updateStatus(
    swapId: number,
    nextStatus: 'rejected' | 'cancelled',
    actorUserId: number,
    validateFn: (swap: SwapRequestRuleEntity) => void,
  ): Promise<SwapRequestItem>;
}

export const pgSwapsRepository: SwapsRepository = {
  async findPairSwaps(userA: number, userB: number): Promise<SwapRequestRuleEntity[]> {
    const res = await query<SwapRequestRuleEntity>(
      `SELECT id, sender_id, receiver_id, status
       FROM swap_requests
       WHERE (sender_id = $1 AND receiver_id = $2)
          OR (sender_id = $2 AND receiver_id = $1)`,
      [userA, userB],
    );
    return res.rows;
  },

  async findByIdForUser(swapId: number, viewerUserId: number): Promise<SwapRequestItem | null> {
    const res = await query<SwapRequestItem>(
      `${SWAP_SELECT_SQL}
       WHERE sr.id = $2`,
      [viewerUserId, swapId],
    );
    return res.rows[0] ?? null;
  },

  async findRuleEntityById(swapId: number): Promise<SwapRequestRuleEntity | null> {
    const res = await query<SwapRequestRuleEntity>(
      'SELECT id, sender_id, receiver_id, status FROM swap_requests WHERE id = $1',
      [swapId],
    );
    return res.rows[0] ?? null;
  },

  async createSwap({ senderId, receiverId, matchScore, introMessage }): Promise<SwapRequestItem> {
    const res = await query<{ id: number }>(
      `INSERT INTO swap_requests (sender_id, receiver_id, match_score, intro_message, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING id`,
      [senderId, receiverId, matchScore, introMessage],
    );
    const created = await this.findByIdForUser(res.rows[0].id, senderId);
    if (!created) throw new Error('Failed to load created swap request');
    return created;
  },

  async listForUser(userId: number, status?: SwapStatus) {
    const params: unknown[] = [userId];
    let statusClause = '';
    if (status) {
      params.push(status);
      statusClause = `AND sr.status = $${params.length}`;
    }

    const res = await query<SwapRequestItem>(
      `${SWAP_SELECT_SQL}
       WHERE (sr.sender_id = $1 OR sr.receiver_id = $1)
       ${statusClause}
       ORDER BY sr.created_at DESC`,
      params,
    );

    const received = res.rows.filter((r) => r.receiver_id === userId);
    const sent = res.rows.filter((r) => r.sender_id === userId);

    const pendingCountRes = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM swap_requests
       WHERE receiver_id = $1 AND status = 'pending'`,
      [userId],
    );

    return {
      received,
      sent,
      pendingReceivedCount: Number(pendingCountRes.rows[0]?.count ?? 0),
    };
  },

  async acceptSwapAndCreateConversation(swapId, actorUserId, validateFn): Promise<SwapRequestItem> {
    await withTransaction(async (client) => {
      const lockRes = await client.query<SwapRequestRuleEntity>(
        'SELECT id, sender_id, receiver_id, status FROM swap_requests WHERE id = $1 FOR UPDATE',
        [swapId],
      );
      const swap = lockRes.rows[0];
      if (!swap) {
        throw Object.assign(new Error('Swap request not found'), { isNotFound: true });
      }

      validateFn(swap);

      await client.query(`UPDATE swap_requests SET status = 'accepted' WHERE id = $1`, [swapId]);

      const convRes = await client.query<{ id: number }>(
        `INSERT INTO conversations (swap_request_id)
         VALUES ($1)
         ON CONFLICT (swap_request_id) DO UPDATE SET swap_request_id = EXCLUDED.swap_request_id
         RETURNING id`,
        [swapId],
      );
      const convId = convRes.rows[0].id;

      await client.query(
        `INSERT INTO conversation_participants (conversation_id, user_id, last_read_at)
         VALUES ($1, $2, NOW()), ($1, $3, NOW())
         ON CONFLICT (conversation_id, user_id) DO NOTHING`,
        [convId, swap.sender_id, swap.receiver_id],
      );
    });

    const updated = await this.findByIdForUser(swapId, actorUserId);
    if (!updated) throw new Error('Failed to load accepted swap');
    return updated;
  },

  async updateStatus(swapId, nextStatus, actorUserId, validateFn): Promise<SwapRequestItem> {
    await withTransaction(async (client) => {
      const lockRes = await client.query<SwapRequestRuleEntity>(
        'SELECT id, sender_id, receiver_id, status FROM swap_requests WHERE id = $1 FOR UPDATE',
        [swapId],
      );
      const swap = lockRes.rows[0];
      if (!swap) {
        throw Object.assign(new Error('Swap request not found'), { isNotFound: true });
      }

      validateFn(swap);

      await client.query(`UPDATE swap_requests SET status = $1 WHERE id = $2`, [
        nextStatus,
        swapId,
      ]);
    });

    const updated = await this.findByIdForUser(swapId, actorUserId);
    if (!updated) throw new Error('Failed to load updated swap');
    return updated;
  },
};
