# Class attendance with a parent code

## How it works

1. The tutor opens **My tuitions** and presses **I've Arrived**.
2. The Edge Function `attendance` makes a random 6-digit code. The database keeps only an HMAC of it (to check it) and an AES-GCM copy (so the parent can be shown it). Both are keyed with `ATTENDANCE_OTP_SECRET`, so a database leak gives away neither the code nor a way to guess it.
3. The code appears at the top of the parent's **Home** within 10 seconds. Only the parent on that tuition sees it.
4. The tutor types the code. The database checks it and marks the class **verified** in one step.
5. For a tuition with a fee per hour, the class fee (rate × hours) goes onto that month's bill: `billing_entries`, with the same service charge rules as before. A tuition with a fixed monthly fee keeps the monthly bill as before. Its classes are still recorded.

**Rules, all enforced in the database:**
- A code lasts 5 minutes.
- After 5 wrong tries the code is blocked.
- A code works only once.
- There are at most 5 codes per class.
- There is one class per tuition per day.
- Only the tuition's own tutor can open or check a code.
- `attendance_credits.session_id` is unique, so a class can never be paid twice.

**Admin override (Admin › Attendance):**
- Mark a class present without a code. A reason is required.
- The class is stored as `method = 'admin'` ("Admin verified · code bypassed").
- The admin, tutor, parent, tuition, date and reason are written to `attendance_overrides`. That table cannot be updated or deleted, even by admins.
- Overriding a class that is already verified is refused.

## Files

| What | Where |
|---|---|
| Tables, RLS, database functions | `supabase/migrations/0014_class_attendance.sql` (undo: `supabase/rollback/0014_class_attendance_down.sql`) |
| Parent reviews of the website | `supabase/migrations/0015_site_reviews.sql` |
| Edge Function | `supabase/functions/attendance/index.ts` and `handler.ts` |
| Tutor screen | `src/app/teacher/tuitions/page.tsx`, actions in `src/app/teacher/actions.ts` |
| Parent screen | `src/app/parent/page.tsx`, `src/components/parent/*` |
| Admin screen | `src/app/admin/attendance/page.tsx`; hourly fee fields in Requests › Start the tuition and in Tuitions |

## Who can do what

| Table or function | Parent | Tutor | Admin | Edge Function (service role) |
|---|---|---|---|---|
| `attendance_otps` (codes) | no | no | no | read and write |
| `class_sessions`, `attendance_credits`, `attendance_overrides` | through `my_classes()` | through `my_classes()` | read | — |
| `att_open`, `att_set_otp`, `att_parent_codes`, `att_check` | no | no | no | yes |
| `admin_mark_attendance`, `admin_attendance` | no | no | yes | — |

## Going live (in this order)

1. In Supabase › SQL Editor, run `0014_class_attendance.sql`, then `0015_site_reviews.sql`.
2. Make the secret. It must be at least 32 characters; 48 random characters is good. One way to make it:
   ```
   node -e "console.log(require('crypto').randomBytes(36).toString('base64url'))"
   ```
   Store it only in Supabase, never in this repository:
   ```
   npx supabase secrets set ATTENDANCE_OTP_SECRET=<the value> --project-ref <project ref>
   ```
3. Deploy the function. Leave out the gateway JWT check, because `handler.ts` checks the login token itself:
   ```
   npx supabase functions deploy attendance --no-verify-jwt --project-ref <project ref>
   ```
   Supabase gives the function `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` by itself.
4. Deploy the website (`npm run deploy`). The website needs no new environment variables.
5. For each tuition you want billed by class, set the fee per hour in Admin › Tuitions. Don't also press **Add bill** for those tuitions; the page hides that button for them.

If the secret is changed, codes that were already sent stop working. The tutor presses **Get a new code**.

## Tests

- `npm test`: the code maths (6 digits, hash, sealed copy) and the hourly fee maths.
- The full flow was run against real Postgres (PGlite) with every migration. This covered:
  - wrong, expired, blocked and reused codes
  - the 5-codes-per-class limit
  - other tutors and parents
  - direct database calls
  - admin override and its permanent log
  - crediting a class twice
  - monthly-fee tuitions
  - one review per parent
