# SkillSwap Africa

> **"Learning is more valuable when it comes from people, not just content."**

[![UN SDG 8](https://img.shields.io/badge/UN%20SDG%208-Decent%20Work%20%26%20Economic%20Growth-d97706?style=flat-square)](#un-sdg-8-alignment--impact-chain)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square)](https://www.typescriptlang.org/)
[![React + Vite](https://img.shields.io/badge/Client-React%2018%20%2B%20Tailwind-0f766e?style=flat-square)](https://skill-swap-africa.vercel.app)
[![Express + PostgreSQL](https://img.shields.io/badge/API-Express%20%2B%20Supabase%20Postgres-336791?style=flat-square)](https://skill-swap-africa-api.vercel.app/api/v1/health)
[![Tests](https://img.shields.io/badge/Tests-58%20Passing%20(80.5%25%20Cov)-16a34a?style=flat-square)](#running-tests--coverage)

---

## Live Deployed URLs

| Service | Live Production URL |
| :--- | :--- |
| **Web Application (`client/`)** | **https://skill-swap-africa.vercel.app** |
| **REST API (`api/`)** | **https://skill-swap-africa-api.vercel.app** |
| **API + Database Health Check** | **https://skill-swap-africa-api.vercel.app/api/v1/health** |

---

## Overview

**SkillSwap Africa** is a full-stack peer-to-peer skill exchange, prerequisite-aware career roadmap, mentorship, and opportunity-matching web platform built for learners, career-switchers, and builders across Africa and remote ecosystems.

Users list the skills they **offer** and the skills they **want to learn**. SkillSwap Africa suggests aligned career tracks, generates a cycle-safe prerequisite-ordered learning path with free resources, and lets learners choose between **(A) following the path independently** or **(B) matching 1-to-1 with a real peer**. All connections take place safely inside the platform through `@handles` and in-system messaging—never exposing personal phone numbers, WhatsApp links, LinkedIn URLs, or email addresses. As learners grow, the platform scores real career opportunities against their skills with transparent *"Why this fits you"* explanations and enables accepted swap partners to refer one another directly.

---

## The Problem

1. **Tutorial Hell Without Context:** Free online courses teach isolated syntax, not how African engineers, designers, and analysts solve real production hurdles (such as low-bandwidth mobile UX, serverless database pooling, or messy mobile-money CSV exports).
2. **Broken Learning Sequences:** Beginners frequently jump straight into advanced frameworks (like `Next.js` or `Express`) without knowing which foundational prerequisites (`HTML`, `CSS`, `JavaScript`, `Node.js`) they need first.
3. **Disconnected Path to Decent Work:** Even after acquiring skills, early-career talent struggles to identify which jobs, internships, scholarships, or gigs match their exact skill profile—or get warm peer referrals without paid bootcamps.

---

## UN SDG 8 Alignment & Impact Chain

SkillSwap Africa directly advances **United Nations Sustainable Development Goal 8 (Decent Work and Economic Growth)** — specifically Target 8.6 (*substantially reduce the proportion of youth not in employment, education, or training*) and Target 8.5 (*full and productive employment and decent work for all*):

```text
Skill Development ──► Mentorship ──► Networking ──► Career Opportunities ──► Employment & Income Growth
```

1. **Skill Development:** Topological learning paths sequence missing prerequisites with curated zero-cost learning resources.
2. **Mentorship:** Complementary 1-to-1 skill swaps and public *"Challenges & Solutions"* entries transfer hard-won practical experience.
3. **Networking:** Safe, inclusive `@handle` messaging and peer study groups build professional community across cities and countries.
4. **Career Opportunities:** Curated African/remote jobs, internships, gigs, scholarships, and hackathons—augmented by a live Remotive API adapter—are ranked by transparent skill fit.
5. **Employment & Income Growth:** Accepted learning partners vouch for each other through verified in-platform opportunity referrals.

---

## Full Features List

- **Custom Authentication & Security:** Register (`@handle`, email, password), Login (via email or `@handle`), Logout, `GET /me`, and single-use SHA-256 hashed 1-hour **Forgot / Reset Password** flows.
- **3-Step Guided Onboarding:** Progressive stepper capturing bio, experience level (`beginner` / `intermediate` / `advanced`), offered skills, and wanted skills.
- **Public `@handle` Profiles (`/u/:handle`):** Avatar with deterministic initials fallback, bio, experience badge, offered & wanted skill chips, average star rating, peer reviews, and **Challenges & Solutions**.
- **Searchable Skill Multi-Select + Community Skill Creation:** Filter 40+ seeded skills across Web Development, Design, Data, and Business/Office—or add a new skill inline if not found.
- **Real Challenges & Solutions CRUD:** Add, edit, and delete real-world hurdles faced and how they were solved so peers learn from authentic experience.
- **Career Path Recommendations:** Scores career paths against offered + wanted skills and surfaces the top 1–3 tracks with tailored explanations.
- **Prerequisite-Aware Topological Learning Path:** Expands missing prerequisites first, skips owned skills, de-duplicates shared dependencies, handles cyclic graphs safely, tracks *Not started / Learning / Done* progress, and offers one-click promotion to **Skills Offered** upon completion.
- **Dual Learning Mode Fork:** Clear choice after viewing the roadmap between **Option A ("Follow the path on my own")** and **Option B ("Match me with a real person")**.
- **1-to-1 Complementary Peer Matching:** Ranks peers from `0–100` where mutual two-way exchanges strictly outscore one-sided matches, with skill/level filters and *"Why this match"* explanations.
- **Swap Request Workflow:** Send requests with optional intro messages, store match score at request time, and enforce pure state rules (`pending` -> `accepted` / `rejected` / `cancelled`) with automatic 1-to-1 conversation creation upon acceptance.
- **In-System Messaging Inbox (`/inbox`):** Supports both 1-to-1 accepted swap threads and multi-member group threads, 5-second polling, `last_read_at` unread badges, and XSS-safe clickable resource URLs (`rel="noopener noreferrer"`).
- **Post-Swap Reviews & Ratings:** 1–5 star ratings and written feedback between accepted swap participants, aggregated on public profiles.
- **Opportunities & Pluggable Remotive Importer:** Seeded Kenya/Africa & remote roles + pluggable Remotive public API importer (`npm run import:jobs` and `CRON_SECRET` Vercel Cron endpoint) + community-posted listings with SVG fit rings.
- **Peer Referrals:** Recommend accepted swap connections for specific opportunities with a written endorsement shown on both the listing and the recipient's dashboard.
- **Peer Study Groups:** Create groups, browse, join/leave, creator member removal, and members-only group discussions reusing the core messaging engine.
- **8-Section Personalized Dashboard:** Profile completeness meter, Active Swaps, Pending Requests (Received & Sent), Learning Path Progress, Top 3 Peer Matches, Top 3 Recommended Opportunities, Referrals Received, My Groups, and Recent Messages—all with actionable empty states.

---

## Advanced Feature: Intelligent Recommendation Engine

At the heart of SkillSwap Africa is an **intelligent recommendation engine** implemented as **three pure, zero-DB-dependency, unit-tested TypeScript functions**:

### 1. Complementary-Skill Match Score (`api/src/matching/matching.service.ts`)
Computes a `0–100` score between current user $A$ and candidate $B$:
- **Forward (`theyCanTeachYou`):** $\text{wanted}(A) \cap \text{offered}(B)$
- **Reverse (`youCanTeachThem`):** $\text{wanted}(B) \cap \text{offered}(A)$
- **Properties:** Self-matches and zero-complementary pairs return `0` and are excluded. Shared-only offered or shared-only wanted skills add `0`. Two-way **mutual exchanges** (`58–100`, scaled by coverage of $A$'s wanted skills + exchange depth) strictly outscore one-way mentorship (`15–54`).
- **Example:** `@amina_dev` offers `React, Tailwind CSS` and wants `Node.js, Express, PostgreSQL`. `@kwame_backend` offers `Node.js, Express, PostgreSQL` and wants `React, Tailwind CSS` → **`86%` Mutual Match**: *"Mutual skill swap: @kwame_backend can teach you Node.js, Express and PostgreSQL, while you can teach them React and Tailwind CSS."*

### 2. Prerequisite-Aware Learning Path Ordering (`api/src/learning/learning-path.engine.ts`)
Uses 3-color post-order Depth-First Search (`UNVISITED`, `VISITING`, `VISITED`) over the `skill_prerequisites` directed graph:
- **Properties:** Recursively pulls in missing prerequisites before target skills, skips skills already in `offeredSkillIds`, de-duplicates shared prerequisites across multiple targets, and breaks back-edges cleanly so cyclic graphs never cause infinite loops.
- **Example:** A learner who offers `HTML, CSS` and wants `Next.js` and `Express` receives the de-duplicated topological sequence:
  `1. JavaScript (Required before React and Node.js)` → `2. React (Required before Next.js)` → `3. Next.js` → `4. Node.js (Required before Express)` → `5. Express`.

### 3. Job Fit Percentage & Generated Explanations (`api/src/opportunities/job-fit.engine.ts`)
Computes $\text{fitPercent} = \text{round}\left(\frac{|\text{required} \cap \text{offered}|}{|\text{required}|} \times 100\right)$ (safely returning `100%` when an opportunity lists zero required skills) and cross-references missing skills against the user's active learning path:
- **Example:** Role requires `[React, JavaScript, CSS]`; user offers `[JavaScript, CSS]` and has `React` in their learning path → **`67%` Fit**:
  *"This Frontend Developer role requires React, JavaScript and CSS. You already have 2 of 3, and React is on your learning path."*

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["Client (Vercel SPA — React + Vite + Tailwind)"]
    UI["Pages & Accessible Components"]
    RQ["TanStack Query + AuthContext"]
    AX["Axios API Client (Bearer JWT)"]
    UI --> RQ --> AX
  end

  subgraph API["API (Vercel Serverless — Node.js + Express + TypeScript)"]
    MW["Helmet + CORS + Rate Limit + JWT + Zod"]
    CTRL["Controllers (/api/v1/*)"]
    SVC["Services & Pure Recommendation Engine"]
    REPO["Parameterized pg Repositories"]
    MW --> CTRL --> SVC --> REPO
  end

  subgraph DB["Supabase PostgreSQL (RLS Enabled)"]
    PG[("20 Tables + FK Indexes\nPool max: 5, SSL + IPv4")]
  end

  EXT["Remotive Public Jobs API"]

  AX -- "HTTPS JSON" --> MW
  REPO -- "DATABASE_URL (:6543)" --> PG
  EXT -. "Pluggable Adapter / Cron" .-> SVC
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 18, TypeScript, Vite 6, Tailwind CSS (custom SDG 8 design tokens), React Router v6, TanStack Query v5, Axios, `lucide-react` |
| **Backend (`api/`)** | Node.js, TypeScript, Express 4 (`routes -> controllers -> services -> repositories`), `pg` (`node-postgres`), Zod |
| **Database** | Supabase PostgreSQL (used strictly as PostgreSQL via `DATABASE_URL` pooler; Row Level Security enabled on all 20 tables) |
| **Auth & Security** | Custom JWT (`jsonwebtoken`), `bcryptjs` (10 rounds), SHA-256 reset token hashing, `helmet`, strict CORS, `express-rate-limit` |
| **Testing** | Jest 29, `ts-jest`, Supertest (`test:unit`, `test:e2e` with isolated PostgreSQL schema, `test:cov`) |
| **Deployment** | Vercel (two standalone projects: `client/` SPA + `api/` Serverless Express & Vercel Cron) |

---

## Folder Structure

```text
SkillSwap-Africa/
├── api/                              # Express + TypeScript backend (Vercel Root: api)
│   ├── index.ts                      # Serverless Express entry point
│   ├── vercel.json                   # Serverless routing + daily Vercel Cron
│   ├── .env.example                  # Backend environment variable template
│   ├── db/
│   │   ├── migrations/001_init.sql   # 20 tables, constraints, indexes, RLS lockdown
│   │   ├── migrate.ts                # npm run db:migrate
│   │   ├── seed-data.ts              # 40 skills, prereqs, 6 paths, 10 users, 20 Africa opps
│   │   ├── seed.ts                   # npm run db:seed (batched UNNEST + bcrypt hashes)
│   │   ├── seed.sql                  # SQL-editor-compatible seed file
│   │   └── reset.ts                  # npm run db:reset
│   ├── src/
│   │   ├── app.ts                    # Express app + middleware + /api/v1 router
│   │   ├── config/                   # Zod env config + pg Pool (max: 5, SSL, schema isolation)
│   │   ├── middleware/               # JWT auth, Zod validator, auth rate-limiter, error handler
│   │   ├── auth/                     # Register, login, logout, me, forgot/reset password (*.spec.ts)
│   │   ├── skills/                   # List, search, category filter, community skill creation
│   │   ├── users/                    # Onboarding, profile updates, public /u/:handle
│   │   ├── challenges/               # Real-world challenges & solutions CRUD (*.spec.ts)
│   │   ├── learning/                 # Pure career-path & topological learning-path engines (*.spec.ts)
│   │   ├── matching/                 # Pure complementary-skill match engine (*.spec.ts)
│   │   ├── swaps/                    # Pure swap-rules (*.spec.ts) + transactional conversation unlock
│   │   ├── messaging/                # Pure messaging-rules (*.spec.ts) + 1-to-1 & group threads
│   │   ├── reviews/                  # Pure review-rules (*.spec.ts) + 1-5 star ratings
│   │   ├── opportunities/            # Pure job-fit engine (*.spec.ts) + Remotive adapter + Cron
│   │   ├── referrals/                # Pure referral-rules (*.spec.ts) + peer endorsements
│   │   ├── groups/                   # Study groups CRUD, membership & group chats (*.spec.ts)
│   │   ├── dashboard/                # 8-section dashboard aggregator
│   │   └── health/                   # GET /health & /api/v1/health DB connectivity check (*.spec.ts)
│   └── test/
│       ├── scaffold.e2e-spec.ts      # Live health, 20-table RLS & seeded smoke E2E checks
│       └── workflow.e2e-spec.ts      # Full isolated-schema user lifecycle + 400/401/403/409 E2E suite
├── client/                           # React + Vite + Tailwind SPA (Vercel Root: client)
│   ├── vercel.json                   # SPA fallback rewrite to /index.html
│   ├── .env.example                  # Frontend environment variable template
│   ├── tailwind.config.js            # Warm amber primary, deep teal secondary, Inter font tokens
│   └── src/
│       ├── api/                      # Axios client + typed service wrappers
│       ├── components/               # Navbar, Avatar, SkillChip, SkillMultiSelect, Stepper,
│       │                             # OpportunityCard, MatchScoreBadge, ReviewModal, LinkifiedText, etc.
│       ├── context/                  # AuthContext & ToastContext
│       └── pages/                    # All 18 responsive, accessible application pages
├── README.md
├── DEPLOYMENT.md
├── CONTRIBUTIONS.md
└── .gitignore
```

---

## Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
  users ||--o{ password_reset_tokens : "requests"
  users ||--o{ user_skills : "offers/wants"
  users ||--o{ user_learning_progress : "tracks"
  users ||--o{ challenges : "authors"
  users ||--o{ swap_requests : "sends/receives"
  users ||--o{ groups : "creates"
  users ||--o{ group_members : "joins"
  users ||--o{ conversation_participants : "participates"
  users ||--o{ messages : "sends"
  users ||--o{ reviews : "writes/receives"
  users ||--o{ opportunities : "posts"
  users ||--o{ referrals : "recommends"

  skills ||--o{ skill_prerequisites : "requires"
  skills ||--o{ skill_resources : "has"
  skills ||--o{ user_skills : "linked"
  skills ||--o{ user_learning_progress : "tracked"
  skills ||--o{ challenges : "tagged"
  skills ||--o{ career_path_skills : "belongs_to"
  skills ||--o{ opportunity_skills : "required_by"

  career_paths ||--o{ career_path_skills : "contains"
  swap_requests ||--o| conversations : "unlocks_1to1"
  swap_requests ||--o{ reviews : "reviewed_in"
  groups ||--o{ group_members : "has"
  groups ||--o| conversations : "owns_thread"
  conversations ||--o{ conversation_participants : "includes"
  conversations ||--o{ messages : "stores"
  opportunities ||--o{ opportunity_skills : "requires"
  opportunities ||--o{ referrals : "endorsed_for"
```

---

## Local Setup & Supabase Configuration

### Prerequisites
- **Node.js** v20+ and **npm**
- A **Supabase** PostgreSQL project (used strictly as Postgres; Supabase Auth is not used)

### 1. Clone the Repository
```bash
git clone https://github.com/Glitchelle2005/SkillSwap-Africa.git
cd SkillSwap-Africa
```

### 2. Get Your Supabase Pooler Connection String
1. Create a project at [supabase.com](https://supabase.com) and click **Connect** at the top of your dashboard.
2. Copy the **Shared Pooler** connection string (`port: 6543`, IPv4-compatible) and replace `[YOUR-DATABASE-PASSWORD]` with your database password.

### 3. Configure Environment Variables
Copy the example files in both folders:
```bash
cp api/.env.example api/.env
cp client/.env.example client/.env
```

| Folder | Variable | Description | Example |
| :--- | :--- | :--- | :--- |
| `api/` | `DATABASE_URL` | Supabase PostgreSQL pooler URL (`:6543`) | `postgresql://postgres.[ref]:[pw]@aws-1-eu-north-1.pooler.supabase.com:6543/postgres` |
| `api/` | `TEST_DATABASE_URL` | Test Postgres URL (E2E suite isolates via dedicated `skillswap_e2e_test` schema) | Same pooler URL or dedicated test DB |
| `api/` | `JWT_SECRET` | Secret key used to sign/verify JWTs | 32+ character random string |
| `api/` | `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `api/` | `CLIENT_URL` | Allowed CORS frontend origin(s) | `http://localhost:5173` |
| `api/` | `CRON_SECRET` | Secret authenticating `/api/v1/opportunities/import` | Random secret string |
| `api/` | `PORT` | Local Express HTTP port | `4000` |
| `client/` | `VITE_API_URL` | Base URL for `/api/v1` endpoints | `http://localhost:4000/api/v1` |

### 4. Install Dependencies, Migrate & Seed
```bash
# Backend setup, migration & seed
cd api
npm install
npm run db:migrate
npm run db:seed
# Optional: pull live remote tech roles from Remotive API
npm run import:jobs
npm run dev
```

In a second terminal:
```bash
# Frontend dev server
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. *(Note: `api/db/migrations/001_init.sql` and `api/db/seed.sql` can also be pasted directly into the Supabase SQL Editor; `npm run db:reset` drops, re-migrates, and re-seeds cleanly in ~15 seconds.)*

---

## Demo Accounts

All **10 seeded demo accounts** share the password **`Password123!`** (hashed with real `bcrypt` cost factor 10). The login screen also includes 1-click autofill buttons for `@amina_dev` and `@kwame_backend`:

| Handle | Email | Level | Offered Highlights | Wanted Highlights |
| :--- | :--- | :--- | :--- | :--- |
| **`@amina_dev`** *(Primary Demo)* | `amina@demo.skillswap.africa` | Intermediate | HTML, CSS, JS, React, Tailwind, Git | Node.js, Express, PostgreSQL, UI/UX, Next.js |
| **`@kwame_backend`** *(Top Match)* | `kwame@demo.skillswap.africa` | Advanced | Node.js, Express, PostgreSQL, SQL, REST APIs, Docker | React, Tailwind CSS, UI/UX Design |
| **`@zawadi_ux`** | `zawadi@demo.skillswap.africa` | Advanced | Figma, UI/UX, Wireframing, Prototyping, Design Systems | HTML, CSS, React, Tailwind CSS |
| **`@tunde_data`** | `tunde@demo.skillswap.africa` | Intermediate | Python, SQL, PostgreSQL, Data Analysis, Power BI, Pandas | JavaScript, React, Git & GitHub |
| **`@nia_design`** | `nia@demo.skillswap.africa` | Intermediate | UI/UX Design, Figma, User Research, Brand Identity | HTML, CSS, JavaScript |
| **`@kofi_fullstack`** | `kofi@demo.skillswap.africa` | Advanced | Next.js, Node.js, Express, TypeScript, GraphQL | Tailwind CSS, Figma, Testing & QA |
| **`@chidi_pm`** | `chidi@demo.skillswap.africa` | Intermediate | Product Mgmt, Agile & Scrum, Project Mgmt | SQL, Data Analysis, React |
| **`@fatima_growth`** | `fatima@demo.skillswap.africa` | Intermediate | Digital Marketing, SEO, Social Media Mgmt | HTML, CSS, Graphic Design, Data Analysis |
| **`@lerato_bi`** | `lerato@demo.skillswap.africa` | Advanced | Excel, Financial Modeling, Tableau, Power BI | Python, SQL, PostgreSQL |
| **`@baraka_jr`** | `baraka@demo.skillswap.africa` | Beginner | HTML, CSS, Technical Writing | JavaScript, React, Git & GitHub, Node.js |

---

## Running Tests & Coverage

```bash
cd api
npm run test:unit   # Fast pure unit tests (api/src/**/*.spec.ts)
npm run test:e2e    # Supertest E2E suites (api/test/*.e2e-spec.ts, isolated schema)
npm test            # Full unit + E2E test run
npm run test:cov    # Full suite + Istanbul coverage report
```

- **Current Verified Results:** `15/15` test suites, `58/58` tests passing, **`80.45%` overall line coverage** (`100%` line coverage on `swap-rules.ts`, `referral-rules.ts`, and `job-fit.engine.ts`; `90%+` across `auth`, `reviews`, `dashboard`, and `skills`).
- `api/test/workflow.e2e-spec.ts` provisions a temporary `skillswap_e2e_test` schema via transaction-scoped `SET LOCAL search_path`, exercises the full lifecycle plus `400`, `401`, `403`, and `409` negatives, and drops the schema in `afterAll` so production/demo data in `public` is never touched.

---

## API Overview (`/api/v1`)

All endpoints return JSON and use the consistent error envelope `{ "error": { "code": "...", "message": "..." } }`.

| Method & Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /health` & `GET /api/v1/health` | Public | API + PostgreSQL `SELECT 1` connectivity check |
| `POST /api/v1/auth/register` | Public (Rate-limited) | Register new `@handle`, email & bcrypt password |
| `POST /api/v1/auth/login` | Public (Rate-limited) | Authenticate by email or `@handle` & issue JWT |
| `POST /api/v1/auth/logout` | Public | Stateless session sign-out |
| `GET /api/v1/auth/me` | Bearer JWT | Current authenticated user profile & skills |
| `POST /api/v1/auth/forgot-password` | Public (Rate-limited) | Generate SHA-256 hashed 1h single-use reset token |
| `POST /api/v1/auth/reset-password` | Public (Rate-limited) | Consume reset token & update bcrypt password |
| `GET /api/v1/skills` / `POST /api/v1/skills` | Public / JWT | Search/filter skills with resources; add community skill |
| `PUT /api/v1/users/me/onboarding` | Bearer JWT | Complete 3-step onboarding & save skills |
| `PATCH /api/v1/users/me` & `PUT /api/v1/users/me/skills` | Bearer JWT | Edit bio, level, avatar URL, and offered/wanted skills |
| `GET /api/v1/users/:handle` | Public | Public profile, ratings, reviews & challenges (no email) |
| `POST`, `PATCH /:id`, `DELETE /api/v1/challenges/:id` | Bearer JWT | Owner-only CRUD on real challenges & solutions |
| `GET /api/v1/learning-path` & `GET /api/v1/career-paths` | Bearer JWT | Top 1–3 career paths & topological prerequisite path |
| `PUT /api/v1/learning-path/progress/:skillId` | Bearer JWT | Update step status (`not_started` / `learning` / `done`) |
| `POST /api/v1/learning-path/promote/:skillId` | Bearer JWT | Promote completed skill into `offered` skills |
| `GET /api/v1/matches` | Bearer JWT | Ranked complementary skill matches (`skill_id`, `level` filters) |
| `GET`, `POST /api/v1/swaps` | Bearer JWT | List received/sent swaps; send swap request |
| `POST /api/v1/swaps/:id/accept\|reject\|cancel` | Bearer JWT | Transition swap status; `accept` creates 1-to-1 conversation |
| `GET /api/v1/conversations` & `/unread-count` | Bearer JWT | Inbox threads (1-to-1 + group) & unread message counts |
| `GET`, `POST /api/v1/conversations/:id/messages` | Bearer JWT | Participant-only thread history (marks read) & message send |
| `POST /api/v1/reviews` | Bearer JWT | Submit 1–5 star review on an accepted swap |
| `GET`, `POST /api/v1/opportunities` | Bearer JWT | List opportunities with Fit % & explanations; post listing |
| `GET`, `POST /api/v1/opportunities/import` | `CRON_SECRET` | Trigger Remotive public API job import |
| `GET /connections`, `/received`, `POST /api/v1/referrals` | Bearer JWT | Refer accepted swap connections to opportunities |
| `GET`, `POST /api/v1/groups`, `/:id/join`, `/:id/leave` | Bearer JWT | Browse/create study groups, join/leave, creator member removal |
| `GET /api/v1/dashboard` | Bearer JWT | Aggregated 8-section dashboard summary |

---

## Security Architecture Notes

1. **Row Level Security (RLS) Lockdown:** `001_init.sql` executes `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on **all 20 tables** with **zero public policies**. This guarantees Supabase's auto-generated PostgREST API exposes nothing to `anon` or `authenticated` keys, while our Express API connects over `DATABASE_URL` with a privileged database role and enforces strict route/service-layer authorization.
2. **Credential & Privacy Hygiene:** Passwords use `bcryptjs` (10 rounds); reset tokens store only `SHA-256` digests with 1-hour expiry and atomic `FOR UPDATE` single-use consumption. `password_hash` is never selected into profile DTOs, and other users' email addresses are never returned by any endpoint.
3. **Transport & Input Hardening:** `helmet` HTTP headers, strict `CLIENT_URL` CORS allowlist, `express-rate-limit` on `/api/v1/auth/*`, Zod schema validation on every request body/query/param, and 100% parameterized SQL queries (`$1, $2, ...`).

---

## Screenshots

Save captured screenshots under `docs/screenshots/` using the exact paths below:

1. **Landing Page & SDG 8 Impact Chain** — `![Landing Page](docs/screenshots/01-landing-sdg8.png)`
2. **3-Step Onboarding Stepper** — `![Onboarding Stepper](docs/screenshots/02-onboarding-stepper.png)`
3. **8-Section Personalized Dashboard (`@amina_dev`)** — `![Dashboard](docs/screenshots/03-dashboard.png)`
4. **Career Tracks & Prerequisite-Ordered Learning Path** — `![Learning Path](docs/screenshots/04-learning-path.png)`
5. **1-to-1 Complementary Peer Matches (`@kwame_backend` Mutual Match)** — `![Peer Matches](docs/screenshots/05-peer-matches.png)`
6. **In-System `@handle` Messaging Inbox & Swap Review Modal** — `![Messaging Inbox](docs/screenshots/06-inbox-thread.png)`
7. **Opportunities Feed with SVG Fit Ring & `"Recommended by @zawadi_ux"` Banner** — `![Opportunities](docs/screenshots/07-opportunities-fit.png)`
8. **Public Profile with Real Challenges & Solutions (`/u/amina_dev`)** — `![Public Profile](docs/screenshots/08-public-profile-challenges.png)`

---

## Future Work

- **Real-Time WebSockets:** Upgrade 5-second HTTP polling in `/inbox` to Socket.IO / SSE live presence and typing indicators.
- **1-to-1 Session Scheduling:** Built-in timezone-aware study session booking (`EAT` / `WAT` / `CAT` / `SAST`) with `.ics` calendar exports.
- **Peer Skill Endorsements & Verified Badges:** Micro-endorsements on specific skills after completed swaps and milestone achievement badges.
- **Transactional Email Notifications:** Optional Resend/SendGrid adapter for password reset links, new swap requests, and peer referrals.

---

## Author

**Michelle Wanjiru Njoroge** (`@Glitchelle2005`)  
Solo Capstone Project — Aligned with UN Sustainable Development Goal 8.
