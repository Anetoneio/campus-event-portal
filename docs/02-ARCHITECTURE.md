# 02 - Architecture

## 1. Stack and why
| Piece | Choice | Why (one line) |
|---|---|---|
| Framework | Next.js App Router + TypeScript | One codebase for UI and API, deploys on Vercel in minutes, widely documented |
| Styling | Tailwind CSS | Fast responsive layouts without writing separate CSS files |
| Database | PostgreSQL on Neon | Real relational DB: unique constraints, transactions, row locks (needed for capacity) |
| ORM | Prisma | Typed queries, schema file is readable documentation, migrations built in |
| Validation | Zod | One schema gives runtime validation and TypeScript types |
| Auth | bcryptjs + jose (JWT in httpOnly cookie) | Small and explicit: you can see every step, no black box |
| Tests | Vitest | Fast, TypeScript-native, simple to run services against a test DB |
| Hosting | Vercel | Zero-config for Next.js, preview URL for submission |

Alternatives rejected: Auth.js (hides too much for a "must explain" review), SQLite (no row locking, not on Vercel), Server Actions only (harder to demo/test access rules with curl), separate Express backend (two deployments, more to explain).

## 2. Big picture
```
Browser
  |  (pages: HTML from server components; mutations: fetch to /api)
  v
Next.js on Vercel
  +-- middleware.ts ......... coarse gate: redirects anonymous users away from /organiser, /my-registrations
  +-- app/ pages ............ server components call services directly to read data
  +-- app/api/** handlers ... thin: guard -> Zod validate -> service -> JSON response
  |         |
  |         v
  +-- server/services ....... ALL business rules (eventService, registrationService, authService)
            |
            v
         Prisma  -->  PostgreSQL (Neon)
```

## 3. Request lifecycle example: "Register for event"
1. Student clicks Register -> client component sends `POST /api/events/:id/register`.
2. Handler reads the session cookie -> `requireUser()` verifies the JWT (401 if missing/invalid).
3. `requireRole('STUDENT')` (403 otherwise).
4. Handler calls `registrationService.register(userId, eventId)`.
5. Service opens a transaction, locks the event row, checks status/time/duplicate/capacity, writes the row.
6. Handler returns `201 { data: ... }` or an error JSON from `AppError` (409 EVENT_FULL etc.).
7. Client shows the result and refreshes the seats count.

## 4. Folder structure
```
prisma/
  schema.prisma
  seed.ts
  migrations/
src/
  app/
    page.tsx                         directory (search + filter)
    loading.tsx, error.tsx           directory states
    events/[id]/page.tsx             detail + register/cancel
    login/page.tsx, signup/page.tsx
    my-registrations/page.tsx
    organiser/page.tsx               dashboard
    organiser/events/new/page.tsx
    organiser/events/[id]/edit/page.tsx
    organiser/events/[id]/registrations/page.tsx
    api/
      auth/{register,login,logout,me}/route.ts
      events/route.ts, events/[id]/route.ts
      events/[id]/register/route.ts          POST register, DELETE cancel
      me/registrations/route.ts
      organiser/events/route.ts              GET list, POST create
      organiser/events/[id]/route.ts         PATCH edit
      organiser/events/[id]/publish/route.ts POST
      organiser/events/[id]/registrations/route.ts GET
  components/        EventCard, EventForm, RegisterButton, SearchBar, CategoryChips, Skeletons, EmptyState, ErrorState, Navbar
  lib/
    db.ts                    Prisma client singleton
    errors.ts                AppError + error codes
    http.ts                  ok(), fail(), handle(routeFn) wrapper that converts errors to JSON
    auth/session.ts          sign/verify JWT, set/clear cookie
    auth/guards.ts           requireUser, requireRole
    validation/              auth.ts, event.ts, query.ts (Zod schemas)
  server/services/           authService.ts, eventService.ts, registrationService.ts
  middleware.ts
tests/
  unit/        validation schemas
  integration/ services against TEST_DATABASE_URL
  api/         route handlers (auth + access control)
docs/ ...
```

## 5. Key design decisions
1. **Service layer.** Business rules live in services, so they are testable without HTTP and reusable by pages and API.
2. **Seats are computed, not stored.** Storing a `seatsLeft` counter creates two sources of truth that drift. Counting active registrations is always right (fine at this scale; index on `eventId, status`).
3. **Capacity safety via transaction + row lock.** Details in 03-DATA-MODEL.md section 4.
4. **Defense in depth for auth.** Middleware gives a fast redirect for UX; guards and services give the real enforcement.
5. **One error shape.** `AppError(code, message, status, fields?)` is thrown anywhere; `handle()` converts to JSON.
6. **Session = signed JWT in httpOnly, SameSite=Lax cookie.** JS cannot read it (XSS-safe), Lax blocks most CSRF. Contains `sub` (user id) and `role`; role is re-checked against DB for organiser actions.

## 6. UI states strategy
- Loading: `loading.tsx` per route segment + skeleton components.
- Empty: `EmptyState` component with message and next action.
- Error: `error.tsx` boundary + inline `ErrorState` with retry; form errors shown per field.
- Responsive: mobile-first Tailwind (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`), organiser tables become stacked cards on small screens.

## 7. Environment
`DATABASE_URL`, `TEST_DATABASE_URL`, `AUTH_SECRET`. Provide `.env.example` with placeholders only.
