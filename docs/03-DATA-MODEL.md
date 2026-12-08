# 03 - Data Model

## 1. Entities
```
User 1 ---- * Event          (an organiser creates many events)
User 1 ---- * Registration   (a student has many registrations)
Event 1 --- * Registration   (an event has many registrations)
```
Registration is the join table between students and events, with its own data (status, timestamps).

## 2. Prisma schema (target; the agent implements this)
```prisma
enum Role { STUDENT ORGANISER }
enum EventStatus { DRAFT PUBLISHED }
enum RegistrationStatus { REGISTERED CANCELLED }
enum Category { TECH CULTURAL SPORTS WORKSHOP CAREER }

model User {
  id            String   @id @default(cuid())
  name          String
  email         String   @unique          // stored lowercase
  passwordHash  String
  role          Role     @default(STUDENT)
  createdAt     DateTime @default(now())
  events        Event[]
  registrations Registration[]
}

model Event {
  id            String      @id @default(cuid())
  title         String
  description   String
  category      Category
  venue         String
  startsAt      DateTime
  capacity      Int
  status        EventStatus @default(DRAFT)
  createdById   String
  createdBy     User        @relation(fields: [createdById], references: [id])
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  registrations Registration[]

  @@index([status, startsAt])
  @@index([createdById])
}

model Registration {
  id          String             @id @default(cuid())
  userId      String
  eventId     String
  status      RegistrationStatus @default(REGISTERED)
  createdAt   DateTime           @default(now())
  cancelledAt DateTime?
  user        User   @relation(fields: [userId], references: [id])
  event       Event  @relation(fields: [eventId], references: [id])

  @@unique([userId, eventId])        // DB-level duplicate protection
  @@index([eventId, status])         // fast seat counting
}
```
Optional hardening: add a SQL CHECK `capacity > 0` in a migration.

## 3. Why these choices
- **cuid ids**: non-guessable, no sequence leaks.
- **enums**: invalid values are impossible at the DB level.
- **@@unique([userId, eventId])**: even if app code has a bug, the DB refuses duplicates. Cancelled-then-reregistered reuses the same row (status flips back), which is why uniqueness covers all statuses.
- **Soft cancel (status = CANCELLED)** instead of delete: keeps history, organiser can see it, simple re-register.
- **No seatsLeft column**: see 02-ARCHITECTURE.md decision 2.

## 4. Concurrency: the capacity problem
Two students click Register for the last seat at the same instant. Naive code:
```
count = registrations for event   // both read 2 of 3
if count < capacity -> insert     // both insert -> 4 of 3 (BUG)
```
Fix: do the check and write inside one transaction that first **locks the event row**:
```sql
SELECT id FROM "Event" WHERE id = $1 FOR UPDATE;
```
The second transaction waits until the first commits, then sees the updated count and gets EVENT_FULL. Prisma: `prisma.$transaction(async (tx) => { await tx.$queryRaw`...FOR UPDATE`; ... })`.

### register(userId, eventId) algorithm
1. Begin transaction; lock event row.
2. Load event. Missing or not PUBLISHED -> NOT_FOUND.
3. `startsAt <= now` -> EVENT_CLOSED (BR-6).
4. Find registration by (userId, eventId). If status REGISTERED -> ALREADY_REGISTERED.
5. Count REGISTERED for event. If >= capacity -> EVENT_FULL.
6. If a CANCELLED row exists -> update to REGISTERED (clear cancelledAt); else create.
7. Commit. If Prisma throws unique violation (P2002) -> map to ALREADY_REGISTERED (safety net).

### cancel(userId, eventId)
Find registration with status REGISTERED, else NOT_FOUND. Event started -> EVENT_CLOSED. Set CANCELLED + cancelledAt.

## 5. Useful queries
- Seats left: `capacity - count(registrations where status = REGISTERED)`. Use Prisma `_count` with a filtered relation or a grouped count to avoid N+1.
- Directory: `where { status: PUBLISHED, startsAt: { gte: now }, category?, OR: [title contains q, description contains q] (mode: insensitive) } orderBy startsAt asc`.

## 6. Migrations workflow
Dev: `npx prisma migrate dev --name <change>` (creates SQL file in prisma/migrations, commit it).
Prod: `npx prisma migrate deploy` (applies committed migrations only). Never edit an applied migration.
