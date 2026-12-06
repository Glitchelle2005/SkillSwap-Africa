import { query } from '../config/db';

export interface SkillRecord {
  id: number;
  name: string;
  category: string | null;
}

export interface SkillWithResources extends SkillRecord {
  resources: Array<{ id: number; title: string; url: string }>;
}

export interface SkillsRepository {
  findAll(filters: { search?: string; category?: string }): Promise<SkillWithResources[]>;
  findByNameCaseInsensitive(name: string): Promise<SkillRecord | null>;
  create(name: string, category: string): Promise<SkillRecord>;
  findExistingIds(ids: number[]): Promise<number[]>;
}

export const pgSkillsRepository: SkillsRepository = {
  async findAll({ search, category }): Promise<SkillWithResources[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`s.name ILIKE $${params.length}`);
    }
    if (category) {
      params.push(category);
      conditions.push(`LOWER(s.category) = LOWER($${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const res = await query<{
      id: number;
      name: string;
      category: string | null;
      resources: Array<{ id: number; title: string; url: string }>;
    }>(
      `SELECT
         s.id,
         s.name,
         s.category,
         COALESCE(
           json_agg(
             json_build_object('id', sr.id, 'title', sr.title, 'url', sr.url)
             ORDER BY sr.id
           ) FILTER (WHERE sr.id IS NOT NULL),
           '[]'::json
         ) AS resources
       FROM skills s
       LEFT JOIN skill_resources sr ON sr.skill_id = s.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY s.category ASC NULLS LAST, s.name ASC`,
      params,
    );

    return res.rows;
  },

  async findByNameCaseInsensitive(name: string): Promise<SkillRecord | null> {
    const res = await query<SkillRecord>(
      'SELECT id, name, category FROM skills WHERE LOWER(name) = LOWER($1) LIMIT 1',
      [name],
    );
    return res.rows[0] ?? null;
  },

  async create(name: string, category: string): Promise<SkillRecord> {
    const res = await query<SkillRecord>(
      'INSERT INTO skills (name, category) VALUES ($1, $2) RETURNING id, name, category',
      [name, category],
    );
    return res.rows[0];
  },

  async findExistingIds(ids: number[]): Promise<number[]> {
    if (ids.length === 0) return [];
    const res = await query<{ id: number }>(
      'SELECT id FROM skills WHERE id = ANY($1::int[])',
      [ids],
    );
    return res.rows.map((r) => r.id);
  },
};
