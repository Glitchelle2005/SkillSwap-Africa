import request from 'supertest';
import app from '../src/app';
import { closePool, query } from '../src/config/db';

describe('API Foundation, Auth, Skills & Public Profiles E2E', () => {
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

  it('GET /api/v1/skills returns seeded skills with resources', async () => {
    const res = await request(app).get('/api/v1/skills?search=React');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.skills)).toBe(true);
    expect(res.body.skills.some((s: { name: string }) => s.name === 'React')).toBe(true);
  });

  it('POST /api/v1/auth/login authenticates demo user and GET /api/v1/auth/me works', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'amina@demo.skillswap.africa', password: 'Password123!' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
    expect(loginRes.body.user.handle).toBe('amina_dev');
    expect('password_hash' in loginRes.body.user).toBe(false);

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.offered_skills.length).toBeGreaterThan(0);

    // Matches: @kwame_backend should be a high-scoring mutual match for @amina_dev
    const matchesRes = await request(app)
      .get('/api/v1/matches')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.matches.length).toBeGreaterThan(0);
    expect(matchesRes.body.matches[0].candidate.handle).toBe('kwame_backend');
    expect(matchesRes.body.matches[0].isMutual).toBe(true);

    // Swaps: list received/sent & reject self-swap with 400
    const swapsRes = await request(app)
      .get('/api/v1/swaps')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(swapsRes.status).toBe(200);
    expect(swapsRes.body.received.length).toBeGreaterThan(0);

    const selfSwapRes = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${loginRes.body.token}`)
      .send({ receiver_id: loginRes.body.user.id });

    expect(selfSwapRes.status).toBe(400);
    expect(selfSwapRes.body.error.code).toBe('SELF_SWAP_FORBIDDEN');

    // Messaging: list conversations & reject messaging on a pending swap with 403
    const convsRes = await request(app)
      .get('/api/v1/conversations')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(convsRes.status).toBe(200);
    expect(convsRes.body.conversations.length).toBeGreaterThan(0);

    const pendingSwap = swapsRes.body.received.find(
      (s: { status: string }) => s.status === 'pending',
    );
    if (pendingSwap) {
      const pendingMsgRes = await request(app)
        .post(`/api/v1/swaps/${pendingSwap.id}/messages`)
        .set('Authorization', `Bearer ${loginRes.body.token}`)
        .send({ body: 'Should fail on pending swap' });
      expect(pendingMsgRes.status).toBe(403);
      expect(pendingMsgRes.body.error.code).toBe('SWAP_NOT_ACCEPTED');
    }

    // Learning path & career paths: topological order puts prerequisites first
    const lpRes = await request(app)
      .get('/api/v1/learning-path')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(lpRes.status).toBe(200);
    expect(lpRes.body.careerPaths.length).toBeGreaterThan(0);
    expect(lpRes.body.learningPath.steps.length).toBeGreaterThan(0);
    const stepNames = lpRes.body.learningPath.steps.map(
      (st: { skill: { name: string } }) => st.skill.name,
    );
    expect(stepNames.indexOf('Node.js')).toBeLessThan(stepNames.indexOf('Express'));
    expect(stepNames.indexOf('SQL')).toBeLessThan(stepNames.indexOf('PostgreSQL'));

    // Opportunities & referrals: sorted by fit % descending and includes referral banners
    const oppsRes = await request(app)
      .get('/api/v1/opportunities')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(oppsRes.status).toBe(200);
    expect(oppsRes.body.opportunities.length).toBeGreaterThanOrEqual(20);
    expect(oppsRes.body.opportunities[0].fit.fitPercent).toBeGreaterThanOrEqual(
      oppsRes.body.opportunities[oppsRes.body.opportunities.length - 1].fit.fitPercent,
    );

    const unauthImport = await request(app).post('/api/v1/opportunities/import');
    expect(unauthImport.status).toBe(401);

    // Groups & Full Dashboard summary
    const groupsRes = await request(app)
      .get('/api/v1/groups')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(groupsRes.status).toBe(200);
    expect(groupsRes.body.groups.length).toBeGreaterThanOrEqual(2);

    const dashRes = await request(app)
      .get('/api/v1/dashboard')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.profileCompleteness.percent).toBe(100);
    expect(dashRes.body.topMatches.length).toBeGreaterThan(0);
    expect(dashRes.body.topOpportunities.length).toBe(3);
  });

  it('GET /api/v1/auth/me rejects unauthenticated access with 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('GET /api/v1/users/:handle returns public profile without exposing email or password_hash', async () => {
    const res = await request(app).get('/api/v1/users/amina_dev');

    expect(res.status).toBe(200);
    expect(res.body.profile.handle).toBe('amina_dev');
    expect('email' in res.body.profile).toBe(false);
    expect('password_hash' in res.body.profile).toBe(false);
    expect(res.body.profile.reviews.length).toBeGreaterThan(0);
    expect(res.body.profile.challenges.length).toBeGreaterThan(0);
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
