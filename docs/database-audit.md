# Database audit: HomeTutorsWorld (16 December 2026)

**Status: 0008 and 0009 were approved and applied to production on 16 December 2026.** Checked afterwards: all 8 indexes, 12 admin rules, 6 tutor fields and 4 message rules are in place, and the row counts are unchanged.

## Live results (added after the audit)

| Checked | Result |
|---|---|
| Database size | 12 MB, with 8 requests and 4 accounts |
| Reads answered from memory | 99.97% |
| 12 heaviest queries | All from Supabase's own tools, none from the website |
| Tuitions created twice | 0 |
| Tables without row-level security | 0 |

This confirms that the memory warning comes from the server size, not from this project's data or queries.

**Small clean-up for later:** signed-in users hold the TRUNCATE right on at least 3 tables (`profiles`, `tutor_profiles`, `demo_feedback`). The website's API has no way to use it, so it is a tidy-up, not an emergency.

## Short answer

- The memory warning comes mainly from the **size of the server**, not from your tables or queries. The graphs fit Supabase's Nano size (up to 0.5 GB of memory).
- **No SQL file can fix that graph.** If the warning keeps getting worse, the real fix is a bigger server: Micro, with 1 GB.
- The audit did find real problems: security checks that will become very slow as you grow, missing indexes, and three safety problems. `0009_performance_and_safety.sql` fixes the first two and two of the three safety problems. The last one needs your decision.

## What I looked at, and what I couldn't

| Looked at | Not looked at |
|---|---|
| Your two dashboard screenshots (60 minutes) | The live dashboard: it needs your sign-in |
| All 8 SQL files | Live query statistics, settings and real row counts |
| Every database call in the website code | Memory over days or weeks |
| A local copy with 60,000 invented requests and 72,000 bills | |

`docs/database-check.sql` fills most of the right-hand column. It only reads, and shows no personal data.

## 1. What the graphs say

| Graph | Reading | Meaning |
|---|---|---|
| Memory | About 400 MB in total, all in use | About half is "used" and half is cache. Cache is normal: free memory is put to work |
| Swap | About 300 MB, flat | Supabase gives every server 1 GB of swap and fills it with things that are rarely used |
| Disk activity | 1 operation a second, 17 KB/s | If memory were constantly moving to and from disk, I would expect this to be high |
| CPU | 1.15% | Almost idle |
| Connections | 6 to 14 of 60 | No flood of connections |
| Memory commitment | Steady at 1.08 GB of about 1.4 GB, with one spike close to the limit | This counts memory that programs have **reserved**, not used. The spike is the part to watch |

The spike came at about 2:25 am. Website traffic was low then, and the CPU shows small bumps roughly every 10 minutes all hour. That looks like a regular background job on the server, not visitors. I can't prove which job without the live data.

Supabase's guidance: high swap matters when memory is also short. Yours is short because the server is small, so **there is little spare room, but no sign of damage yet**.

## 2. Does anything in the project cause it?

