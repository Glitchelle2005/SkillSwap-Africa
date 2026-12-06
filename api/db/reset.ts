import { closePool, getPool } from '../src/config/db';
import { runMigrations } from './migrate';
import { seedDatabase } from './seed';

export async function resetDatabase(schema?: string): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    if (schema) {
      await client.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      await client.query(`CREATE SCHEMA ${schema}`);
    } else {
      await client.query(`
        DROP TABLE IF EXISTS
          referrals,
          opportunity_skills,
          opportunities,
          reviews,
          messages,
          conversation_participants,
          conversations,
          group_members,
          groups,
          swap_requests,
          challenges,
          user_learning_progress,
          user_skills,
          career_path_skills,
          career_paths,
          skill_resources,
          skill_prerequisites,
          skills,
          password_reset_tokens,
          users
        CASCADE;
      `);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  await runMigrations(schema);
  await seedDatabase(schema);
}

if (require.main === module) {
  resetDatabase()
    .then(async () => {
      console.log('[db:reset] Database dropped, migrated, and seeded cleanly.');
      await closePool();
    })
    .catch(async (err) => {
      console.error('[db:reset] Reset failed:', err instanceof Error ? err.message : err);
      await closePool();
      process.exit(1);
    });
}
