import { PoolClient } from 'pg';
import { query, withTransaction } from '../config/db';
import { SkillRecord } from '../skills/skills.repository';

export interface SelfUserProfile {
  id: number;
  handle: string;
  email: string;
  bio: string | null;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  created_at: string;
  offered_skills: SkillRecord[];
  wanted_skills: SkillRecord[];
}

export interface PublicProfileReview {
  id: number;
  swap_request_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer: {
    id: number;
    handle: string;
    avatar_url: string | null;
  };
}

export interface PublicProfileChallenge {
  id: number;
  title: string;
  problem: string;
  solution: string;
  created_at: string;
  skill: SkillRecord | null;
}

export interface PublicUserProfile {
  id: number;
  handle: string;
  bio: string | null;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
  avatar_url: string | null;
  created_at: string;
  offered_skills: SkillRecord[];
  wanted_skills: SkillRecord[];
  stats: {
    average_rating: number | null;
    review_count: number;
  };
  reviews: PublicProfileReview[];
  challenges: PublicProfileChallenge[];
}

async function fetchUserSkills(
  userId: number,
  client?: PoolClient,
): Promise<{ offered: SkillRecord[]; wanted: SkillRecord[] }> {
  const runner = client ? client.query.bind(client) : query;
  const res = await runner<{
    id: number;
    name: string;
    category: string | null;
    kind: 'offered' | 'wanted';
  }>(
    `SELECT s.id, s.name, s.category, us.kind
     FROM user_skills us
     JOIN skills s ON s.id = us.skill_id
     WHERE us.user_id = $1
     ORDER BY s.name ASC`,
    [userId],
  );

  const offered: SkillRecord[] = [];
  const wanted: SkillRecord[] = [];
  for (const row of res.rows) {
    const item = { id: row.id, name: row.name, category: row.category };
    if (row.kind === 'offered') offered.push(item);
    else wanted.push(item);
  }
  return { offered, wanted };
}

export interface UsersRepository {
  findSelfById(userId: number): Promise<SelfUserProfile | null>;
  findPublicByHandle(handle: string): Promise<PublicUserProfile | null>;
  completeOnboarding(
    userId: number,
    data: {
      bio: string;
      experience_level: 'beginner' | 'intermediate' | 'advanced';
      avatar_url: string | null;
      offered_skill_ids: number[];
      wanted_skill_ids: number[];
    },
  ): Promise<SelfUserProfile | null>;
  updateProfile(
    userId: number,
    data: {
      bio?: string;
      experience_level?: 'beginner' | 'intermediate' | 'advanced';
      avatar_url?: string | null;
      offered_skill_ids?: number[];
      wanted_skill_ids?: number[];
    },
  ): Promise<SelfUserProfile | null>;
}

async function replaceUserSkillsTx(
  client: PoolClient,
  userId: number,
  offeredIds: number[],
  wantedIds: number[],
): Promise<void> {
  await client.query('DELETE FROM user_skills WHERE user_id = $1', [userId]);

  const uniqueOffered = Array.from(new Set(offeredIds));
  const uniqueWanted = Array.from(new Set(wantedIds));

  const userIds: number[] = [];
  const skillIds: number[] = [];
  const kinds: string[] = [];

  for (const sid of uniqueOffered) {
    userIds.push(userId);
    skillIds.push(sid);
    kinds.push('offered');
  }
  for (const sid of uniqueWanted) {
    userIds.push(userId);
    skillIds.push(sid);
    kinds.push('wanted');
  }

  if (skillIds.length > 0) {
    await client.query(
      `INSERT INTO user_skills (user_id, skill_id, kind)
       SELECT * FROM UNNEST($1::int[], $2::int[], $3::varchar[])`,
      [userIds, skillIds, kinds],
    );
  }
}

