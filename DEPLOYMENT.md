# Deployment Guide — SkillSwap Africa

This document covers end-to-end production deployment of **SkillSwap Africa** using **Supabase PostgreSQL** and **two standalone Vercel projects** (`api/` and `client/`), followed by our post-deployment verification checklist and real-world troubleshooting log.

- **Live Frontend (`client/`):** https://skill-swap-africa.vercel.app
- **Live Backend (`api/`):** https://skill-swap-africa-api.vercel.app
- **Live Health Endpoint:** https://skill-swap-africa-api.vercel.app/api/v1/health

---

## 1. Supabase PostgreSQL Setup

Supabase is used strictly as managed PostgreSQL (custom JWT + `bcryptjs` handles authentication inside `api/`).

1. **Create Project:**
   - Sign in at [supabase.com](https://supabase.com) and create a new project (e.g., `skillswap-africa` in `eu-north-1` or nearest region).
   - Store your database password securely (avoid unencoded URL characters such as `@`, `#`, `?`, or `/`—or percent-encode them).

2. **Copy the Pooler Connection String (`DATABASE_URL`):**
   - Click **Connect** in the top bar of your Supabase project dashboard.
   - Under **Shared Pooler** (`Transaction mode`, **port `6543`** — IPv4-compatible out of the box), copy the connection URI:
     ```text
     postgresql://postgres.<PROJECT_REF>:<YOUR_PASSWORD>@aws-1-eu-north-1.pooler.supabase.com:6543/postgres
     ```

3. **Run Schema Migration & Demo Seed:**
   - **Option A — Automated CLI Scripts (Recommended):**
     Place `DATABASE_URL` inside local `api/.env` (gitignored) and run:
     ```bash
     cd api
     npm install
     npm run db:migrate
     npm run db:seed
     npm run import:jobs
     ```
   - **Option B — Supabase SQL Editor:**
     Open **SQL Editor** in Supabase, paste and run `api/db/migrations/001_init.sql`, then paste and run `api/db/seed.sql`.
   - Confirm in **Table Editor / Policies** that all **20 tables** exist and show **RLS Enabled** with zero public policies.

---

## 2. Deploying the Backend (`api/`) to Vercel

`api/` deploys as a standalone serverless Express project.

1. Go to [vercel.com/new](https://vercel.com/new) and click **Import** next to `Glitchelle2005/SkillSwap-Africa`.
2. When Vercel detects multiple apps in the monorepo, click **Import single project →** next to **`api` (`Express`)** (or manually set **Root Directory** to **`api`**).
3. Set **Project Name** to `skill-swap-africa-api`.
4. Add the following **Environment Variables** (*Production & Preview*):
   - `DATABASE_URL` = `postgresql://postgres.<PROJECT_REF>:<PASSWORD>@aws-1-eu-north-1.pooler.supabase.com:6543/postgres`
   - `JWT_SECRET` = `<strong-random-32+-char-secret>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CRON_SECRET` = `<strong-random-cron-secret>`
   - `CLIENT_URL` = `https://skill-swap-africa.vercel.app` *(set to `http://localhost:5173` on first deploy if the client domain is not created yet, then update once `client/` deploys)*
5. Click **Deploy**.

### Serverless Architecture Notes (`api/`)
- **`api/index.ts`** exports the Express `app` (`export default app;`) without calling `app.listen()`, allowing `@vercel/node` to invoke Express per request.
- **`api/vercel.json`** routes `/(.*)` to `/index.ts` and schedules the daily Remotive job importer Cron (`0 6 * * *`).
- **`api/src/config/db.ts`** reuses a module-scoped singleton `pg.Pool` capped at `max: 5` (`idleTimeoutMillis: 10000`, `ssl: { rejectUnauthorized: false }`, and `dns.setDefaultResultOrder('ipv4first')`) so warm serverless containers share connections without exhausting Supabase pool limits.

---

## 3. Deploying the Frontend (`client/`) to Vercel

`client/` deploys as a standalone Vite Single-Page Application (SPA).

1. Go back to [vercel.com/new](https://vercel.com/new) and import `Glitchelle2005/SkillSwap-Africa` a second time.
2. Click **Import single project →** next to **`client` (`Vite`)** (verifying **Root Directory** is **`client`** and **Framework Preset** is **Vite**).
3. Set **Project Name** to `skill-swap-africa`.
4. Add the **Environment Variable**:
   - `VITE_API_URL` = `https://skill-swap-africa-api.vercel.app/api/v1` *(no trailing slash)*
5. Click **Deploy**.
6. **`client/vercel.json`** configures `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]` so refreshing deep routes such as `/u/amina_dev`, `/matches`, or `/opportunities` never returns a 404.

---

## 4. CORS & Vercel Cron Configuration

### Strict CORS Pairing
1. In Vercel, open **`skill-swap-africa-api` → Settings → Environment Variables**.
2. Ensure **`CLIENT_URL`** equals `https://skill-swap-africa.vercel.app` (comma-separated origins are also supported if testing preview URLs, and `api/src/app.ts` strips accidental trailing slashes automatically).
3. Trigger a **Redeploy** on `skill-swap-africa-api` whenever environment variables are modified.

### Vercel Cron for Automated Opportunity Imports
- Defined in `api/vercel.json`:
  ```json
  "crons": [
    {
      "path": "/api/v1/opportunities/import",
      "schedule": "0 6 * * *"
    }
  ]
  ```
- Runs once daily at `06:00 UTC` (compatible with the Vercel Hobby plan).
- Vercel automatically sends `Authorization: Bearer <CRON_SECRET>` on scheduled `GET` invocations; manual triggers can also send `POST /api/v1/opportunities/import` with header `x-cron-secret: <CRON_SECRET>`.
- If the external Remotive API is slow or unreachable, `runExternalOpportunitiesImport` catches the error, logs a warning, and returns `status: "degraded_unreachable"` so the app continues serving seeded and user-posted opportunities without crashing.

---

## 5. Post-Deploy Verification Checklist

- [x] **Health Check (`GET /api/v1/health`):** Returns HTTP `200` with `{"status":"ok","service":"skillswap-africa-api","database":"connected"}`.
- [x] **CORS Preflight & Origin Header:** Requests from `https://skill-swap-africa.vercel.app` receive `Access-Control-Allow-Origin: https://skill-swap-africa.vercel.app`.
- [x] **Registration & 3-Step Onboarding:** Creating a new `@handle` sets JWT, completes the 3-step onboarding stepper, and redirects to `/dashboard`.
- [x] **Demo Login (`@amina_dev`):** Signing in as `amina@demo.skillswap.africa` (`Password123!`) populates all 8 dashboard sections.
- [x] **Matches & Swap Requests (`/matches`, `/requests`):** Displays `@kwame_backend` as top mutual match with complementary chips and unlocks `/inbox` conversation on accept.
- [x] **Opportunities & Referrals (`/opportunities`):** Displays seeded + Remotive opportunities sorted by Fit % ring with `"Recommended for you by @zawadi_ux"` banner.
- [x] **SPA Deep-Link Refresh:** Hard-refreshing `https://skill-swap-africa.vercel.app/u/amina_dev` and `/learning-path` loads the React app cleanly without 404s.

---

## 6. Issues & Resolutions Log

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Login showed `"Network Error"` toast on first live test (`403 CORS_FORBIDDEN`)** | `skill-swap-africa-api` was deployed before the client domain existed, so `CLIENT_URL` still pointed to `http://localhost:5173`. | Updated `CLIENT_URL` in `skill-swap-africa-api` Vercel Environment Variables to `https://skill-swap-africa.vercel.app`, normalized trailing slashes in `api/src/app.ts`, and redeployed API. |
| **Initial `db:migrate` timed out (`Connection terminated due to connection timeout`)** | Dual-stack (`AAAA` + `A`) DNS records on `pooler.supabase.com` caused Node.js on an IPv4-only ISP network to attempt IPv6 first and stall. | Added `dns.setDefaultResultOrder('ipv4first')` and a 1-retry transient connection-timeout wrapper (`connectionTimeoutMillis: 8000`) in `api/src/config/db.ts`. |
| **Slow initial seed over cross-region network (~3m)** | Executing ~320 single-row `INSERT` statements sequentially incurred ~200ms network RTT per row between East Africa and `eu-north-1`. | Refactored `api/db/seed.ts` to use parameterized PostgreSQL `UNNEST(...)` bulk inserts inside one transaction, cutting full `db:reset` time to **~15 seconds**. |
| **SSL connection error (`SELF_SIGNED_CERT_IN_CHAIN` / `SSL required`)** | Cloud PostgreSQL poolers require TLS, while Supavisor uses an internal CA chain rejected by strict default verification. | Configured `ssl: { rejectUnauthorized: false }` for remote `DATABASE_URL` strings in `api/src/config/db.ts` while keeping `ssl: false` for `localhost`. |
| **Serverless PostgreSQL connection exhaustion** | Serverless cold starts can open too many idle connections if default `pg.Pool` (`max: 10`) is used against direct port `5432`. | Used Supabase Transaction Pooler (`:6543`) and capped module-singleton `pg.Pool` at `max: 5` with `idleTimeoutMillis: 10000`. |
| **Isolated E2E schema leaking across Transaction Pooler (`:6543`)** | PgBouncer/Supavisor Transaction mode ignores session-level `options: -c search_path=...` across pooled backends. | Wrapped `DB_SCHEMA` test queries in `BEGIN; SET LOCAL search_path TO skillswap_e2e_test; ... COMMIT;` inside `api/src/config/db.ts`. |
| **SPA `404 NOT_FOUND` when refreshing `/u/:handle` or `/matches`** | Static CDN looks for a literal file `/matches` unless fallback routing is configured. | Added `client/vercel.json` rewriting `/(.*)` to `/index.html`. |
| **Vercel Cron deployment failure on Hobby plan** | Vercel Hobby accounts reject cron expressions that run more than once per day (e.g., hourly `0 * * * *`). | Configured daily schedule `"0 6 * * *"` in `api/vercel.json`. |
| **Missing or empty environment variables at startup** | Blank `KEY=` lines in `.env` parse as empty strings `""`, bypassing default fallbacks. | Added `emptyToUndefined` preprocessor and strict production validation in `api/src/config/env.ts`. |
