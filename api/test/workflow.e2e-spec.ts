import fs from 'fs';
import path from 'path';
import request from 'supertest';
import app from '../src/app';
import { closePool, getPool } from '../src/config/db';

const E2E_SCHEMA = 'skillswap_e2e_test';

describe('Full User Lifecycle & Negative Security Rules E2E (Isolated Schema)', () => {
  let jsSkillId = 0;
  let reactSkillId = 0;
  let nodeSkillId = 0;
  let pgSkillId = 0;

  let aliceToken = '';
  let aliceId = 0;
  let brianToken = '';
  let brianId = 0;
  let carolToken = '';
  let carolId = 0;

  let swapId = 0;
  let conversationId = 0;
  let opportunityId = 0;

  beforeAll(async () => {
    const migrationSql = fs.readFileSync(
      path.resolve(__dirname, '../db/migrations/001_init.sql'),
      'utf-8',
    );

    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      await client.query(`DROP SCHEMA IF EXISTS ${E2E_SCHEMA} CASCADE`);
      await client.query(`CREATE SCHEMA ${E2E_SCHEMA}`);
      await client.query(`SET LOCAL search_path TO ${E2E_SCHEMA}`);
      await client.query(migrationSql);

      const skillsIns = await client.query<{ id: number; name: string }>(
        `INSERT INTO skills (name, category) VALUES
         ('JavaScript', 'Web Development'),
         ('React', 'Web Development'),
         ('Node.js', 'Web Development'),
         ('PostgreSQL', 'Data')
         RETURNING id, name`,
      );
      for (const row of skillsIns.rows) {
        if (row.name === 'JavaScript') jsSkillId = row.id;
        if (row.name === 'React') reactSkillId = row.id;
        if (row.name === 'Node.js') nodeSkillId = row.id;
        if (row.name === 'PostgreSQL') pgSkillId = row.id;
      }

      await client.query(
        'INSERT INTO skill_prerequisites (skill_id, requires_skill_id) VALUES ($1, $2)',
        [reactSkillId, jsSkillId],
      );

      const cpRes = await client.query<{ id: number }>(
        `INSERT INTO career_paths (name, description)
         VALUES ('Full-Stack Developer', 'End-to-end web engineering')
         RETURNING id`,
      );
      await client.query(
        `INSERT INTO career_path_skills (career_path_id, skill_id)
         VALUES ($1, $2), ($1, $3), ($1, $4)`,
        [cpRes.rows[0].id, jsSkillId, reactSkillId, nodeSkillId],
      );

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    process.env.DB_SCHEMA = E2E_SCHEMA;
  }, 90000);

  afterAll(async () => {
    delete process.env.DB_SCHEMA;
    const client = await getPool().connect();
    try {
      await client.query(`DROP SCHEMA IF EXISTS ${E2E_SCHEMA} CASCADE`);
    } finally {
      client.release();
    }
    await closePool();
  }, 30000);

  it('1. rejects unauthenticated access (401) and invalid input payloads (400)', async () => {
    const unauthMatches = await request(app).get('/api/v1/matches');
    expect(unauthMatches.status).toBe(401);

    const unauthSwaps = await request(app).get('/api/v1/swaps');
    expect(unauthSwaps.status).toBe(401);

    const badRegister = await request(app).post('/api/v1/auth/register').send({
      handle: 'a!',
      email: 'not-an-email',
      password: '123',
    });
    expect(badRegister.status).toBe(400);
    expect(badRegister.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('2. registers, logs in, completes onboarding, adds skills, and builds prerequisite learning path', async () => {
    const aliceReg = await request(app).post('/api/v1/auth/register').send({
      handle: 'alice_ke',
      email: 'alice@test.skillswap.africa',
      password: 'Password123!',
    });
    expect(aliceReg.status).toBe(201);

    const brianReg = await request(app).post('/api/v1/auth/register').send({
      handle: 'brian_ug',
      email: 'brian@test.skillswap.africa',
      password: 'Password123!',
    });
    expect(brianReg.status).toBe(201);

    const carolReg = await request(app).post('/api/v1/auth/register').send({
      handle: 'carol_tz',
      email: 'carol@test.skillswap.africa',
      password: 'Password123!',
    });
    expect(carolReg.status).toBe(201);
    carolToken = carolReg.body.token as string;
    carolId = carolReg.body.user.id as number;

    const aliceLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@test.skillswap.africa',
      password: 'Password123!',
    });
    expect(aliceLogin.status).toBe(200);
    aliceToken = aliceLogin.body.token as string;
    aliceId = aliceLogin.body.user.id as number;

    const brianLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'brian@test.skillswap.africa',
      password: 'Password123!',
    });
    expect(brianLogin.status).toBe(200);
    brianToken = brianLogin.body.token as string;
    brianId = brianLogin.body.user.id as number;

    const aliceOnboard = await request(app)
      .put('/api/v1/users/me/onboarding')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        bio: 'Frontend developer in Nairobi offering JavaScript and React mentorship.',
        experience_level: 'intermediate',
        offered_skill_ids: [jsSkillId, reactSkillId],
        wanted_skill_ids: [nodeSkillId, pgSkillId],
      });
    expect(aliceOnboard.status).toBe(200);

    const brianOnboard = await request(app)
      .put('/api/v1/users/me/onboarding')
      .set('Authorization', `Bearer ${brianToken}`)
      .send({
        bio: 'Backend developer in Kampala offering Node.js and PostgreSQL mentorship.',
        experience_level: 'advanced',
        offered_skill_ids: [nodeSkillId, pgSkillId],
        wanted_skill_ids: [reactSkillId],
      });
    expect(brianOnboard.status).toBe(200);

    // Create a custom skill & verify Brian's prerequisite-ordered learning path
    const newSkill = await request(app)
      .post('/api/v1/skills')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Tailwind CSS', category: 'Web Development' });
    expect(newSkill.status).toBe(201);

    const brianPath = await request(app)
      .get('/api/v1/learning-path')
      .set('Authorization', `Bearer ${brianToken}`);
    expect(brianPath.status).toBe(200);
    expect(
      brianPath.body.learningPath.steps.map((s: { skill: { name: string } }) => s.skill.name),
    ).toEqual(['JavaScript', 'React']);
  });

  it('3. computes matches, sends swap, enforces 409 duplicate & 403 pending message rules, and accepts swap', async () => {
    const matchesRes = await request(app)
      .get('/api/v1/matches')
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.matches[0].candidate.handle).toBe('brian_ug');
    expect(matchesRes.body.matches[0].isMutual).toBe(true);

    const createSwapRes = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        receiver_id: brianId,
        intro_message: 'Let us swap React for Node.js & PostgreSQL!',
      });
    expect(createSwapRes.status).toBe(201);
    swapId = createSwapRes.body.swap.id as number;

    // Duplicate swap in either direction -> 409
    const dupForward = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ receiver_id: brianId });
    expect(dupForward.status).toBe(409);

    const dupReverse = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${brianToken}`)
      .send({ receiver_id: aliceId });
    expect(dupReverse.status).toBe(409);

    // Messaging on a pending swap -> 403
    const pendingMsg = await request(app)
      .post(`/api/v1/swaps/${swapId}/messages`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ body: 'Should be blocked while pending' });
    expect(pendingMsg.status).toBe(403);

    // Accept swap -> unlocks conversation
    const acceptRes = await request(app)
      .post(`/api/v1/swaps/${swapId}/accept`)
      .set('Authorization', `Bearer ${brianToken}`);
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.swap.status).toBe('accepted');
    conversationId = acceptRes.body.swap.conversation_id as number;
    expect(conversationId).toBeTruthy();
  });

  it('4. sends messages, blocks non-participants with 403, and submits 1-5 swap reviews', async () => {
    const msgRes = await request(app)
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ body: 'Excited to pair! Check https://react.dev/learn first.' });
    expect(msgRes.status).toBe(201);

    // Non-participant Carol reading or posting in conversation -> 403
    const outsiderRead = await request(app)
      .get(`/api/v1/conversations/${conversationId}`)
      .set('Authorization', `Bearer ${carolToken}`);
    expect(outsiderRead.status).toBe(403);

    const brianThread = await request(app)
      .get(`/api/v1/conversations/${conversationId}`)
      .set('Authorization', `Bearer ${brianToken}`);
    expect(brianThread.status).toBe(200);
    expect(brianThread.body.messages).toHaveLength(1);

    // Leave review & verify duplicate rejected with 409
    const reviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        swap_request_id: swapId,
        rating: 5,
        comment: 'Awesome Node.js and PostgreSQL mentorship!',
      });
    expect(reviewRes.status).toBe(201);

    const dupReview = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ swap_request_id: swapId, rating: 4 });
    expect(dupReview.status).toBe(409);

    const brianProfile = await request(app).get('/api/v1/users/brian_ug');
    expect(brianProfile.status).toBe(200);
    expect(brianProfile.body.profile.stats.average_rating).toBe(5);
    expect('email' in brianProfile.body.profile).toBe(false);
  });

  it('5. posts opportunity, refers accepted partner, manages challenges & groups, and resets password', async () => {
    const invalidOpp = await request(app)
      .post('/api/v1/opportunities')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        title: 'Backend Engineer',
        type: 'job',
        url: 'ftp://invalid.example.com',
        skill_ids: [nodeSkillId],
      });
    expect(invalidOpp.status).toBe(400);

    const createOpp = await request(app)
      .post('/api/v1/opportunities')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        title: 'Senior Node.js & PostgreSQL Engineer',
        company: 'Savannah FinTech',
        type: 'job',
        location: 'Kampala / Remote',
        url: 'https://savannah.example.com/jobs/backend',
        description: 'Build scalable payment APIs.',
        skill_ids: [nodeSkillId, pgSkillId],
      });
    expect(createOpp.status).toBe(201);
    opportunityId = createOpp.body.opportunity.id as number;

    // Unconnected referral fails with 403; accepted partner referral succeeds with 201
    const unconnectedRefer = await request(app)
      .post('/api/v1/referrals')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        opportunity_id: opportunityId,
        recommended_id: carolId,
        reason: 'No swap yet',
      });
    expect(unconnectedRefer.status).toBe(403);

    const referBrian = await request(app)
      .post('/api/v1/referrals')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        opportunity_id: opportunityId,
        recommended_id: brianId,
        reason: 'Strong Node.js and PostgreSQL engineer—paired on real schema design.',
      });
    expect(referBrian.status).toBe(201);

    const brianOpps = await request(app)
      .get('/api/v1/opportunities')
      .set('Authorization', `Bearer ${brianToken}`);
    expect(brianOpps.status).toBe(200);
    expect(brianOpps.body.opportunities[0].fit.fitPercent).toBe(100);
    expect(brianOpps.body.opportunities[0].referrals_for_me[0].recommender_handle).toBe('alice_ke');

    // Challenges CRUD
    const chCreate = await request(app)
      .post('/api/v1/challenges')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        title: 'Debouncing React search filters',
        skill_id: reactSkillId,
        problem: 'Typing into large lists lagged on mobile browsers.',
        solution: 'Split input state and debounced expensive filtering.',
      });
    expect(chCreate.status).toBe(201);

    // Groups create + join
    const grpCreate = await request(app)
      .post('/api/v1/groups')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'East Africa JS Builders', description: 'Weekly code reviews' });
    expect(grpCreate.status).toBe(201);
    const groupId = grpCreate.body.group.id as number;

    const grpJoin = await request(app)
      .post(`/api/v1/groups/${groupId}/join`)
      .set('Authorization', `Bearer ${brianToken}`);
    expect(grpJoin.status).toBe(200);

    // Forgot & Reset Password single-use check
    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'carol@test.skillswap.africa' });
    expect(forgotRes.status).toBe(200);
    const resetToken = forgotRes.body.reset_token as string;

    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, password: 'BrandNewPassword123!' });
    expect(resetRes.status).toBe(200);

    const reuseRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, password: 'AnotherPassword123!' });
    expect(reuseRes.status).toBe(400);
  });
});
