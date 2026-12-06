import { query } from '../config/db';
import { OpportunityType } from '../opportunities/opportunities.schemas';

export interface AcceptedConnectionPeer {
  id: number;
  handle: string;
  avatar_url: string | null;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
}

export interface ReceivedReferralItem {
  id: number;
  reason: string | null;
  created_at: string;
  recommender: {
    id: number;
    handle: string;
    avatar_url: string | null;
  };
  opportunity: {
    id: number;
    title: string;
    company: string | null;
    type: OpportunityType;
    location: string | null;
    url: string;
  };
}

export interface ReferralsRepository {
  hasAcceptedSwapBetweenPair(userA: number, userB: number): Promise<boolean>;
  hasExistingReferral(
    opportunityId: number,
    recommenderId: number,
    recommendedId: number,
  ): Promise<boolean>;
  createReferral(data: {
    opportunityId: number;
    recommenderId: number;
    recommendedId: number;
    reason: string;
  }): Promise<{ id: number; created_at: string }>;
  listAcceptedConnections(userId: number): Promise<AcceptedConnectionPeer[]>;
  listReceivedReferrals(userId: number): Promise<ReceivedReferralItem[]>;
}

export const pgReferralsRepository: ReferralsRepository = {
  async hasAcceptedSwapBetweenPair(userA: number, userB: number): Promise<boolean> {
    const res = await query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM swap_requests
         WHERE status = 'accepted'
           AND (
             (sender_id = $1 AND receiver_id = $2) OR
             (sender_id = $2 AND receiver_id = $1)
           )
       ) AS exists`,
      [userA, userB],
    );
    return Boolean(res.rows[0]?.exists);
  },

  async hasExistingReferral(opportunityId, recommenderId, recommendedId): Promise<boolean> {
    const res = await query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM referrals
         WHERE opportunity_id = $1
           AND recommender_id = $2
           AND recommended_id = $3
       ) AS exists`,
      [opportunityId, recommenderId, recommendedId],
    );
    return Boolean(res.rows[0]?.exists);
  },

  async createReferral({ opportunityId, recommenderId, recommendedId, reason }) {
    const res = await query<{ id: number; created_at: string }>(
      `INSERT INTO referrals (opportunity_id, recommender_id, recommended_id, reason)
       VALUES ($1, $2, $3, $4)
       RETURNING id, created_at`,
      [opportunityId, recommenderId, recommendedId, reason],
    );
    return res.rows[0];
  },

  async listAcceptedConnections(userId: number): Promise<AcceptedConnectionPeer[]> {
    const res = await query<AcceptedConnectionPeer>(
      `SELECT DISTINCT
         u.id,
         u.handle,
         u.avatar_url,
         u.experience_level
       FROM swap_requests sr
       JOIN users u
         ON u.id = CASE WHEN sr.sender_id = $1 THEN sr.receiver_id ELSE sr.sender_id END
       WHERE (sr.sender_id = $1 OR sr.receiver_id = $1)
         AND sr.status = 'accepted'
       ORDER BY u.handle ASC`,
      [userId],
    );
    return res.rows;
  },

  async listReceivedReferrals(userId: number): Promise<ReceivedReferralItem[]> {
    const res = await query<ReceivedReferralItem>(
      `SELECT
         r.id,
         r.reason,
         r.created_at,
         json_build_object(
           'id', u.id,
           'handle', u.handle,
           'avatar_url', u.avatar_url
         ) AS recommender,
         json_build_object(
           'id', o.id,
           'title', o.title,
           'company', o.company,
           'type', o.type,
           'location', o.location,
           'url', o.url
         ) AS opportunity
       FROM referrals r
       JOIN users u ON u.id = r.recommender_id
       JOIN opportunities o ON o.id = r.opportunity_id
       WHERE r.recommended_id = $1
       ORDER BY r.created_at DESC`,
      [userId],
    );
    return res.rows;
  },
};