| Suspect | Evidence | Cause of the memory warning? |
|---|---|---|
| Missing indexes | At a small size (300 requests) every query took under 10 ms | No |
| `limit_tutor_requests()` trigger (ChatGPT's main point) | 0.1 ms at a small size, about 10 to 15 ms at 60,000 requests | No. Worth an index, but not the main problem |
| Too many connections | The website uses Supabase's web API and opens no database connections itself | No |
| Repeated calls per page | 3 to 10 per page, no duplicates | No |
| Server size | About 400 MB shared by the database and Supabase's own services | **Yes, most likely** |

## 3. Problems found in the database

### A. The admin check runs once per row (most important for speed)
- **Wrong now:** the security rules call `is_admin()` for every row. On a table of 72,000 bills, that is 72,000 checks to open one page.
- **Change:** the same rule, written so Postgres works it out once per query.
- **Helps because:** see the table below.
- **Security:** the same rules. I compared 80 read and write attempts as admin, tutor, parent and visitor, before and after. The only differences were the two uploads blocked on purpose (C).
- **Existing data:** not touched.

### B. Seven missing indexes
An index is like the index of a book: it finds rows without reading the whole table.

| Index | Used by |
|---|---|
| Requests by parent | Parent home page, admin's parent details |
| Requests by tutor | Tutor home page |
| Requests by phone and time | The limit of 5 requests a day |
| Requests by time | The limit of 100 an hour, and the admin list |
| Tuitions by tutor | Tutor tuitions and earnings |
| Tuitions by parent | Parent tuitions and fees |
| Help messages by parent | Parent help page |

- **Cost:** about 9 MB in total at 60,000 requests, and almost nothing today.
- **Left out on purpose:** indexes no page would use. Each one slows saving a little.
- **Security and existing data:** no effect.

### Measured result (local copy: 60,000 requests, 72,000 bills)

| Page or action | Before | After |
|---|---|---|
| Admin: open requests | 594 ms | 0.3 ms |
| Admin: billing | 757 ms | 38 ms |
| Tutor: earnings | 684 ms | 9 ms |
| Admin: tutors | 98 ms | 3 ms |
| Parent: help messages | 51 ms | 0.4 ms |
| Parent: my requests | 6.7 ms | 0.1 ms |
| Request limit check | 14.5 ms | 0.1 ms |

These are for a future size. **At today's size you will not notice a difference.**

### C. Any account can upload files (security)
- **Wrong now:** any signed-in person, parents included, can put files in the private tutor storage by skipping the website. They can't read anyone else's files, but could fill your storage.
- **Change:** only tutors can upload.
- **Existing data:** files already uploaded stay.

### D. A double click can start a tuition twice (wrong bills)
- **Wrong now:** nothing stops the same request and tutor becoming two active tuitions, each with its own bills.
- **Change:** the database refuses the second one. Replacing a tutor still works.
- **Existing data:** nothing is deleted. If doubles already exist, this step is skipped with a warning.

### E. Anyone can lock anyone out (security, fixed)
- **Was wrong:** five wrong passwords locked an email for 12 hours, so a stranger who knew your admin email could keep you out all day.
- **Done (0010, applied 16 December 2026):** the lock is now 15 minutes.
- **Built, not switched on yet:** a CAPTCHA on the sign-in, sign-up and forgot-password forms. Steps and their order are in `SETUP.md`, "CAPTCHA".
- **Also done (0011, applied 16 December 2026):** wrong passwords can only be counted with a private key that only the website knows. Checked on the live database: calls without it are refused.

## 4. Website code

- **Fixed:** the Tuitions page read every bill ever made to count months. It now reads one per tuition.
- **Fixed earlier today:** the Tutors page listed every tutor's files each time it opened. They now load only on that tutor's profile.
- **Later:** the admin totals add up bills in the website. By default Supabase returns at most 1,000 rows at a time, so the totals would be too low past 1,000 **unpaid** bills.
- **Later:** lists of tutors, parents and tuitions need pages once you pass a few hundred.

## 5. Plan, in order

1. Run `docs/database-check.sql` and share the result (read-only).
2. Run `0008_tutor_form_and_messages.sql`. The new tutor form and messages need it.
3. Run `0009_performance_and_safety.sql`.
4. Switch on the CAPTCHA (E), in the order given in `SETUP.md`.
5. Watch memory commitment for a week. Upgrade if it often passes the orange line, or the site becomes slow or stops answering.

### About the upgrade

| | Nano | Micro |
|---|---|---|
| Memory | Up to 0.5 GB | 1 GB |
| Supabase's compute price | $0 | About $10 a month |

Micro needs a paid plan, which has its own price: check supabase.com/pricing. If you are already on a paid plan, Supabase says Nano **costs the same as Micro**, so upgrade now. Upgrading restarts the database for a short time.

**Not recommended:** restarting only to clear swap (it fills again), or lowering memory settings by hand on such a small server.

## 6. Running it safely

**Before:** on the Free plan, don't count on Supabase having a backup. Export your tables first (Table Editor, export as CSV). Choose a quiet time.

**Run:** paste the whole file in SQL Editor and press Run. It took a quarter of a second at the large test size. It is all or nothing: if any part fails, nothing changes.

**Undo 0009:** run `supabase/rollback/0009_performance_and_safety_down.sql`. Tested: every access right returned exactly to the start.

**Undo 0008:** there is no file on purpose. It only adds columns and one table, and removing them would delete what tutors have saved since.

## 7. Checking that it worked

1. Run `docs/database-check.sql` again. The last two lines should both say `true`.
2. As **admin**: open Requests, Tutors, Parents, Tuitions and Billing. The same people and amounts should be there.
3. As a **tutor**: save the profile, upload a document, send a message, open Earnings.
4. As a **parent**: open requests, tuitions, fees and help. You should see only your own.
5. Send a request from the home page without signing in.
6. After a week, compare the "total time" lines of the check with the first run.

The memory graph will probably look the same. That is expected: see the short answer.

## Sources

- [Memory commitment and other charts](https://supabase.com/docs/guides/telemetry/reports)
- [High swap usage](https://supabase.com/docs/guides/troubleshooting/exhaust-swap)
- [Memory and swap explained](https://supabase.com/docs/guides/troubleshooting/memory-and-swap-usage-explained-aPNgm0)
- [Compute sizes and prices](https://supabase.com/docs/guides/platform/compute-and-disk)
