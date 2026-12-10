# Campus Event Portal

A responsive web app where students discover campus events and register, and organisers create
and manage events and registrations. Built for the GDG on Campus VIT Bhopal web-team task round.

**Live demo:** https://campus-event-portal-two.vercel.app  |  **Demo video:** <add Drive link>

## Features
- Event directory with search and category filter (upcoming, published events only)
- Student sign up / sign in / register / cancel, with duplicate and over-capacity protection
- Organiser dashboard: create, edit, publish events; view registration list
- Role-based access control enforced on the server
- Server-side validation; loading, empty and error states; mobile + desktop layouts

## Tech stack
Next.js (App Router) · TypeScript · Tailwind · PostgreSQL (Neon) · Prisma · Zod · jose + bcryptjs · Vitest · Vercel

## Setup
You need Node 24.x and access to a Postgres database (a Neon branch or a local Postgres instance).

1. `git clone <repo> && cd <repo>`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in values (see below). `DATABASE_URL` must point to your Postgres database.
4. `npx prisma migrate dev`
5. `npx prisma generate`
6. `npm run db:seed`
7. `npm run dev` and open http://localhost:3000

> Warning: `npm run db:seed` deletes all existing data in the target database. Never run it against a database that contains real data.

### Environment variables
| Name | Purpose |
|---|---|
| DATABASE_URL | Postgres connection string |
| TEST_DATABASE_URL | Separate DB used only by tests |
| AUTH_SECRET | Random 32+ char string used to sign session tokens |

## Demo accounts (seeded)
| Role | Email | Password |
|---|---|---|
| Organiser | organiser@demo.test | Organiser@123 |
| Student | student1@demo.test | Student@123 |
| Student | student2@demo.test | Student@123 |
| Student | student3@demo.test | Student@123 |

## Tests
`npm test` runs unit and integration tests. It needs `TEST_DATABASE_URL` pointing to a SEPARATE database (not your dev database); the test run wipes that database.

## Design decisions
- Service layer holds all business rules; route handlers only delegate.
- Seats are computed, not stored.
- Capacity safety via transaction plus row lock (`FOR UPDATE`).
- Defense in depth for auth (proxy, guards, services).
- Organisers are seeded only; students sign up themselves.

## Docs
See the `docs/` folder: spec, architecture, data model, API, test plan, deployment, demo script.

## Acknowledgements
See ACKNOWLEDGEMENTS.md.
