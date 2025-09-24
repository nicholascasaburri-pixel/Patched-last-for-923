# DentPulse Hub Aurora — PMS POC

This is a proof-of-concept for a dental Practice Management System (PMS) that demonstrates:
- Scheduling, Patients, Billing/AR (API-first stubs)
- Light reporting endpoints
- RBAC, audit logging, and a HIPAA-Mode flag (POC only)
- An AI chatbot UI with a clear non-medical disclaimer (mocked backend — no real AI calls)

> **Important:** This project is a demo. It does **not** connect to Twilio/Stripe/S3/OpenAI by default. No real accounts are needed.

## Stack
- Next.js 14 App Router, Tailwind, framer-motion, recharts
- Prisma ORM (SQLite local, Postgres in prod)
- NextAuth placeholder (mock session via `x-user` header for POC)
- S3/Twilio/Stripe are stubs

## Quickstart
```bash
# 1) Copy env
cp .env.example .env

# 2) Install deps
npm i

# 3) Initialize DB
npm run prisma:dev
npm run seed

# 4) Run
npm run dev
```

Visit http://localhost:3000

## API Surface (selected)
- `GET/POST /api/patients`
- `GET /api/patients/:id`
- `PATCH /api/patients/:id`
- `GET/POST /api/appointments`
- `PATCH /api/appointments/:id/status`
- `GET/POST /api/invoices`
- `POST /api/payments`
- `GET /api/reports/production`
- `GET /api/reports/ar`
- `GET /api/codes`

## GPT-style Chatbot (POC)
- UI at the homepage. Backend is mocked at `/api/chat` with canned responses.
- Big, persistent disclaimer: *not medical advice or a medical professional*.

## HIPAA Mode (POC)
- Toggle via `OrgSetting` (`hipaaMode`) or env `HIPAA_MODE` (read in server as needed).
- Intended to demonstrate the concept (e.g., enforce 2FA, hide PHI in screenshots).

## Notes
- Authentication is intentionally mocked using an `x-user` header. Wire up NextAuth for real auth later.
- All PII/PHI in this POC should be dummy data only.


## New in this POC extension
- **Scheduler**: Day/Week toggle with HTML5 drag-drop between operatories & time slots (POC client-side only).
- **Billing**: AR aging buckets (0–30, 31–60, 61–90, 90+) calculated from invoices/payments.
- **Admin**: HIPAA Mode toggle that masks PHI on Reports/Billing visuals.


## Deploying to Vercel (Step-by-step)
1. **Push to GitHub (or GitLab/Bitbucket).**
2. **Create a Postgres DB (Neon or Supabase).**
   - Copy your connection string (e.g., `postgresql://...`). Ensure SSL is enabled.
3. **On Vercel → New Project → Import the repo.**
4. **Environment Variables (Vercel → Settings → Environment Variables):**
   - `DATABASE_URL` = your Postgres URL
   - `DATABASE_PROVIDER` = `postgresql`
   - `NEXTAUTH_URL` = your Vercel URL (optional for this POC)
   - `NEXTAUTH_SECRET` = a random string (optional for this POC)
   - `HIPAA_MODE` = `false`
5. **Build & Migrations:**
   - This project runs `prisma migrate deploy` during the build automatically (see `package.json`).
6. **Seed (optional):**
   - Locally: `npm run seed` (then deploy). Or create a small Admin page action to call a `/api/seed` route you add.
7. **Go live.** Once built, open the app URL. Use the Admin page to toggle HIPAA Mode.


## Neon + Vercel env mapping (pooled/unpooled)
Prisma uses two URLs:
- `DATABASE_URL` → pooled (for serverless runtime)
- `DIRECT_DATABASE_URL` → unpooled (used by Prisma Migrate during build)

On Neon’s Quickstart:
- `DATABASE_URL` → Vercel `DATABASE_URL`
- `DATABASE_URL_UNPOOLED` → Vercel `DIRECT_DATABASE_URL`

Also set `DATABASE_PROVIDER=postgresql` in Vercel.

### Troubleshooting
- **P1001**: wrong URL/password or missing `sslmode=require`.
- **Migration timeouts**: ensure `DIRECT_DATABASE_URL` is UNPOOLED; we run `prisma migrate deploy` on build.
- **Too many connections**: ensure app uses pooled URL for `DATABASE_URL`.

## Zero-config Deploy (no DB required)
This POC ships with **DEMO_MODE** enabled by default. That means:
- No database or env setup needed.
- API uses mock data (read-only) just to showcase flows.
- You can deploy to Vercel with **no changes**.

### Steps
1. Download → unzip → push to GitHub.
2. In Vercel: New Project → Import repo → Deploy.
3. Open the app. You’re done.

### Turn off DEMO_MODE later (to use Postgres)
- Set `DEMO_MODE=false` in Vercel env.
- Add `DATABASE_PROVIDER=postgresql`, `DATABASE_URL=...`, `DIRECT_DATABASE_URL=...` (Neon).
- Redeploy — the app will use Prisma + Postgres.
