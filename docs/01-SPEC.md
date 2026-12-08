# 01 - Product Specification: Campus Event Portal

## 1. Goal
Let students find and register for campus events; let organisers run events without touching the database.
Source brief: `01_Web_Development_Task_Round.pdf` (requirements R1-R5).

## 2. Roles
| Role | How created | Can do |
|---|---|---|
| Visitor (not signed in) | n/a | Browse and search published upcoming events, view details |
| Student | Self sign-up | Everything a visitor can + register, cancel, see own registrations |
| Organiser | Seeded only (no public sign-up) | Create/edit/publish own events, view registration list of own events |

Why organisers are seeded: a public "become organiser" form is an obvious privilege-escalation hole.

## 3. Requirement traceability
| Brief | Our feature | Section |
|---|---|---|
| R1 Event directory | Directory page, detail page, search, category filter, seats left | 5.1 |
| R2 Student registration | Sign up/in/out, register, cancel, duplicate + capacity prevention | 5.2, 5.3 |
| R3 Organiser dashboard | Create, edit, publish, registration list, role + ownership checks | 5.4 |
| R4 Data and validation | Postgres tables, Zod server validation, empty/loading/error states | 5.5 |
| R5 Interface and testing | Responsive Tailwind UI, test suite (registration, capacity, access) | 6, 05-TEST-PLAN |

## 4. Business rules (the source of truth)
| ID | Rule |
|---|---|
| BR-1 | Only PUBLISHED events with `startsAt` in the future appear in the public directory. |
| BR-2 | Available seats = capacity - count(registrations with status REGISTERED). Never stored, always computed. |
| BR-3 | A student can hold at most one active registration per event. |
| BR-4 | Registration is rejected with EVENT_FULL when available seats = 0. This must hold under simultaneous requests. |
| BR-5 | Cancelling frees the seat immediately. A student may re-register later if seats remain. |
| BR-6 | Registration and cancellation are only allowed before the event starts. |
| BR-7 | New events start as DRAFT. Only the owner organiser can edit or publish. Drafts are invisible to students. |
| BR-8 | An organiser cannot reduce capacity below the current active registration count. |
| BR-9 | Organisers see registration lists only for their own events. |
| BR-10 | Passwords are stored hashed. Emails are unique (case-insensitive, stored lowercase). |

## 5. Features and acceptance criteria

### 5.1 Event directory (R1)
- Home page lists upcoming published events as cards: title, category, date/time, venue, short description, "N seats left" (or "Full").
- Search box matches title or description (case-insensitive). Category chips filter. Both are URL query params (`?q=&category=`) so links are shareable.
- Event detail page shows full description and a Register / Cancel / Sign in to register button depending on state.
- AC: empty result shows "No events match" with a clear-filters link. Loading shows skeleton cards. DB failure shows a retry message.

### 5.2 Auth (R2)
- Sign up (name, email, password) creates a STUDENT and signs in. Sign in / sign out. Session persists across refresh.
- AC: wrong credentials give a generic message (never reveal which field was wrong). Duplicate email gives a field error.

### 5.3 Register / cancel (R2)
- Student clicks Register: success updates the button and seats left. Cancel reverses it.
- AC: second register attempt gives ALREADY_REGISTERED message. Full event gives EVENT_FULL message and a disabled "Event full" button.
- "My registrations" page lists the student's active registrations with cancel buttons.

### 5.4 Organiser dashboard (R3)
- `/organiser` lists the organiser's events (draft + published) with status, date, registered/capacity.
- Create and edit form with validation errors per field. Publish button on drafts.
- Per-event registration list: name, email, registered at. Empty state when none.
- AC: students and visitors get 403/redirect on all organiser routes and APIs. Organiser B cannot touch organiser A's event.

### 5.5 Data, validation, states (R4)
- Tables: User, Event, Registration (see 03-DATA-MODEL.md).
- Every API input is validated with Zod server-side; errors follow the format in 04-API.md.
- Every data page has loading, empty, error states.

## 6. Non-functional
- Responsive: usable at 360px width and on desktop. Tap targets at least 40px.
- Accessible basics: labels on inputs, visible focus, sufficient contrast, buttons are real buttons.
- Security basics: hashed passwords, httpOnly cookie, server-side authorization, no secrets in repo.

## 7. Out of scope (do not build)
Email notifications, waitlists, payments, image uploads, password reset, organiser sign-up, un-publishing, admin role, social login.

## 8. Seed data
Organiser: `organiser@demo.test`. Students: `student1..3@demo.test`. Passwords in README.

| # | Title | Category | Capacity | State |
|---|---|---|---|---|
| 1 | Intro to Web Dev Workshop | WORKSHOP | 40 | Published, upcoming |
| 2 | AI/ML Study Jam | TECH | 30 | Published, upcoming |
| 3 | Cultural Night 2026 | CULTURAL | 200 | Published, upcoming |
| 4 | Inter-Hostel Football Cup | SPORTS | 22 | Published, upcoming |
| 5 | Resume and Internship Clinic | CAREER | 25 | Published, upcoming |
| 6 | Hack Night (FULL DEMO) | TECH | 3 | Published, upcoming, 3 seeded registrations (already full) |
| 7 | Almost Full Demo | TECH | 2 | Published, upcoming, 1 seeded registration |
| 8 | Secret Planning Meeting | CAREER | 10 | DRAFT |
| 9 | Past Seminar | TECH | 50 | Published, already in the past (hidden by BR-1) |

Dates are generated relative to "now" in the seed script so the demo never goes stale.

## 9. Definition of done (whole project)
- [ ] All AC above pass manually and via tests
- [ ] Demo covers: event creation, registration, cancellation, attempt on full event
- [ ] README setup works from a fresh clone
- [ ] Deployed preview URL works with seeded accounts
- [ ] I can explain every file in the repo

## 10. Evaluation mapping
| Criterion | Where we earn it |
|---|---|
| Functional completeness | Section 5 all green |
| Interface and usability | Responsive UI, states, clear errors |
| Code and data design | Layering, constraints, transaction |
| Testing and documentation | 05-TEST-PLAN, README, these docs |
