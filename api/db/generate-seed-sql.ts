import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import {
  SEED_CAREER_PATHS,
  SEED_CHALLENGES,
  SEED_OPPORTUNITIES,
  SEED_PREREQUISITES,
  SEED_SKILLS,
  SEED_USERS,
} from './seed-data';
import { DEMO_PASSWORD } from './seed';

function esc(val: string | null | undefined): string {
  if (val === null || val === undefined) return 'NULL';
  return `'${val.replace(/'/g, "''")}'`;
}

async function generateSeedSql(): Promise<void> {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const lines: string[] = [];

  lines.push('-- =============================================================================');
  lines.push('-- SkillSwap Africa — Seed Data (api/db/seed.sql)');
  lines.push('-- Runnable in Supabase SQL Editor after 001_init.sql');
  lines.push('-- Demo password for all 10 accounts: Password123! (real bcrypt cost-10 hash)');
  lines.push('-- =============================================================================');
  lines.push('BEGIN;');
  lines.push('');
  lines.push(`TRUNCATE TABLE referrals, opportunity_skills, opportunities, reviews, messages, conversation_participants, conversations, group_members, groups, swap_requests, challenges, user_learning_progress, user_skills, career_path_skills, career_paths, skill_resources, skill_prerequisites, skills, password_reset_tokens, users RESTART IDENTITY CASCADE;`);
  lines.push('');

  const skillIdByName = new Map<string, number>();
  SEED_SKILLS.forEach((s, idx) => {
    const id = idx + 1;
    skillIdByName.set(s.name, id);
    lines.push(`INSERT INTO skills (id, name, category) VALUES (${id}, ${esc(s.name)}, ${esc(s.category)});`);
    for (const r of s.resources) {
      lines.push(`INSERT INTO skill_resources (skill_id, title, url) VALUES (${id}, ${esc(r.title)}, ${esc(r.url)});`);
    }
  });
  lines.push(`SELECT setval('skills_id_seq', (SELECT MAX(id) FROM skills));`);
  lines.push('');

  for (const [skillName, reqName] of SEED_PREREQUISITES) {
    lines.push(
      `INSERT INTO skill_prerequisites (skill_id, requires_skill_id) VALUES (${skillIdByName.get(skillName)}, ${skillIdByName.get(reqName)});`,
    );
  }
  lines.push('');

  SEED_CAREER_PATHS.forEach((cp, idx) => {
    const cpId = idx + 1;
    lines.push(`INSERT INTO career_paths (id, name, description) VALUES (${cpId}, ${esc(cp.name)}, ${esc(cp.description)});`);
    for (const sName of cp.skills) {
      lines.push(`INSERT INTO career_path_skills (career_path_id, skill_id) VALUES (${cpId}, ${skillIdByName.get(sName)});`);
    }
  });
  lines.push(`SELECT setval('career_paths_id_seq', (SELECT MAX(id) FROM career_paths));`);
  lines.push('');

  const userIdByHandle = new Map<string, number>();
  SEED_USERS.forEach((u, idx) => {
    const uid = idx + 1;
    userIdByHandle.set(u.handle, uid);
    lines.push(
      `INSERT INTO users (id, handle, email, password_hash, bio, experience_level, onboarding_completed) VALUES (${uid}, ${esc(u.handle)}, ${esc(u.email)}, ${esc(hash)}, ${esc(u.bio)}, ${esc(u.experience_level)}, TRUE);`,
    );
    for (const s of u.offered) {
      lines.push(`INSERT INTO user_skills (user_id, skill_id, kind) VALUES (${uid}, ${skillIdByName.get(s)}, 'offered');`);
    }
    for (const s of u.wanted) {
      lines.push(`INSERT INTO user_skills (user_id, skill_id, kind) VALUES (${uid}, ${skillIdByName.get(s)}, 'wanted');`);
    }
  });
  lines.push(`SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));`);
  lines.push('');

  for (const ch of SEED_CHALLENGES) {
    lines.push(
      `INSERT INTO challenges (user_id, skill_id, title, problem, solution) VALUES (${userIdByHandle.get(ch.userHandle)}, ${skillIdByName.get(ch.skillName)}, ${esc(ch.title)}, ${esc(ch.problem)}, ${esc(ch.solution)});`,
    );
  }
  lines.push('');

  SEED_OPPORTUNITIES.forEach((opp, idx) => {
    const oppId = idx + 1;
    const postedBy = opp.postedByHandle ? String(userIdByHandle.get(opp.postedByHandle)) : 'NULL';
    lines.push(
      `INSERT INTO opportunities (id, title, company, description, url, type, location, source, posted_by) VALUES (${oppId}, ${esc(opp.title)}, ${esc(opp.company)}, ${esc(opp.description)}, ${esc(opp.url)}, ${esc(opp.type)}, ${esc(opp.location)}, ${esc(opp.source)}, ${postedBy});`,
    );
    for (const s of opp.skills) {
      lines.push(`INSERT INTO opportunity_skills (opportunity_id, skill_id) VALUES (${oppId}, ${skillIdByName.get(s)});`);
    }
  });
  lines.push(`SELECT setval('opportunities_id_seq', (SELECT MAX(id) FROM opportunities));`);
  lines.push('');
  lines.push('COMMIT;');

  fs.writeFileSync(path.resolve(__dirname, 'seed.sql'), lines.join('\n') + '\n', 'utf-8');
  console.log('Generated api/db/seed.sql');
}

generateSeedSql().catch((e) => {
  console.error(e);
  process.exit(1);
});
