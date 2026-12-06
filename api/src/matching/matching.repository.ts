import { query } from '../config/db';
import { ExperienceLevel, MatchSkill, MatchUserInput } from './matching.service';

export interface ActivePairSwapInfo {
  other_user_id: number;
  swap_id: number;
  status: 'pending' | 'accepted';
}

export interface MatchingRepository {
  getMatchUserById(userId: number): Promise<MatchUserInput | null>;
  getAllCandidateMatchUsers(excludeUserId: number): Promise<MatchUserInput[]>;
  getActiveSwapsByUser(userId: number): Promise<Map<number, ActivePairSwapInfo>>;
}

interface RawUserSkillRow {
  id: number;
  handle: string;
  bio: string | null;
  experience_level: ExperienceLevel | null;
  avatar_url: string | null;
  offered_skills: MatchSkill[];
  wanted_skills: MatchSkill[];
}

const USER_WITH_SKILLS_SELECT = `
  SELECT
    u.id,
    u.handle,
    u.bio,
    u.experience_level,
    u.avatar_url,
    COALESCE(
      json_agg(
        DISTINCT jsonb_build_object('id', s.id, 'name', s.name, 'category', s.category)
      ) FILTER (WHERE us.kind = 'offered' AND s.id IS NOT NULL),
      '[]'::json
    ) AS offered_skills,
    COALESCE(
      json_agg(
        DISTINCT jsonb_build_object('id', s.id, 'name', s.name, 'category', s.category)
      ) FILTER (WHERE us.kind = 'wanted' AND s.id IS NOT NULL),
      '[]'::json
    ) AS wanted_skills
  FROM users u
  LEFT JOIN user_skills us ON us.user_id = u.id
  LEFT JOIN skills s ON s.id = us.skill_id
`;

function mapRow(row: RawUserSkillRow): MatchUserInput {
  return {
    id: row.id,
    handle: row.handle,
    bio: row.bio,
    experience_level: row.experience_level,
    avatar_url: row.avatar_url,
    offeredSkills: row.offered_skills ?? [],
    wantedSkills: row.wanted_skills ?? [],
  };
}

export const pgMatchingRepository: MatchingRepository = {
  async getMatchUserById(userId: number): Promise<MatchUserInput | null> {
    const res = await query<RawUserSkillRow>(
      `${USER_WITH_SKILLS_SELECT}
       WHERE u.id = $1
       GROUP BY u.id`,
      [userId],
    );
    return res.rows[0] ? mapRow(res.rows[0]) : null;
  },

  async getAllCandidateMatchUsers(excludeUserId: number): Promise<MatchUserInput[]> {
    const res = await query<RawUserSkillRow>(
      `${USER_WITH_SKILLS_SELECT}
       WHERE u.id <> $1
       GROUP BY u.id`,
      [excludeUserId],
    );
    return res.rows.map(mapRow);
  },

  async getActiveSwapsByUser(userId: number): Promise<Map<number, ActivePairSwapInfo>> {
    const res = await query<{
      id: number;
      sender_id: number;
      receiver_id: number;
      status: 'pending' | 'accepted';
    }>(
      `SELECT id, sender_id, receiver_id, status
       FROM swap_requests
       WHERE (sender_id = $1 OR receiver_id = $1)
         AND status IN ('pending', 'accepted')`,
      [userId],
    );

    const map = new Map<number, ActivePairSwapInfo>();
    for (const row of res.rows) {
      const otherUserId = row.sender_id === userId ? row.receiver_id : row.sender_id;
      map.set(otherUserId, {
        other_user_id: otherUserId,
        swap_id: row.id,
        status: row.status,
      });
    }
    return map;
  },
};
