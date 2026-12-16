# HomeTutorsWorld — Setup

## Run locally

```powershell
npm install
npm run dev
```

Then open http://localhost:3000. Login and dashboards stay switched off until steps 1–5 below are done.

## Connect Supabase (phase 4)

### 1. Create the project
On supabase.com, create a new project. Region: **South Asia (Mumbai)**, which is closest to Delhi NCR. Save the database password in your password manager. The app never needs it.

### 2. Create the tables and security rules
Go to **SQL Editor → New query**, paste all of [`supabase/migrations/0001_auth_roles_lockout.sql`](supabase/migrations/0001_auth_roles_lockout.sql), and click **Run**. Then do the same, one file at a time and in order, with [`0002_profiles_select_grant.sql`](supabase/migrations/0002_profiles_select_grant.sql) [`0003_admin_core.sql`](supabase/migrations/0003_admin_core.sql) [`0004_tutor_dashboard.sql`](supabase/migrations/0004_tutor_dashboard.sql), [`0005_parent_dashboard.sql`](supabase/migrations/0005_parent_dashboard.sql), [`0006_launch_hardening.sql`](supabase/migrations/0006_launch_hardening.sql), [`0007_fix_upi_check.sql`](supabase/migrations/0007_fix_upi_check.sql), [`0008_tutor_form_and_messages.sql`](supabase/migrations/0008_tutor_form_and_messages.sql), [`0009_performance_and_safety.sql`](supabase/migrations/0009_performance_and_safety.sql) (explained in [`docs/database-audit.md`](docs/database-audit.md)), [`0010_shorter_login_lock.sql`](supabase/migrations/0010_shorter_login_lock.sql), [`0011_login_lock_key.sql`](supabase/migrations/0011_login_lock_key.sql) and [`0012_no_duplicate_requests.sql`](supabase/migrations/0012_no_duplicate_requests.sql). Together they create:
- `profiles` with each user's role (parent, teacher, admin), protected by row-level security
- the 5-wrong-passwords → 15-minute lock (`login_attempts`, which no user can read)
- messages between tutors and admins (each tutor sees only their own)
- tutor profiles, payout details and a private `tutor-docs` storage folder for documents (each tutor sees only their own; admins see all)
- admin data: tutor requests, tutor verification, tuitions, billing and service charge rates. Only admins can read these; anyone can submit a request from the website.

### 3. Auth settings (Authentication → …)
- **URL Configuration:** Site URL `http://localhost:3000` (change to `https://hometutorsworld.in` at launch). Redirect URLs: `http://localhost:3000/auth/callback` and `https://hometutorsworld.in/auth/callback`.
- **Sign In / Providers → Email:** keep **Confirm email** on. Minimum password length **8**, password requirements **lowercase, uppercase, digits and symbols**.
- **Sign In / Providers → Google:** turn on. In Google Cloud Console, create an **OAuth client ID (Web)** and add the redirect URI Supabase shows (`https://YOUR-REF.supabase.co/auth/v1/callback`). Paste the client ID and secret into Supabase.
- **Emails:** Supabase's built-in sender only allows a few emails per hour. Before launch, set up custom SMTP (for example Resend with `hometutorsworld.in`).

### 4. Add the keys to the app
Copy `.env.example` to `.env.local` and fill in values from **Project Settings → API**:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the publishable key, or the legacy anon key)

Never put the **service_role / secret** key in this app or in chat. Restart `npm run dev`.

### 5. Make yourself admin
Sign up on the site with your own email and confirm it. Then in the SQL Editor run, with your email:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'YOUR-EMAIL');
```

Nobody can make themselves admin from the website. Sign-up only allows parent or tutor.

## Notifications (phase 8)

Each channel stays off until its values are in `.env.local`. Restart `npm run dev` after changing them. Never paste these keys in chat or commit them.

### Email (Resend)
1. Sign up at resend.com, add the domain `hometutorsworld.in`, and add the DNS records it shows.
2. Create an API key with **Sending access** and set `RESEND_API_KEY` and `EMAIL_FROM`.
   - Before the domain is verified, use `EMAIL_FROM="HomeTutorsWorld <onboarding@resend.dev>"`. Resend then delivers only to your own Resend account's email, so set `ADMIN_NOTIFY_EMAIL` to that.

### WhatsApp (Meta Cloud API)
1. At developers.facebook.com, create a **Business** app and add **WhatsApp**. Meta gives you a free test sender number.
2. On the API setup page, add the number in `ADMIN_NOTIFY_WHATSAPP` as a test recipient and enter the code WhatsApp sends to it.
3. Copy the **Phone number ID** into `WHATSAPP_PHONE_NUMBER_ID` and the access token into `WHATSAPP_TOKEN`. The token on that page is temporary; before launch, make a permanent one with a System User.
4. In WhatsApp Manager, create a message template and set its name as `WHATSAPP_TEMPLATE`. Name `htw_update`, category **Utility**, language **English** (`en`), body:

   ```
   Hello {{1}}, here is an update from HomeTutorsWorld: {{2}} Please visit hometutorsworld.in for details.
   ```

   Sample values: `Asha` and `The tuition Class 8 Maths is confirmed and starts on 5 Jan 2027.` Messages fail until Meta approves it.
5. At launch, replace the test sender with your business number. A number used as the sender can't also receive the admin alerts.

### Who gets what

| When | Who is told |
|---|---|
| New tutor request, demo feedback, support message | Admin |
| Tutor accepts or declines an offer, or gives notice | Admin |
| Admin assigns a tutor, or verifies a tutor | Tutor |
| Status becomes Demo scheduled | Parent |
| Tuition created | Parent and tutor |
| Bill added, parent payment marked paid, support message resolved | Parent |
| Tutor payout marked paid | Tutor |

Parents who used the website form without an account get WhatsApp only. If a message fails, it isn't retried; the error code is in the server log and the dashboards still show everything.

## Launch on hometutorsworld.in (phase 9)

Do these in order.

1. **Database:** run [`0006_launch_hardening.sql`](supabase/migrations/0006_launch_hardening.sql) in Supabase. It fixes demo feedback and limits tutor requests (5 per phone number per day; 100 per hour in total from visitors without an account).
2. **Read the privacy policy** at `/privacy` and correct anything that isn't how you work. Have someone with legal knowledge check it.
3. **Try every role while logged in:** request → assign → accept → demo feedback → tuition → bill → mark paid.
4. **Production settings:** `.env.production.local` overrides `.env.local` for production builds. It needs `NEXT_PUBLIC_SITE_URL=https://hometutorsworld.in`, or login and email links will point to localhost. Add the real notification keys there too, and your real `ADMIN_NOTIFY_WHATSAPP`; otherwise the test values from `.env.local` are used. These values are built into the server code, so never share the `.open-next` folder.
5. **Test the production copy:** `npm run preview`.
6. **Deploy:** `npx wrangler login`, then `npm run deploy`. Deploy again after any change to the code or settings.
7. **Domain:** in Cloudflare, open the `hometutorsworld` Worker → **Settings → Domains & Routes** and add `hometutorsworld.in` as a custom domain. The domain's DNS must be on Cloudflare.
8. **Supabase:** change the Site URL to `https://hometutorsworld.in`, check the redirect URL from step 3 of the Supabase section, and set up custom SMTP.
9. **Rate limiting:** in Cloudflare, go to the domain's **Security** rules and add a rate limiting rule that blocks an IP address sending too many `POST` requests (for example 20 in 10 seconds).
10. **Google:** add the site to Search Console, submit `https://hometutorsworld.in/sitemap.xml`, and put the website link on your Google Business listing.

