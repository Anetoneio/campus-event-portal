# 09 - Demo Script (screen recording, 4-6 minutes)

Brief requires: event creation, student registration, cancellation, attempted registration for a full event.
Record at 1080p, mic on, one take is fine. Use two browser profiles (or one normal + one incognito).

| # | Time | Action | Say |
|---|---|---|---|
| 1 | 0:00 | Open live URL, show directory | "Responsive directory with search and category filters, seats left per event." |
| 2 | 0:30 | Search "AI", filter Tech, clear | "Filters are URL params so links are shareable." |
| 3 | 0:50 | Shrink window to mobile width | "Same app on mobile." |
| 4 | 1:10 | Sign in as organiser | "Organisers are seeded, not self-service." |
| 5 | 1:20 | Create event with an invalid form first, show field errors, then fix and save as draft | "Server-side Zod validation." |
| 6 | 2:00 | Publish it; show in dashboard | "Drafts are hidden from students until published." |
| 7 | 2:20 | Incognito: sign up new student, open the new event, Register | "Seats left dropped by one." |
| 8 | 3:00 | Register again attempt (button state / error) | "Duplicates blocked in app and by DB unique constraint." |
| 9 | 3:15 | Cancel registration | "Seat is freed immediately." |
| 10 | 3:30 | Open "Hack Night (FULL DEMO)", try Register | "Capacity enforced in a transaction with a row lock." |
| 11 | 4:00 | Organiser: open registration list for the new event | "Organiser sees who registered." |
| 12 | 4:20 | As student, visit /organiser | "Access restrictions enforced server-side." |
| 13 | 4:40 | Terminal: `npm test` showing green incl. concurrency test | "10 simultaneous requests, 3 seats, exactly 3 succeed." |

Before recording: re-seed the prod DB so the full event is full and your demo accounts are clean.
