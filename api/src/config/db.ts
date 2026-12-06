import dns from 'dns';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { env } from './env';

// Prefer IPv4 DNS resolution so IPv4-only networks do not time out on dual-stack pooler hosts
dns.setDefaultResultOrder('ipv4first');

let pool: Pool | null = null;

function resolveConnectionString(): string {
  if (env.NODE_ENV === 'test' && env.TEST_DATABASE_URL) {
    return env.TEST_DATABASE_URL;
  }
  return env.DATABASE_URL;
}

function shouldUseSsl(connectionString: string): boolean {
  if (process.env.DB_SSL === 'false') return false;
  if (process.env.DB_SSL === 'true') return true;
  try {
    const parsed = new URL(connectionString);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') {
      return false;
    }
  } catch {
    // Fallback to SSL enabled for cloud Postgres strings
  }
  return true;
}

export function getPool(): Pool {
  if (!pool) {
    const connectionString = resolveConnectionString();
    const useSsl = shouldUseSsl(connectionString);
    const schema = process.env.DB_SCHEMA || env.DB_SCHEMA;

    pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 8000,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      ...(schema ? { options: `-c search_path=${schema},public` } : {}),
    });
  }
  return pool;
}

function isTransientConnectError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('connection timeout') ||
    msg.includes('connection terminated') ||
    msg.includes('etimedout') ||
    msg.includes('econnreset')
  );
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  try {
    return await getPool().query<T>(text, params);
  } catch (err) {
    if (isTransientConnectError(err)) {
      return getPool().query<T>(text, params);
    }
    throw err;
  }
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
