import { query } from '../config/db';
import { SkillRecord } from '../skills/skills.repository';

export interface ChallengeRecord {
  id: number;
  user_id: number;
  title: string;
  problem: string;
  solution: string;
  created_at: string;
  skill: SkillRecord | null;
}

const CHALLENGE_SELECT = `
  SELECT
    c.id,
    c.user_id,
    c.title,
    c.problem,
    c.solution,
    c.created_at,
    CASE
      WHEN s.id IS NOT NULL THEN json_build_object('id', s.id, 'name', s.name, 'category', s.category)
      ELSE NULL
    END AS skill
  FROM challenges c
  LEFT JOIN skills s ON s.id = c.skill_id
`;

export interface ChallengesRepository {
  findById(id: number): Promise<ChallengeRecord | null>;
  create(data: {
    userId: number;
    skillId: number | null;
    title: string;
    problem: string;
    solution: string;
  }): Promise<ChallengeRecord>;
  update(
    id: number,
    data: {
      skillId?: number | null;
      title?: string;
      problem?: string;
      solution?: string;
    },
  ): Promise<ChallengeRecord | null>;
  delete(id: number): Promise<void>;
}

export const pgChallengesRepository: ChallengesRepository = {
  async findById(id: number): Promise<ChallengeRecord | null> {
    const res = await query<ChallengeRecord>(`${CHALLENGE_SELECT} WHERE c.id = $1`, [id]);
    return res.rows[0] ?? null;
  },

  async create({ userId, skillId, title, problem, solution }): Promise<ChallengeRecord> {
    const ins = await query<{ id: number }>(
      `INSERT INTO challenges (user_id, skill_id, title, problem, solution)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [userId, skillId, title, problem, solution],
    );
    const created = await this.findById(ins.rows[0].id);
    if (!created) throw new Error('Failed to load created challenge');
    return created;
  },

  async update(id, data): Promise<ChallengeRecord | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.title !== undefined) {
      values.push(data.title);
      fields.push(`title = $${values.length}`);
    }
    if (data.skillId !== undefined) {
      values.push(data.skillId);
      fields.push(`skill_id = $${values.length}`);
    }
    if (data.problem !== undefined) {
      values.push(data.problem);
      fields.push(`problem = $${values.length}`);
    }
    if (data.solution !== undefined) {
      values.push(data.solution);
      fields.push(`solution = $${values.length}`);
    }

    if (fields.length > 0) {
      values.push(id);
      await query(
        `UPDATE challenges SET ${fields.join(', ')} WHERE id = $${values.length}`,
        values,
      );
    }

    return this.findById(id);
  },

  async delete(id: number): Promise<void> {
    await query('DELETE FROM challenges WHERE id = $1', [id]);
  },
};
