import request from 'supertest';
import app from '../src/app';
import { closePool, query } from '../src/config/db';

describe('API & Supabase Database Health E2E', () => {
  afterAll(async () => {
    await closePool();
  });

  it('GET /api/v1/health returns 200 with connected Supabase database', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('enables Row Level Security on all 20 application tables', async () => {
    const res = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM pg_tables
       WHERE schemaname = 'public' AND rowsecurity = true`,
    );
    expect(Number(res.rows[0].count)).toBeGreaterThanOrEqual(20);
  });

  it('returns consistent JSON 404 error shape for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Route GET /api/v1/does-not-exist not found',
      },
    });
  });
});
