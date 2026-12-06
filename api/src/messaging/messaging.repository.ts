import { query } from '../config/db';
import { SwapStatus } from '../swaps/swap-rules';
import { ConversationRuleContext } from './messaging-rules';

export interface ParticipantPublic {
  id: number;
  handle: string;
  avatar_url: string | null;
}

export interface MessageItem {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender_handle: string;
  sender_avatar_url: string | null;
  body: string;
  created_at: string;
}

export interface ConversationSummary {
  id: number;
  kind: 'swap' | 'group';
  swap_request_id: number | null;
  swap_status: SwapStatus | null;
  has_reviewed: boolean;
  group: { id: number; name: string } | null;
  participants: ParticipantPublic[];
  last_message: {
    id: number;
    sender_id: number;
    sender_handle: string;
    body: string;
    created_at: string;
  } | null;
  unread_count: number;
  created_at: string;
}

export interface MessagingRepository {
  listForUser(userId: number): Promise<ConversationSummary[]>;
  getUnreadCounts(userId: number): Promise<{ unread_conversations: number; unread_messages: number }>;
  getRuleContext(conversationId: number): Promise<ConversationRuleContext | null>;
  getConversationSummaryById(conversationId: number, viewerUserId: number): Promise<ConversationSummary | null>;
  findConversationIdBySwapId(swapId: number): Promise<{
    conversationId: number | null;
    swapExists: boolean;
    swapStatus: SwapStatus | null;
    senderId: number | null;
    receiverId: number | null;
  }>;
  listMessages(conversationId: number): Promise<MessageItem[]>;
  markRead(conversationId: number, userId: number): Promise<void>;
  createMessage(conversationId: number, senderId: number, body: string): Promise<MessageItem>;
}

const CONVERSATION_SUMMARY_SELECT = `
  SELECT
    c.id,
    CASE WHEN c.group_id IS NOT NULL THEN 'group' ELSE 'swap' END AS kind,
    c.swap_request_id,
    sr.status AS swap_status,
    CASE
      WHEN sr.id IS NULL THEN FALSE
      ELSE EXISTS (
        SELECT 1 FROM reviews rv
        WHERE rv.swap_request_id = sr.id AND rv.reviewer_id = $1
      )
    END AS has_reviewed,
    CASE
      WHEN g.id IS NOT NULL THEN json_build_object('id', g.id, 'name', g.name)
      ELSE NULL
    END AS group,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object('id', u.id, 'handle', u.handle, 'avatar_url', u.avatar_url)
          ORDER BY u.handle ASC
        )
        FROM conversation_participants cp2
        JOIN users u ON u.id = cp2.user_id
        WHERE cp2.conversation_id = c.id
      ),
      '[]'::json
    ) AS participants,
    (
      SELECT json_build_object(
        'id', m.id,
        'sender_id', m.sender_id,
        'sender_handle', su.handle,
        'body', m.body,
        'created_at', m.created_at
      )
      FROM messages m
      JOIN users su ON su.id = m.sender_id
      WHERE m.conversation_id = c.id
      ORDER BY m.created_at DESC, m.id DESC
      LIMIT 1
    ) AS last_message,
    (
      SELECT COUNT(*)::int
      FROM messages m2
      WHERE m2.conversation_id = c.id
        AND m2.sender_id <> $1
        AND m2.created_at > COALESCE(cp.last_read_at, TIMESTAMPTZ '1970-01-01 00:00:00+00')
    ) AS unread_count,
    c.created_at
  FROM conversations c
  JOIN conversation_participants cp
    ON cp.conversation_id = c.id AND cp.user_id = $1
  LEFT JOIN swap_requests sr ON sr.id = c.swap_request_id
  LEFT JOIN groups g ON g.id = c.group_id
`;

