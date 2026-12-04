import { query } from '../config/db';

export interface HealthRepository {
  pingDatabase(): Promise<boolean>;
}

export const pgHealthRepository: HealthRepository = {
  async pingDatabase(): Promise<boolean> {
    const result = await query<{ ok: number }>('SELECT 1 AS ok');
    return result.rows[0]?.ok === 1;
  },
};
