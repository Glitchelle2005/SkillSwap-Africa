import bcrypt from 'bcryptjs';
import { closePool, getPool } from '../src/config/db';
import {
  SEED_CAREER_PATHS,
  SEED_CHALLENGES,
  SEED_OPPORTUNITIES,
  SEED_PREREQUISITES,
  SEED_SKILLS,
  SEED_USERS,
} from './seed-data';

export const DEMO_PASSWORD = 'Password123!';

export async function seedDatabase(schema?: string): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const client = await getPool().connect();

  try {
    await client.query('BEGIN');
    if (schema) {
      await client.query(`SET LOCAL search_path TO ${schema}, public`);
    }

    await client.query(`
      TRUNCATE TABLE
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
      RESTART IDENTITY CASCADE;
    `);

    // 1. Bulk insert Skills
    const skillNames = SEED_SKILLS.map((s) => s.name);
    const skillCategories = SEED_SKILLS.map((s) => s.category);
    const skillsRes = await client.query<{ id: number; name: string }>(
      `INSERT INTO skills (name, category)
       SELECT * FROM UNNEST($1::varchar[], $2::varchar[])
       RETURNING id, name`,
      [skillNames, skillCategories],
    );
    const skillIdByName = new Map<string, number>();
    for (const row of skillsRes.rows) {
      skillIdByName.set(row.name, row.id);
    }

    const sid = (name: string): number => {
      const id = skillIdByName.get(name);
      if (!id) throw new Error(`Unknown skill name: ${name}`);
      return id;
    };

    // 2. Bulk insert Skill Resources
    const resSkillIds: number[] = [];
    const resTitles: string[] = [];
    const resUrls: string[] = [];
    for (const skill of SEED_SKILLS) {
      const id = sid(skill.name);
      for (const r of skill.resources) {
        resSkillIds.push(id);
        resTitles.push(r.title);
        resUrls.push(r.url);
      }
    }
    await client.query(
      `INSERT INTO skill_resources (skill_id, title, url)
       SELECT * FROM UNNEST($1::int[], $2::text[], $3::text[])`,
      [resSkillIds, resTitles, resUrls],
    );

    // 3. Bulk insert Skill Prerequisites
    await client.query(
      `INSERT INTO skill_prerequisites (skill_id, requires_skill_id)
       SELECT * FROM UNNEST($1::int[], $2::int[])`,
      [
        SEED_PREREQUISITES.map(([s]) => sid(s)),
        SEED_PREREQUISITES.map(([, req]) => sid(req)),
      ],
    );

    // 4. Bulk insert Career Paths & Career Path Skills
    const cpRes = await client.query<{ id: number; name: string }>(
      `INSERT INTO career_paths (name, description)
       SELECT * FROM UNNEST($1::varchar[], $2::text[])
       RETURNING id, name`,
      [SEED_CAREER_PATHS.map((c) => c.name), SEED_CAREER_PATHS.map((c) => c.description)],
    );
    const cpIdByName = new Map(cpRes.rows.map((r) => [r.name, r.id]));
    const cpIds: number[] = [];
    const cpSkillIds: number[] = [];
    for (const cp of SEED_CAREER_PATHS) {
      const cpId = cpIdByName.get(cp.name)!;
      for (const sName of cp.skills) {
        cpIds.push(cpId);
        cpSkillIds.push(sid(sName));
      }
    }
    await client.query(
      `INSERT INTO career_path_skills (career_path_id, skill_id)
       SELECT * FROM UNNEST($1::int[], $2::int[])`,
      [cpIds, cpSkillIds],
    );

    // 5. Bulk insert Demo Users & User Skills
    const usersRes = await client.query<{ id: number; handle: string }>(
      `INSERT INTO users (handle, email, password_hash, bio, experience_level, onboarding_completed)
       SELECT u.handle, u.email, $1, u.bio, u.experience_level, TRUE
       FROM UNNEST($2::varchar[], $3::text[], $4::text[], $5::varchar[])
         AS u(handle, email, bio, experience_level)
       RETURNING id, handle`,
      [
        passwordHash,
        SEED_USERS.map((u) => u.handle),
        SEED_USERS.map((u) => u.email),
        SEED_USERS.map((u) => u.bio),
        SEED_USERS.map((u) => u.experience_level),
      ],
    );
    const userIdByHandle = new Map(usersRes.rows.map((r) => [r.handle, r.id]));
    const uid = (handle: string): number => {
      const id = userIdByHandle.get(handle);
      if (!id) throw new Error(`Unknown user handle: ${handle}`);
      return id;
    };

    const usUserIds: number[] = [];
    const usSkillIds: number[] = [];
    const usKinds: string[] = [];
    for (const u of SEED_USERS) {
      const id = uid(u.handle);
      for (const s of u.offered) {
        usUserIds.push(id);
        usSkillIds.push(sid(s));
        usKinds.push('offered');
      }
      for (const s of u.wanted) {
        usUserIds.push(id);
        usSkillIds.push(sid(s));
        usKinds.push('wanted');
      }
    }
    await client.query(
      `INSERT INTO user_skills (user_id, skill_id, kind)
       SELECT * FROM UNNEST($1::int[], $2::int[], $3::varchar[])`,
      [usUserIds, usSkillIds, usKinds],
    );

    // 6. Bulk insert Learning Progress
    const progressEntries: Array<[string, string, 'not_started' | 'learning' | 'done']> = [
      ['amina_dev', 'Figma', 'done'],
      ['amina_dev', 'Graphic Design', 'done'],
      ['amina_dev', 'Node.js', 'learning'],
      ['amina_dev', 'Next.js', 'learning'],
      ['amina_dev', 'SQL', 'learning'],
      ['amina_dev', 'Express', 'not_started'],
      ['kwame_backend', 'React', 'learning'],
      ['baraka_jr', 'JavaScript', 'learning'],
    ];
    await client.query(
      `INSERT INTO user_learning_progress (user_id, skill_id, status)
       SELECT * FROM UNNEST($1::int[], $2::int[], $3::varchar[])`,
      [
        progressEntries.map(([h]) => uid(h)),
        progressEntries.map(([, s]) => sid(s)),
        progressEntries.map(([, , st]) => st),
      ],
    );

    // 7. Bulk insert Real-World Challenges & Solutions
    await client.query(
      `INSERT INTO challenges (user_id, skill_id, title, problem, solution)
       SELECT * FROM UNNEST($1::int[], $2::int[], $3::varchar[], $4::text[], $5::text[])`,
      [
        SEED_CHALLENGES.map((c) => uid(c.userHandle)),
        SEED_CHALLENGES.map((c) => sid(c.skillName)),
        SEED_CHALLENGES.map((c) => c.title),
        SEED_CHALLENGES.map((c) => c.problem),
        SEED_CHALLENGES.map((c) => c.solution),
      ],
    );

    // 8. Swap Requests, 1-to-1 Conversations, Messages & Reviews
    const swapsRes = await client.query<{ id: number }>(
      `INSERT INTO swap_requests (sender_id, receiver_id, match_score, intro_message, status) VALUES
       ($1, $2, 88, 'Hey @amina_dev! Would love to trade practical Figma & mobile UX reviews for your React and Tailwind mentorship.', 'accepted'),
       ($2, $3, 84, 'Hi @tunde_data! Excited to learn SQL & PostgreSQL query tuning from you while helping you get productive with JavaScript and React.', 'accepted'),
       ($4, $5, 76, 'Happy to walk you through PostgreSQL schemas in exchange for KPI dashboard storytelling tips!', 'accepted'),
       ($6, $2, 72, 'Hi @amina_dev! I can share Agile product spec workflows if you can help me get unstuck on React props and state.', 'pending'),
       ($2, $7, 68, 'Hey @baraka_jr! Happy to review your first JavaScript and React PRs anytime.', 'pending')
       RETURNING id`,
      [
        uid('zawadi_ux'),
        uid('amina_dev'),
        uid('tunde_data'),
        uid('kwame_backend'),
        uid('lerato_bi'),
        uid('chidi_pm'),
        uid('baraka_jr'),
      ],
    );
    const [swap1Id, swap2Id, swap3Id] = swapsRes.rows.map((r) => r.id);

    // 9. Groups
    const groupsRes = await client.query<{ id: number }>(
      `INSERT INTO groups (name, description, created_by) VALUES
       ('Nairobi & East Africa Web Builders', 'Weekly code reviews, accessibility critiques, and deployment troubleshooting for frontend and full-stack builders across East Africa.', $1),
       ('African Data & BI Study Circle', 'Peer practice on SQL challenges, Python/Pandas cleaning recipes, Power BI storytelling, and open African datasets.', $2)
       RETURNING id`,
      [uid('amina_dev'), uid('tunde_data')],
    );
    const [group1Id, group2Id] = groupsRes.rows.map((r) => r.id);

    const group1Members = ['amina_dev', 'kwame_backend', 'zawadi_ux', 'kofi_fullstack', 'baraka_jr'];
    const group2Members = ['tunde_data', 'lerato_bi', 'chidi_pm', 'fatima_growth', 'amina_dev'];
    const gmGroupIds: number[] = [];
    const gmUserIds: number[] = [];
    for (const h of group1Members) {
      gmGroupIds.push(group1Id);
      gmUserIds.push(uid(h));
    }
    for (const h of group2Members) {
      gmGroupIds.push(group2Id);
      gmUserIds.push(uid(h));
    }
    await client.query(
      `INSERT INTO group_members (group_id, user_id)
       SELECT * FROM UNNEST($1::int[], $2::int[])`,
      [gmGroupIds, gmUserIds],
    );

    // 10. Conversations (3 swap + 2 group)
    const convsRes = await client.query<{ id: number }>(
      `INSERT INTO conversations (swap_request_id, group_id) VALUES
       ($1, NULL),
       ($2, NULL),
       ($3, NULL),
       (NULL, $4),
       (NULL, $5)
       RETURNING id`,
      [swap1Id, swap2Id, swap3Id, group1Id, group2Id],
    );
    const [conv1Id, conv2Id, conv3Id, group1ConvId, group2ConvId] = convsRes.rows.map((r) => r.id);

    // Conversation participants (leave conv1 recent message unread for amina_dev)
    const cpConvIds: number[] = [conv1Id, conv1Id, conv2Id, conv2Id, conv3Id, conv3Id];
    const cpUserIds: number[] = [
      uid('amina_dev'),
      uid('zawadi_ux'),
      uid('amina_dev'),
      uid('tunde_data'),
      uid('kwame_backend'),
      uid('lerato_bi'),
    ];
    const cpOffsets: string[] = ['2 hours', '0 minutes', '0 minutes', '0 minutes', '0 minutes', '0 minutes'];
    for (const h of group1Members) {
      cpConvIds.push(group1ConvId);
      cpUserIds.push(uid(h));
      cpOffsets.push('0 minutes');
    }
    for (const h of group2Members) {
      cpConvIds.push(group2ConvId);
      cpUserIds.push(uid(h));
      cpOffsets.push('0 minutes');
    }
    await client.query(
      `INSERT INTO conversation_participants (conversation_id, user_id, last_read_at)
       SELECT c_id, u_id, NOW() - off::interval
       FROM UNNEST($1::int[], $2::int[], $3::text[]) AS t(c_id, u_id, off)`,
      [cpConvIds, cpUserIds, cpOffsets],
    );

    // Messages & Reviews
    await client.query(
      `INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES
       ($1, $6, 'Karibu @amina_dev! Let us start with Figma Auto Layout—it maps directly to CSS Flexbox.', NOW() - INTERVAL '3 days'),
       ($1, $7, 'That analogy clicked immediately! Here is the React component composition guide we discussed: https://react.dev/learn/passing-props-to-a-component', NOW() - INTERVAL '2 days'),
       ($1, $6, 'Super helpful! I refactored my button variants yesterday and left a new UX spacing checklist for your dashboard.', NOW() - INTERVAL '30 minutes'),
       ($2, $8, 'Excited to pair! Try exercises 1-8 on https://pgexercises.com/ before our next check-in.', NOW() - INTERVAL '4 days'),
       ($2, $7, 'Done! Joins make way more sense now. Shared a starter React fetch pattern for your internal tool.', NOW() - INTERVAL '2 days'),
       ($3, $9, 'Shared my PostgreSQL window functions notebook—looking forward to your KPI layout tips!', NOW() - INTERVAL '2 days'),
       ($3, $11, 'Awesome notes! Sent back a Power BI executive summary wireframe for our Friday swap.', NOW() - INTERVAL '1 day'),
       ($4, $7, 'Welcome everyone! Drop a link to what you are building or learning this week.', NOW() - INTERVAL '2 days'),
       ($4, $9, 'Working on serverless pg Pool sizing for Vercel functions—happy to review anyone''s Express API routes!', NOW() - INTERVAL '1 day'),
       ($4, $10, 'Just finished my first responsive CSS Grid layout thanks to the feedback here!', NOW() - INTERVAL '4 hours'),
       ($5, $8, 'This week''s SQL practice set focuses on CTEs and retention cohorts—feel free to share your queries!', NOW() - INTERVAL '1 day'),
       ($5, $11, 'Sharing a clean chart selection cheat-sheet: https://www.storytellingwithdata.com/chart-guide', NOW() - INTERVAL '6 hours')`,
      [
        conv1Id,
        conv2Id,
        conv3Id,
        group1ConvId,
        group2ConvId,
        uid('zawadi_ux'),
        uid('amina_dev'),
        uid('tunde_data'),
        uid('kwame_backend'),
        uid('baraka_jr'),
        uid('lerato_bi'),
      ],
    );

    await client.query(
      `INSERT INTO reviews (swap_request_id, reviewer_id, reviewee_id, rating, comment) VALUES
       ($1, $4, $5, 5, 'Zawadi broke down Figma Auto Layout and mobile contrast rules with real Nairobi fintech examples. Huge level-up!'),
       ($1, $5, $4, 5, 'Amina explains React state and Tailwind patterns with incredible patience and clarity.'),
       ($2, $4, $6, 5, 'Tunde walked me through real PostgreSQL indexing and EXPLAIN ANALYZE plans step by step.'),
       ($2, $6, $4, 5, 'Built my very first interactive React table thanks to Amina!'),
       ($3, $7, $8, 5, 'Kwame demystified PostgreSQL window functions in two sessions!')`,
      [
        swap1Id,
        swap2Id,
        swap3Id,
        uid('amina_dev'),
        uid('zawadi_ux'),
        uid('tunde_data'),
        uid('lerato_bi'),
        uid('kwame_backend'),
      ],
    );

    // 11. Bulk insert Opportunities & Opportunity Skills
    const oppsRes = await client.query<{ id: number; title: string }>(
      `INSERT INTO opportunities (title, company, description, url, type, location, source, posted_by)
       SELECT * FROM UNNEST(
         $1::varchar[], $2::varchar[], $3::text[], $4::text[],
         $5::varchar[], $6::text[], $7::varchar[], $8::int[]
       )
       RETURNING id, title`,
      [
        SEED_OPPORTUNITIES.map((o) => o.title),
        SEED_OPPORTUNITIES.map((o) => o.company),
        SEED_OPPORTUNITIES.map((o) => o.description),
        SEED_OPPORTUNITIES.map((o) => o.url),
        SEED_OPPORTUNITIES.map((o) => o.type),
        SEED_OPPORTUNITIES.map((o) => o.location),
        SEED_OPPORTUNITIES.map((o) => o.source),
        SEED_OPPORTUNITIES.map((o) => (o.postedByHandle ? uid(o.postedByHandle) : null)),
      ],
    );
    const oppIdByTitle = new Map(oppsRes.rows.map((r) => [r.title, r.id]));
    const osOppIds: number[] = [];
    const osSkillIds: number[] = [];
    for (const opp of SEED_OPPORTUNITIES) {
      const oppId = oppIdByTitle.get(opp.title)!;
      for (const sName of opp.skills) {
        osOppIds.push(oppId);
        osSkillIds.push(sid(sName));
      }
    }
    await client.query(
      `INSERT INTO opportunity_skills (opportunity_id, skill_id)
       SELECT * FROM UNNEST($1::int[], $2::int[])`,
      [osOppIds, osSkillIds],
    );

    // 12. Referrals
    await client.query(
      `INSERT INTO referrals (opportunity_id, recommender_id, recommended_id, reason) VALUES
       ($1, $2, $3, 'Amina built rock-solid accessible React and Tailwind components during our 1-to-1 swap—ready to ship in production.'),
       ($4, $5, $3, 'Strong frontend engineer rapidly mastering PostgreSQL and backend APIs; thoughtful mentor and collaborator.'),
       ($6, $3, $2, 'Zawadi has exceptional command of Figma design systems and mobile usability across East African user contexts.')`,
      [
        oppIdByTitle.get('Junior Frontend Engineer (React & Tailwind)')!,
        uid('zawadi_ux'),
        uid('amina_dev'),
        oppIdByTitle.get('Full-Stack Software Engineer (Node.js & React)')!,
        uid('tunde_data'),
        oppIdByTitle.get('Product Designer (UI/UX & Design Systems)')!,
      ],
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      console.log(
        '[db:seed] Seeded 40 skills, prerequisites, 6 career paths, 10 demo users, swaps, messages, reviews, challenges, 2 groups, 20 opportunities, and 3 referrals.',
      );
      await closePool();
    })
    .catch(async (err) => {
      console.error('[db:seed] Seed failed:', err instanceof Error ? err.message : err);
      await closePool();
      process.exit(1);
    });
}