export const pgUsersRepository: UsersRepository = {
  async findSelfById(userId: number): Promise<SelfUserProfile | null> {
    const res = await query<{
      id: number;
      handle: string;
      email: string;
      bio: string | null;
      experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
      avatar_url: string | null;
      onboarding_completed: boolean;
      created_at: string;
    }>(
      `SELECT id, handle, email, bio, experience_level, avatar_url, onboarding_completed, created_at
       FROM users
       WHERE id = $1`,
      [userId],
    );

    const row = res.rows[0];
    if (!row) return null;

    const skills = await fetchUserSkills(userId);
    return {
      ...row,
      offered_skills: skills.offered,
      wanted_skills: skills.wanted,
    };
  },

  async findPublicByHandle(handle: string): Promise<PublicUserProfile | null> {
    const userRes = await query<{
      id: number;
      handle: string;
      bio: string | null;
      experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
      avatar_url: string | null;
      created_at: string;
    }>(
      `SELECT id, handle, bio, experience_level, avatar_url, created_at
       FROM users
       WHERE LOWER(handle) = LOWER($1)
       LIMIT 1`,
      [handle],
    );

    const user = userRes.rows[0];
    if (!user) return null;

    const [skills, reviewsRes, challengesRes] = await Promise.all([
      fetchUserSkills(user.id),
      query<{
        id: number;
        swap_request_id: number;
        rating: number;
        comment: string | null;
        created_at: string;
        reviewer_id: number;
        reviewer_handle: string;
        reviewer_avatar_url: string | null;
      }>(
        `SELECT
           r.id,
           r.swap_request_id,
           r.rating,
           r.comment,
           r.created_at,
           u.id AS reviewer_id,
           u.handle AS reviewer_handle,
           u.avatar_url AS reviewer_avatar_url
         FROM reviews r
         JOIN users u ON u.id = r.reviewer_id
         WHERE r.reviewee_id = $1
         ORDER BY r.created_at DESC`,
        [user.id],
      ),
      query<{
        id: number;
        title: string;
        problem: string;
        solution: string;
        created_at: string;
        skill_id: number | null;
        skill_name: string | null;
        skill_category: string | null;
      }>(
        `SELECT
           c.id,
           c.title,
           c.problem,
           c.solution,
           c.created_at,
           s.id AS skill_id,
           s.name AS skill_name,
           s.category AS skill_category
         FROM challenges c
         LEFT JOIN skills s ON s.id = c.skill_id
         WHERE c.user_id = $1
         ORDER BY c.created_at DESC`,
        [user.id],
      ),
    ]);

    const reviews: PublicProfileReview[] = reviewsRes.rows.map((r) => ({
      id: r.id,
      swap_request_id: r.swap_request_id,
      rating: r.rating,
      comment: r.comment,
      created_at: r.created_at,
      reviewer: {
        id: r.reviewer_id,
        handle: r.reviewer_handle,
        avatar_url: r.reviewer_avatar_url,
      },
    }));

    const reviewCount = reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
        : null;

    const challenges: PublicProfileChallenge[] = challengesRes.rows.map((c) => ({
      id: c.id,
      title: c.title,
      problem: c.problem,
      solution: c.solution,
      created_at: c.created_at,
      skill: c.skill_id
        ? { id: c.skill_id, name: c.skill_name!, category: c.skill_category }
        : null,
    }));

    return {
      ...user,
      offered_skills: skills.offered,
      wanted_skills: skills.wanted,
      stats: {
        average_rating: averageRating,
        review_count: reviewCount,
      },
      reviews,
      challenges,
    };
  },

  async completeOnboarding(userId, data): Promise<SelfUserProfile | null> {
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE users
         SET bio = $1,
             experience_level = $2,
             avatar_url = $3,
             onboarding_completed = TRUE
         WHERE id = $4`,
        [data.bio, data.experience_level, data.avatar_url, userId],
      );
      await replaceUserSkillsTx(client, userId, data.offered_skill_ids, data.wanted_skill_ids);
    });

    return this.findSelfById(userId);
  },

  async updateProfile(userId, data): Promise<SelfUserProfile | null> {
    await withTransaction(async (client) => {
      const fields: string[] = [];
      const values: unknown[] = [];

      if (data.bio !== undefined) {
        values.push(data.bio);
        fields.push(`bio = $${values.length}`);
      }
      if (data.experience_level !== undefined) {
        values.push(data.experience_level);
        fields.push(`experience_level = $${values.length}`);
      }
      if (data.avatar_url !== undefined) {
        values.push(data.avatar_url);
        fields.push(`avatar_url = $${values.length}`);
      }

      if (fields.length > 0) {
        values.push(userId);
        await client.query(
          `UPDATE users SET ${fields.join(', ')} WHERE id = $${values.length}`,
          values,
        );
      }

      if (data.offered_skill_ids !== undefined || data.wanted_skill_ids !== undefined) {
        const current = await fetchUserSkills(userId, client);
        const offeredIds = data.offered_skill_ids ?? current.offered.map((s) => s.id);
        const wantedIds = data.wanted_skill_ids ?? current.wanted.map((s) => s.id);
        await replaceUserSkillsTx(client, userId, offeredIds, wantedIds);
      }
    });

    return this.findSelfById(userId);
  },
};
