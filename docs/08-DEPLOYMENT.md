# 08 - Deployment (Vercel + Neon)

Deploy a hello-world in Phase 0 so deployment problems surface on day 1, not at the deadline.

## One-time setup
1. **Neon**: create a project. Create two databases (or two branches): `portal_prod_dev` for dev/prod and `portal_test` for tests. Copy the connection strings (include `?sslmode=require`).
2. **GitHub**: push the repo.
3. **Vercel**: Import the GitHub repo. Framework preset: Next.js.
4. **Env vars** in Vercel (Production and Preview): `DATABASE_URL`, `AUTH_SECRET` (generate with `openssl rand -base64 32`). `TEST_DATABASE_URL` is NOT needed on Vercel.
5. **Prisma on Vercel**: make sure `prisma generate` runs at build (add `"postinstall": "prisma generate"` and/or build script `prisma generate && next build`).

## Database in production
From your machine, pointing at the production DB:
```
DATABASE_URL="<prod url>" npx prisma migrate deploy
DATABASE_URL="<prod url>" npm run db:seed
```
Seed must be safe to re-run (it deletes/recreates demo data or uses upserts). Never run the seed in a way that wipes real user data once real users exist; for this task, demo data is fine.

## Release flow
Merge PR to `main` -> Vercel auto-deploys production. Every PR gets a preview URL.

## Pre-submission smoke test (on the live URL)
- [ ] Directory loads with seeded events
- [ ] Sign in as student1, register, cancel
- [ ] Register on "Hack Night (FULL DEMO)" shows full error
- [ ] Sign in as organiser, create + publish an event, see registrations
- [ ] Student cannot open /organiser

## Common failures
| Symptom | Likely cause |
|---|---|
| Build fails: Prisma Client not generated | Missing `prisma generate` in build/postinstall |
| 500 on every DB page in prod | DATABASE_URL missing/wrong in Vercel, or migrations not applied |
| Login works locally, not in prod | AUTH_SECRET not set in Vercel; cookie `Secure` over http locally |
| "Too many connections" | Use Neon's pooled connection string for the app |
| Seeded dates all in the past | Seed uses fixed dates; must be relative to now. Re-run seed |
