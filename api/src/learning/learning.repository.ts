import { query, withTransaction } from '../config/db';
import { pgSkillsRepository } from '../skills/skills.repository';
import { pgUsersRepository, SelfUserProfile } from '../users/users.repository';
import { CareerPathDefinition } from './career-path.engine';
import {
  LearningStatus,
  PrerequisiteEdge,
  SkillCatalogNode,
} from './learning-path.engine';

export interface LearningRepository {
  getAllCareerPaths(): Promise<CareerPathDefinition[]>;
  getSkillsCatalog(): Promise<SkillCatalogNode[]>;
  getAllPrerequisites(): Promise<PrerequisiteEdge[]>;
  getUserProgressMap(userId: number): Promise<Record<number, LearningStatus>>;
  upsertProgress(userId: number, skillId: number, status: LearningStatus): Promise<void>;
  promoteSkillToOffered(userId: number, skillId: number): Promise<SelfUserProfile | null>;
}

export const pgLearningRepository: LearningRepository = {
  async getAllCareerPaths(): Promise<CareerPathDefinition[]> {
    const res = await query<{
      id: number;
      name: string;
      description: string | null;
      skills: Array<{ id: number; name: string; category: string | null }>;
    }>(
      `SELECT
         cp.id,
         cp.name,
         cp.description,
         COALESCE(
           json_agg(
             json_build_object('id', s.id, 'name', s.name, 'category', s.category)
             ORDER BY s.name ASC
           ) FILTER (WHERE s.id IS NOT NULL),
           '[]'::json
         ) AS skills
       FROM career_paths cp
       LEFT JOIN career_path_skills cps ON cps.career_path_id = cp.id
       LEFT JOIN skills s ON s.id = cps.skill_id
       GROUP BY cp.id
       ORDER BY cp.id ASC`,
    );
    return res.rows;
  },

  async getSkillsCatalog(): Promise<SkillCatalogNode[]> {
    return pgSkillsRepository.findAll({});
  },

  async getAllPrerequisites(): Promise<PrerequisiteEdge[]> {
    const res = await query<PrerequisiteEdge>(
      'SELECT skill_id, requires_skill_id FROM skill_prerequisites',
    );
    return res.rows;
  },

  async getUserProgressMap(userId: number): Promise<Record<number, LearningStatus>> {
    const res = await query<{ skill_id: number; status: LearningStatus }>(
      'SELECT skill_id, status FROM user_learning_progress WHERE user_id = $1',
      [userId],
    );
    const map: Record<number, LearningStatus> = {};
    for (const row of res.rows) {
      map[row.skill_id] = row.status;
    }
    return map;
  },

  async upsertProgress(
    userId: number,
    skillId: number,
    status: LearningStatus,
  ): Promise<void> {
    await query(
      `INSERT INTO user_learning_progress (user_id, skill_id, status, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id, skill_id)
       DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
      [userId, skillId, status],
    );
  },

  async promoteSkillToOffered(
    userId: number,
    skillId: number,
  ): Promise<SelfUserProfile | null> {
    await withTransaction(async (client) => {
      await client.query(
        `DELETE FROM user_skills
         WHERE user_id = $1 AND skill_id = $2 AND kind = 'wanted'`,
        [userId, skillId],
      );
      await client.query(
        `INSERT INTO user_skills (user_id, skill_id, kind)
         VALUES ($1, $2, 'offered')
         ON CONFLICT (user_id, skill_id, kind) DO NOTHING`,
        [userId, skillId],
      );
      await client.query(
        `INSERT INTO user_learning_progress (user_id, skill_id, status, updated_at)
         VALUES ($1, $2, 'done', NOW())
         ON CONFLICT (user_id, skill_id)
         DO UPDATE SET status = 'done', updated_at = NOW()`,
        [userId, skillId],
      );
    });

    return pgUsersRepository.findSelfById(userId);
  },
};
