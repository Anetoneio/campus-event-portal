# 05 - Test Plan

The brief asks specifically for tests of: registration flow, capacity limit, access restrictions.

## Layers
| Layer | Tool | Target | DB? |
|---|---|---|---|
| Unit | Vitest | Zod schemas, helpers | No |
| Integration | Vitest | Services (`registrationService`, `eventService`, `authService`) | Yes, TEST_DATABASE_URL |
| API | Vitest | Route handlers called with a fake Request + cookie | Yes |
| Manual | Checklist below | UI, responsive, states | Dev DB |

Test DB rules: separate database from dev; each test file resets tables in `beforeEach` (truncate + create fixtures with small helper functions). Tests never touch the dev or prod DB (guard: abort if TEST_DATABASE_URL equals DATABASE_URL).

## Cases
### Registration flow
| ID | Case | Expected |
|---|---|---|
| REG-01 | Student registers for published upcoming event | Registration REGISTERED, seatsLeft -1 |
| REG-02 | Same student registers again | ALREADY_REGISTERED, still 1 row |
| REG-03 | Student cancels | CANCELLED, seatsLeft +1 |
| REG-04 | Cancel when not registered | NOT_FOUND |
| REG-05 | Re-register after cancel | Same row back to REGISTERED, no duplicate row |
| REG-06 | Register for DRAFT event | NOT_FOUND |
| REG-07 | Register for event that already started | EVENT_CLOSED |
| REG-08 | Cancel after event started | EVENT_CLOSED |

### Capacity
| ID | Case | Expected |
|---|---|---|
| CAP-01 | Capacity 2, two students register, third tries | Third gets EVENT_FULL |
| CAP-02 | Full event, one cancels, another registers | Succeeds |
| CAP-03 | **Concurrency**: capacity 3, 10 students register via `Promise.all` | Exactly 3 succeed, 7 EVENT_FULL, DB count = 3 |
| CAP-04 | Organiser lowers capacity below active count | CAPACITY_BELOW_REGISTRATIONS |
| CAP-05 | Organiser lowers capacity to exactly active count | Allowed; event shows Full |

### Access restrictions
| ID | Case | Expected |
|---|---|---|
| ACC-01 | Anonymous POST /events/:id/register | 401 |
| ACC-02 | Student calls any /organiser/* endpoint | 403 |
| ACC-03 | Organiser calls register endpoint | 403 |
| ACC-04 | Organiser B PATCH / publish / list registrations of organiser A's event | 403 |
| ACC-05 | Anonymous GET draft event | 404 |
| ACC-06 | Tampered / expired cookie | 401 |
| ACC-07 | Student GET /me/registrations returns only own rows | Pass |

### Auth and validation
| ID | Case | Expected |
|---|---|---|
| AUTH-01 | Sign up valid | 201, role STUDENT, passwordHash != password |
| AUTH-02 | Sign up duplicate email (different case) | EMAIL_TAKEN |
| AUTH-03 | Sign up body tries `role: "ORGANISER"` | Ignored; role is STUDENT |
| AUTH-04 | Login wrong password / unknown email | Same 401 message |
| VAL-01 | Create event with empty title, past date, capacity 0, capacity 1.5 | VALIDATION_ERROR with field messages |
| VAL-02 | Search q longer than 100 chars | VALIDATION_ERROR |

### Directory
| ID | Case | Expected |
|---|---|---|
| DIR-01 | Only PUBLISHED + future events listed | Pass |
| DIR-02 | q matches title/description case-insensitively | Pass |
| DIR-03 | Category filter + q combined | Pass |
| DIR-04 | seatsLeft correct with cancelled registrations present | Cancelled not counted |

## Manual QA checklist (run before recording the demo)
- [ ] 360px width: no horizontal scroll, buttons tappable, nav usable
- [ ] Desktop 1280px layout fine
- [ ] Throttle network: skeletons show on directory and dashboard
- [ ] Stop DB / bad URL: error state shows with retry, no stack trace
- [ ] Empty states: no search results, no registrations, organiser with no events, event with no registrations
- [ ] Keyboard: can sign in and register using Tab + Enter
- [ ] Logged-out visit to /organiser redirects to /login
- [ ] Student visit to /organiser shows forbidden page, not organiser UI

## Exit criteria
All cases above pass with `npm test`; CAP-03 passes 5 runs in a row.
