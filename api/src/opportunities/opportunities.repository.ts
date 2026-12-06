import { query, withTransaction } from '../config/db';
import { FitSkill } from './job-fit.engine';
import { OpportunityType } from './opportunities.schemas';

export interface OpportunityReferralBanner {
  id: number;
  recommender_id: number;
  recommender_handle: string;
  reason: string | null;
  created_at: string;
}

export interface OpportunityRow {
  id: number;
  title: string;
  company: string | null;
  description: string | null;
  url: string;
  type: OpportunityType;
  location: string | null;
  source: 'api' | 'seeded' | 'user';
  posted_by_handle: string | null;
  created_at: string;
  required_skills: FitSkill[];
  referrals_for_me: OpportunityReferralBanner[];
}

const OPPORTUNITY_SELECT_SQL = `
  SELECT
    o.id,
    o.title,
    o.company,
    o.description,
    o.url,
    o.type,
    o.location,
    o.source,
    pu.handle AS posted_by_handle,
    o.created_at,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object('id', s.id, 'name', s.name, 'category', s.category)
          ORDER BY s.name ASC
        )
        FROM opportunity_skills os
        JOIN skills s ON s.id = os.skill_id
        WHERE os.opportunity_id = o.id
      ),
      '[]'::json
    ) AS required_skills,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object(
            'id', rf.id,
            'recommender_id', rf.recommender_id,
            'recommender_handle', ru.handle,
            'reason', rf.reason,
            'created_at', rf.created_at
          )
          ORDER BY rf.created_at DESC
        )
        FROM referrals rf
        JOIN users ru ON ru.id = rf.recommender_id
        WHERE rf.opportunity_id = o.id AND rf.recommended_id = $1
      ),
      '[]'::json
    ) AS referrals_for_me
  FROM opportunities o
  LEFT JOIN users pu ON pu.id = o.posted_by
`;

export interface OpportunitiesRepository {
  listAllForUser(
    viewerUserId: number,
    filters: { type?: OpportunityType; skillId?: number },
  ): Promise<OpportunityRow[]>;
  findByIdForUser(opportunityId: number, viewerUserId: number): Promise<OpportunityRow | null>;
  existsById(opportunityId: number): Promise<boolean>;
  createUserOpportunity(data: {
    title: string;
    company: string | null;
    description: string | null;
    url: string;
    type: OpportunityType;
    location: string | null;
    postedBy: number;
    skillIds: number[];
  }): Promise<OpportunityRow>;
  upsertExternalOpportunity(data: {
    externalId: string;
    title: string;
    company: string | null;
    description: string | null;
    url: string;
    type: OpportunityType;
    location: string | null;
    skillIds: number[];
  }): Promise<void>;
}

export const pgOpportunitiesRepository: OpportunitiesRepository = {
  async listAllForUser(viewerUserId, { type, skillId }): Promise<OpportunityRow[]> {
    const params: unknown[] = [viewerUserId];
    const conditions: string[] = [];

    if (type) {
      params.push(type);
      conditions.push(`o.type = $${params.length}`);
    }
    if (skillId) {
      params.push(skillId);
      conditions.push(
        `EXISTS (
           SELECT 1 FROM opportunity_skills osk
           WHERE osk.opportunity_id = o.id AND osk.skill_id = $${params.length}
         )`,
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const res = await query<OpportunityRow>(
      `${OPPORTUNITY_SELECT_SQL}
       ${whereClause}
       ORDER BY o.created_at DESC`,
      params,
    );
    return res.rows;
  },

  async findByIdForUser(opportunityId, viewerUserId): Promise<OpportunityRow | null> {
    const res = await query<OpportunityRow>(
      `${OPPORTUNITY_SELECT_SQL}
       WHERE o.id = $2`,
      [viewerUserId, opportunityId],
    );
    return res.rows[0] ?? null;
  },

  async existsById(opportunityId: number): Promise<boolean> {
    const res = await query<{ exists: boolean }>(
      'SELECT EXISTS (SELECT 1 FROM opportunities WHERE id = $1) AS exists',
      [opportunityId],
    );
    return Boolean(res.rows[0]?.exists);
  },

  async createUserOpportunity(data): Promise<OpportunityRow> {
    const newId = await withTransaction(async (client) => {
      const ins = await client.query<{ id: number }>(
        `INSERT INTO opportunities (title, company, description, url, type, location, source, posted_by)
         VALUES ($1, $2, $3, $4, $5, $6, 'user', $7)
         RETURNING id`,
        [
          data.title,
          data.company,
          data.description,
          data.url,
          data.type,
          data.location,
          data.postedBy,
        ],
      );
      const oppId = ins.rows[0].id;
      const uniqueSkillIds = Array.from(new Set(data.skillIds));
      if (uniqueSkillIds.length > 0) {
        await client.query(
          `INSERT INTO opportunity_skills (opportunity_id, skill_id)
           SELECT $1, UNNEST($2::int[])`,
          [oppId, uniqueSkillIds],
        );
      }
      return oppId;
    });

    const created = await this.findByIdForUser(newId, data.postedBy);
    if (!created) throw new Error('Failed to load created opportunity');
    return created;
  },

  async upsertExternalOpportunity(data): Promise<void> {
    await withTransaction(async (client) => {
      const up = await client.query<{ id: number }>(
        `INSERT INTO opportunities (title, company, description, url, type, location, source, external_id)
         VALUES ($1, $2, $3, $4, $5, $6, 'api', $7)
         ON CONFLICT (external_id) DO UPDATE SET
           title = EXCLUDED.title,
           company = EXCLUDED.company,
           description = EXCLUDED.description,
           url = EXCLUDED.url,
           location = EXCLUDED.location
         RETURNING id`,
        [
          data.title,
          data.company,
          data.description,
          data.url,
          data.type,
          data.location,
          data.externalId,
        ],
      );
      const oppId = up.rows[0].id;
      await client.query('DELETE FROM opportunity_skills WHERE opportunity_id = $1', [oppId]);
      const uniqueSkillIds = Array.from(new Set(data.skillIds));
      if (uniqueSkillIds.length > 0) {
        await client.query(
          `INSERT INTO opportunity_skills (opportunity_id, skill_id)
           SELECT $1, UNNEST($2::int[])`,
          [oppId, uniqueSkillIds],
        );
      }
    });
  },
};
