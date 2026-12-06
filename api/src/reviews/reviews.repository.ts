import { query } from '../config/db';
import { ReviewSwapContext } from './review-rules';

export interface ReviewItem {
  id: number;
  swap_request_id: number;
  reviewer_id: number;
  reviewee_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer: {
    id: number;
    handle: string;
    avatar_url: string | null;
  };
}

export interface ReviewsRepository {
  getSwapContext(swapId: number): Promise<ReviewSwapContext | null>;
  hasUserReviewedSwap(swapId: number, reviewerId: number): Promise<boolean>;
  create(data: {
    swapRequestId: number;
    reviewerId: number;
    revieweeId: number;
    rating: number;
    comment: string | null;
  }): Promise<ReviewItem>;
}

export const pgReviewsRepository: ReviewsRepository = {
  async getSwapContext(swapId: number): Promise<ReviewSwapContext | null> {
    const res = await query<ReviewSwapContext>(
      'SELECT id, sender_id, receiver_id, status FROM swap_requests WHERE id = $1',
      [swapId],
    );
    return res.rows[0] ?? null;
  },

  async hasUserReviewedSwap(swapId: number, reviewerId: number): Promise<boolean> {
    const res = await query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM reviews
         WHERE swap_request_id = $1 AND reviewer_id = $2
       ) AS exists`,
      [swapId, reviewerId],
    );
    return Boolean(res.rows[0]?.exists);
  },

  async create({
    swapRequestId,
    reviewerId,
    revieweeId,
    rating,
    comment,
  }): Promise<ReviewItem> {
    const ins = await query<{ id: number }>(
      `INSERT INTO reviews (swap_request_id, reviewer_id, reviewee_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [swapRequestId, reviewerId, revieweeId, rating, comment],
    );

    const res = await query<ReviewItem>(
      `SELECT
         r.id,
         r.swap_request_id,
         r.reviewer_id,
         r.reviewee_id,
         r.rating,
         r.comment,
         r.created_at,
         json_build_object(
           'id', u.id,
           'handle', u.handle,
           'avatar_url', u.avatar_url
         ) AS reviewer
       FROM reviews r
       JOIN users u ON u.id = r.reviewer_id
       WHERE r.id = $1`,
      [ins.rows[0].id],
    );
    return res.rows[0];
  },
};
