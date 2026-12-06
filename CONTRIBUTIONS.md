# Author Contributions — SkillSwap Africa

## Sole Author
**Michelle Wanjiru Njoroge** (`@Glitchelle2005`)  
*Role: Full-Stack Software Engineer, Product Designer, QA Engineer & DevOps (Solo Capstone)*

---

## Summary of Personal Contributions

As the sole developer of **SkillSwap Africa**, I designed, implemented, tested, deployed, and documented the entire system end-to-end across every layer of the stack:

### 1. Database Architecture & Data Engineering (`api/db/`)
- Designed and authored [`001_init.sql`](api/db/migrations/001_init.sql) defining all **20 relational PostgreSQL tables**, composite primary keys, foreign-key cascade behaviors, domain `CHECK` constraints, case-insensitive unique indexes (`LOWER(handle)`, `LOWER(email)`), and performance indexes on every foreign key plus `user_skills(skill_id, kind)`.
- Enforced **Row Level Security (`ENABLE ROW LEVEL SECURITY`)** with zero public policies across all 20 tables so Supabase PostgREST exposes no data publicly.
- Built idempotent migration, reset, and batched `UNNEST` seed pipelines ([`migrate.ts`](api/db/migrate.ts), [`seed.ts`](api/db/seed.ts), [`seed.sql`](api/db/seed.sql), [`reset.ts`](api/db/reset.ts)) populating 40 skills across 4 domains, 28 prerequisite edges, 83 free learning resources, 6 career paths, 10 `bcrypt`-hashed demo users, swaps, conversations, messages, reviews, 8 realistic African engineering/design/data challenges, 2 study groups, 20 Africa/remote opportunities, and peer referrals.

### 2. Backend API & Security Engineering (`api/src/`)
- Architected a clean layered Node.js + TypeScript + Express REST API (`/api/v1`) separating `routes -> controllers -> services -> repositories` with consistent `{ error: { code, message } }` responses.
- Implemented custom JWT authentication, `bcryptjs` password hashing, and single-use SHA-256 hashed 1-hour password reset tokens, protected by `helmet`, strict `CLIENT_URL` CORS normalization, `express-rate-limit` on auth endpoints, Zod validation on every input, and 100% parameterized SQL (`pg`).
- Built all domain modules: Auth, Skills, Profiles & Onboarding, Challenges & Solutions, Career & Learning Paths, Matching, Swap Requests (with atomic transactional conversation unlocking), In-System Messaging (1-to-1 & multi-member group threads with `last_read_at` unread counts), Swap Reviews, Opportunities (with pluggable Remotive public API adapter & `CRON_SECRET` endpoint), Peer Referrals, Study Groups, and the 8-section Dashboard aggregator.

### 3. Intelligent Recommendation Engine (Pure Tested Functions)
- **Complementary-Skill Match Engine ([`matching.service.ts`](api/src/matching/matching.service.ts)):** Pure `0–100` scoring function prioritizing mutual two-way exchanges over one-sided matches, ignoring shared-only skills, excluding zero-overlap and self-matches, and generating human-readable explanations.
- **Prerequisite-Aware Topological Learning Path Builder ([`learning-path.engine.ts`](api/src/learning/learning-path.engine.ts)) & Career Path Scorer ([`career-path.engine.ts`](api/src/learning/career-path.engine.ts)):** Cycle-safe 3-color DFS topological sort ordering missing prerequisites first, skipping owned skills, and de-duplicating shared dependencies.
- **Job Fit Calculator & Explanation Generator ([`job-fit.engine.ts`](api/src/opportunities/job-fit.engine.ts)):** Pure fit-percentage calculator handling zero-skill edge cases and cross-referencing missing skills against the learner's active learning path.

### 4. Frontend Engineering & UI/UX Design (`client/src/`)
- Designed a cohesive UN SDG 8 visual identity in Tailwind CSS (warm amber/orange primary, deep teal/green secondary, slate neutrals, Inter typography, `rounded-xl` cards, soft shadows, keyboard focus rings, and skip-to-content landmarks).
- Built all **18 responsive, mobile-first pages** (`Landing`, `Login`, `Register`, `ForgotPassword`, `ResetPassword`, `Onboarding`, `Dashboard`, `LearningPath`, `Matches`, `SwapRequests`, `Inbox`, `PublicProfile`, `EditProfile`, `Opportunities`, `PostOpportunity`, `Groups`, `GroupDetail`, `NotFound`) and reusable UI components (`Navbar` with live badges, `Avatar`, `SkillChip`, `SkillMultiSelect` with inline skill creation, `Stepper`, `MatchScoreBadge`, `OpportunityCard` with SVG fit ring, `ReviewModal`, `LinkifiedText`, `ConfirmDialog`, `EmptyState`, `Skeleton`, `ErrorBoundary`).

### 5. Automated Unit & Isolated-Schema E2E Testing (`api/src/**/*.spec.ts`, `api/test/*.e2e-spec.ts`)
- Authored **13 unit test suites** covering match scoring, swap rules, job fit, topological learning paths (including cycles), career scoring, messaging/review/referral permissions, auth & password reset hashing, group rules, challenge ownership, and graceful Remotive fallback.
- Authored **2 Supertest E2E suites** (including [`workflow.e2e-spec.ts`](api/test/workflow.e2e-spec.ts) running against an isolated `skillswap_e2e_test` PostgreSQL schema cleaned per run) verifying the complete user journey and `400`, `401`, `403`, and `409` security rules—achieving **`58/58` passing tests and `80.45%` line coverage** (`npm run test:cov`).

### 6. Cloud Deployment & Technical Documentation
- Deployed and verified `api/` (Vercel Serverless + Vercel Cron) and `client/` (Vercel Vite SPA) connected to live Supabase PostgreSQL, diagnosing and resolving CORS origin pairing and dual-stack IPv4 pooler DNS resolution.
- Authored [`README.md`](README.md) (with Mermaid architecture & 20-table ERD diagrams), [`DEPLOYMENT.md`](DEPLOYMENT.md), and [`CONTRIBUTIONS.md`](CONTRIBUTIONS.md), maintaining clean feature-branch pull requests and conventional commits throughout the repository history.
