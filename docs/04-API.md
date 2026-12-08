# 04 - API Contract

Base: `/api`. JSON in, JSON out. Session via httpOnly cookie `session`.

## Response and error shape
Success: `{ "data": ... }`  (lists: `{ "data": [...], "meta": { "total": n } }`)
Error: `{ "error": { "code": "EVENT_FULL", "message": "This event is full.", "fields": { "email": "..." } } }` (`fields` only for validation)

| HTTP | code | Meaning |
|---|---|---|
| 400 | VALIDATION_ERROR | Zod failed; `fields` filled |
| 401 | UNAUTHENTICATED | No/invalid session |
| 403 | FORBIDDEN | Wrong role or not the owner |
| 404 | NOT_FOUND | Missing (also used for drafts seen by non-owners) |
| 409 | ALREADY_REGISTERED | BR-3 |
| 409 | EVENT_FULL | BR-4 |
| 409 | EMAIL_TAKEN | Sign-up with existing email |
| 409 | CAPACITY_BELOW_REGISTRATIONS | BR-8 |
| 422 | EVENT_CLOSED | BR-6 (already started) |
| 500 | INTERNAL | Unexpected; message is generic, details logged server-side |

## Endpoints
| Method + path | Auth | Purpose | Success |
|---|---|---|---|
| POST /auth/register | none | Create student, sign in | 201 user |
| POST /auth/login | none | Sign in | 200 user |
| POST /auth/logout | any | Clear cookie | 200 |
| GET /auth/me | optional | Current user or null | 200 |
| GET /events?q=&category=&page= | none | Directory (BR-1), includes `seatsLeft` | 200 list |
| GET /events/:id | none* | Detail incl. `seatsLeft`, and `myRegistration` if signed in | 200 |
| POST /events/:id/register | STUDENT | Register | 201 |
| DELETE /events/:id/register | STUDENT | Cancel | 200 |
| GET /me/registrations | STUDENT | My active registrations with event info | 200 list |
| GET /organiser/events | ORGANISER | My events, all statuses, with counts | 200 list |
| POST /organiser/events | ORGANISER | Create DRAFT | 201 |
| PATCH /organiser/events/:id | ORGANISER + owner | Edit (BR-8) | 200 |
| POST /organiser/events/:id/publish | ORGANISER + owner | DRAFT -> PUBLISHED (needs future date) | 200 |
| GET /organiser/events/:id/registrations | ORGANISER + owner | Active registrations (name, email, registeredAt) | 200 list |

*Drafts: 404 for everyone except the owner organiser.

## Validation rules (Zod)
| Field | Rule |
|---|---|
| name | trimmed, 2-60 chars |
| email | valid email, lowercased, max 254 |
| password | 8-72 chars (bcrypt limit), at least one letter and one number |
| title | trimmed 3-120 |
| description | trimmed 10-2000 |
| venue | trimmed 2-120 |
| category | one of enum |
| startsAt | ISO datetime, must be in the future on create/publish |
| capacity | integer 1-5000 |
| q | max 100 chars; page integer >= 1 (page size 12) |

## Auth details
- Passwords hashed with bcryptjs (cost 10-12). Compare in constant time via `bcrypt.compare`.
- Login failure always returns the same message ("Invalid email or password").
- JWT: HS256, `AUTH_SECRET`, claims `sub`, `role`, expiry 7 days. Cookie: httpOnly, SameSite=Lax, Secure in production, Path=/.
- Organiser actions re-load the user from the DB so a stale token cannot keep privileges.
