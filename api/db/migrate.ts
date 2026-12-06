import fs from 'fs';
import path from 'path';
import { closePool, getPool } from '../src/config/db';

export async function runMigrations(schema?: string): Promise<void> {
  const migrationPath = path.resolve(__dirname, 'migrations/001_init.sql');
  const sql = fs.readFileSync(migrationPath, 'utf-8');

  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    if (schema) {
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
      await client.query(`SET LOCAL search_path TO ${schema}, public`);
    }
    await client.query(sql);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  runMigrations()
    .then(async () => {
      console.log('[db:migrate] 001_init.sql applied successfully (20 tables + indexes + RLS).');
      await closePool();
    })
    .catch(async (err) => {
      console.error('[db:migrate] Migration failed:', err instanceof Error ? err.message : err);
      await closePool();
      process.exit(1);
    });
}