Known limit: the adapter calls its support for `src/proxy.ts` on Cloudflare experimental. It worked in local testing. After upgrading Next.js or the adapter, run `npm run preview` and check that `/admin` still sends signed-out visitors to `/login`. Each dashboard also checks the role itself, so private pages don't depend on the proxy.

## Login lock key

`LOGIN_LOCK_KEY` in `.env.local` proves to the database that a wrong password was counted by this website. `npm run deploy` takes it along, so Cloudflare needs no extra setting. If the key is missing or wrong, sign-in still works but wrong passwords aren't counted, and the log says "login failure not counted".

To set up a new computer, copy `.env.local` privately. To make a new key:

1. Put a long random value after `LOGIN_LOCK_KEY=` in `.env.local`. To make one: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. Run `node --env-file=.env.local -e "console.log(require('crypto').createHash('sha256').update(process.env.LOGIN_LOCK_KEY).digest('hex'))"`. This prints its fingerprint, which is not secret.
3. In Supabase's SQL Editor, run this with the fingerprint, then deploy:

```sql
insert into public.server_keys (name, hash) values ('login_lock', 'FINGERPRINT')
on conflict (name) do update set hash = excluded.hash;
```

## CAPTCHA (Cloudflare Turnstile)

**Keep this order.** Supabase refuses every password sign-in without a CAPTCHA answer from the moment it is switched on, so the website must be sending answers first.

1. **Make the keys:** Cloudflare dashboard → **Turnstile** → **Add widget**. Mode: Managed. Hostnames: `hometutorsworld.in`, `hometutorsworld.contacthometutorsworld-in.workers.dev` and `localhost`.
2. **Site key** (public): add `NEXT_PUBLIC_TURNSTILE_SITE_KEY=...` to `.env.local`. If `.env.production.local` exists, add it there too.
3. **Deploy** and check that the CAPTCHA shows on `/login`, `/signup` and `/forgot-password`.
4. **Secret key:** in Supabase, open `https://supabase.com/dashboard/project/_/auth/protection`, turn on CAPTCHA protection, choose Turnstile, paste the secret key and save. Never put it in this project or in chat.
5. Sign in on the live site straight away. If it fails, switch the protection off again in Supabase; sign-in works as before at once.

## How login security works
- **Passwords:** Supabase Auth stores only bcrypt hashes. Passwords are never logged, emailed or sent back to the browser, and the fields are always masked.
- **Server-side checks:** every form is validated on the server (Zod). Each dashboard checks the user's role on the server, and the database's row-level security only lets users read their own data (admins can read everyone's).
- **Generic errors:** "Invalid email or password", the same reply whether or not an email is registered, including on sign-up and forgot-password.
- **Lockout:** after 5 wrong passwords, the account is locked for 15 minutes. A successful login or password reset clears the count. The count also restarts after 12 quiet hours.
  - Known limit: the lockout runs in this website's login. Someone calling Supabase's login API directly is limited only by Supabase's own rate limits and, once it is on, the CAPTCHA. On a paid Supabase plan, adding a "password verification" auth hook closes this gap.
  - Because the lock is per email, anyone could lock an account on purpose by typing 5 wrong passwords. They can only do it through the sign-in form (and its CAPTCHA, once on), because counting a wrong password needs `LOGIN_LOCK_KEY`. Google sign-in and forgot-password still works while an account is locked.
- **Links:** after login, the app only redirects to pages on this site, so a crafted link can't send users elsewhere.
