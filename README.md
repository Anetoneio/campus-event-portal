# Campus Event Portal

A responsive web app where students discover campus events and register, and organisers create
and manage events and registrations. Built for the GDG on Campus VIT Bhopal web-team task round.

**Live demo:** <add Vercel URL>  |  **Demo video:** <add link>

## Features
- Event directory with search and category filter (upcoming, published events only)
- Student sign up / sign in / register / cancel, with duplicate and over-capacity protection
- Organiser dashboard: create, edit, publish events; view registration list
- Role-based access control enforced on the server
- Server-side validation; loading, empty and error states; mobile + desktop layouts

## Tech stack
Next.js (App Router) · TypeScript · Tailwind · PostgreSQL (Neon) · Prisma · Zod · jose + bcryptjs · Vitest · Vercel

## Setup
1. `git clone <repo> && cd <repo>`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in values (see below)
4. `npx prisma migrate dev` then `npx prisma generate` then `npm run db:seed`
5. `npm run dev` and open http://localhost:3000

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
`npm test` runs unit and integration tests (needs TEST_DATABASE_URL). See docs/05-TEST-PLAN.md.

## Docs
See the `docs/` folder: spec, architecture, data model, API, test plan, deployment, demo script.

## Acknowledgements
See ACKNOWLEDGEMENTS.md.