export const pgMessagingRepository: MessagingRepository = {
  async listForUser(userId: number): Promise<ConversationSummary[]> {
    const res = await query<ConversationSummary>(
      `${CONVERSATION_SUMMARY_SELECT}
       WHERE (c.swap_request_id IS NULL OR sr.status = 'accepted')
       ORDER BY COALESCE(
         (SELECT MAX(m3.created_at) FROM messages m3 WHERE m3.conversation_id = c.id),
         c.created_at
       ) DESC`,
      [userId],
    );
    return res.rows;
  },

  async getUnreadCounts(userId: number) {
    const res = await query<{
      unread_conversations: number;
      unread_messages: number;
    }>(
      `SELECT
         COUNT(DISTINCT m.conversation_id)::int AS unread_conversations,
         COUNT(m.id)::int AS unread_messages
       FROM conversation_participants cp
       JOIN conversations c ON c.id = cp.conversation_id
       LEFT JOIN swap_requests sr ON sr.id = c.swap_request_id
       JOIN messages m
         ON m.conversation_id = cp.conversation_id
        AND m.sender_id <> $1
        AND m.created_at > COALESCE(cp.last_read_at, TIMESTAMPTZ '1970-01-01 00:00:00+00')
       WHERE cp.user_id = $1
         AND (c.swap_request_id IS NULL OR sr.status = 'accepted')`,
      [userId],
    );
    return (
      res.rows[0] ?? {
        unread_conversations: 0,
        unread_messages: 0,
      }
    );
  },

  async getRuleContext(conversationId: number): Promise<ConversationRuleContext | null> {
    const res = await query<{
      id: number;
      swap_request_id: number | null;
      swap_status: SwapStatus | null;
      group_id: number | null;
      participant_ids: number[];
    }>(
      `SELECT
         c.id,
         c.swap_request_id,
         sr.status AS swap_status,
         c.group_id,
         COALESCE(
           ARRAY(
             SELECT cp.user_id
             FROM conversation_participants cp
             WHERE cp.conversation_id = c.id
           ),
           ARRAY[]::int[]
         ) AS participant_ids
       FROM conversations c
       LEFT JOIN swap_requests sr ON sr.id = c.swap_request_id
       WHERE c.id = $1`,
      [conversationId],
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      swap_request_id: row.swap_request_id,
      swap_status: row.swap_status,
      group_id: row.group_id,
      participantUserIds: row.participant_ids,
    };
  },

  async getConversationSummaryById(
    conversationId: number,
    viewerUserId: number,
  ): Promise<ConversationSummary | null> {
    const res = await query<ConversationSummary>(
      `${CONVERSATION_SUMMARY_SELECT}
       WHERE c.id = $2`,
      [viewerUserId, conversationId],
    );
    return res.rows[0] ?? null;
  },

  async findConversationIdBySwapId(swapId: number) {
    const res = await query<{
      swap_id: number;
      status: SwapStatus;
      sender_id: number;
      receiver_id: number;
      conversation_id: number | null;
    }>(
      `SELECT
         sr.id AS swap_id,
         sr.status,
         sr.sender_id,
         sr.receiver_id,
         c.id AS conversation_id
       FROM swap_requests sr
       LEFT JOIN conversations c ON c.swap_request_id = sr.id
       WHERE sr.id = $1`,
      [swapId],
    );
    const row = res.rows[0];
    if (!row) {
      return {
        conversationId: null,
        swapExists: false,
        swapStatus: null,
        senderId: null,
        receiverId: null,
      };
    }
    return {
      conversationId: row.conversation_id,
      swapExists: true,
      swapStatus: row.status,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
    };
  },

  async listMessages(conversationId: number): Promise<MessageItem[]> {
    const res = await query<MessageItem>(
      `SELECT
         m.id,
         m.conversation_id,
         m.sender_id,
         u.handle AS sender_handle,
         u.avatar_url AS sender_avatar_url,
         m.body,
         m.created_at
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at ASC, m.id ASC`,
      [conversationId],
    );
    return res.rows;
  },

  async markRead(conversationId: number, userId: number): Promise<void> {
    await query(
      `UPDATE conversation_participants
       SET last_read_at = NOW()
       WHERE conversation_id = $1 AND user_id = $2`,
      [conversationId, userId],
    );
  },

  async createMessage(
    conversationId: number,
    senderId: number,
    body: string,
  ): Promise<MessageItem> {
    const res = await query<{ id: number }>(
      `INSERT INTO messages (conversation_id, sender_id, body)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [conversationId, senderId, body],
    );
    await this.markRead(conversationId, senderId);

    const msgRes = await query<MessageItem>(
      `SELECT
         m.id,
         m.conversation_id,
         m.sender_id,
         u.handle AS sender_handle,
         u.avatar_url AS sender_avatar_url,
         m.body,
         m.created_at
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.id = $1`,
      [res.rows[0].id],
    );
    return msgRes.rows[0];
  },
};
