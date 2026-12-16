# HomeTutorsWorld — Project Plan

> Status: **v0.3**: planning only, nothing built yet. Updated with the Tutor T&C and your answers.
> Items marked **[later]** are deliberately left for you to fill in later.

---

## 1. What HomeTutorsWorld is

**HomeTutorsWorld — "The Learning Enhancer"**: a tutoring bureau that connects home tutors with parents and students, and handles the billing between them.

- **Area served:** Delhi, Noida, Greater Noida, Gurgaon, Faridabad, Ghaziabad (NCR). Built so more cities can be added later.
- **Services:**
  1. Home tuitions: long term (more than 1 month) and short term / crash course (up to 1 month)
  2. Online/live tuitions: one-to-one or group
  3. Homework help
- **Coverage:** all subjects and classes, language classes, IIT-JEE, PMT/NEET, hobby classes, competitive exams.
- **Domain:** hometutorsworld.in
- **Email:** contacthometutorsworld.in@gmail.com
- **Phone / WhatsApp:** 8448622209
- **Office:** Delhi
- **Google Business listing (reviews):** https://maps.app.goo.gl/YXnJVTVyuqzcXEcf7
- **Brand:** the official "H" logo mark (from the T&C PDF) is black and white, so we choose the colour palette. Tagline "The Learning Enhancer".
- **Language:** English only for now.
- **Platform:** a mobile-friendly website. No native app for now.

## 2. What we're building

| # | Piece | Who uses it |
|---|---|---|
| 1 | **Landing page**: public marketing site with polished motion effects | Everyone |
| 2 | **Admin dashboard** | HomeTutorsWorld staff |
| 3 | **Parent/student dashboard** | Parents and students |
| 4 | **Teacher dashboard** | Tutors |

All four run in **one web app**: the same login, with each person sent to their own dashboard based on their role.

## 3. Business rules

### 3.1 Money flow
**Parent → HomeTutorsWorld → tutor.** HomeTutorsWorld does all the billing.
- **Collecting from parents:** in month 1, the advance fee is collected **after 3 classes**. From month 2, it's collected on the **1st or 2nd of each month**.
- **Paying tutors:** within **1 week** after the month, course or session ends, minus the service charge. Paid by bank transfer, Google Pay, Paytm or PhonePe.
- **The admin sets the tuition fee** for each tuition.

### 3.2 Service charge
Kept by HomeTutorsWorld, out of the tuition fee:

| Tuition type | Month 1 | Month 2 onwards |
|---|---|---|
| Home tuition, long term (> 1 month) | 40% | 8% |
| Home tuition, short term / crash course (≤ 1 month) | 25% of the total payment | — |
| Online/live, one-to-one | 50% | 15% |
| Online/live, group | **[later]** | **[later]** |
| Homework help | **[later]** | **[later]** |

- Rates are stored in the database (`ServiceChargeRule`), so the admin can fill in the **[later]** rates or change any rate without code changes.
- Short or long term is decided by **what the parent asks for** (up to 1 month = short, more than 1 month = long). This only applies to home tuition.
- If classes stop within a month because of the tutor's teaching, it still **isn't** treated as short term, so the long-term 40% applies.

### 3.3 Parents
- No separate parent T&C for now.
- **No registration fee** for parents.
- **The demo class is free.**
- **Replacement guarantee:** a free replacement tutor, **within one week**.

### 3.4 Tutor registration (from the Tutor T&C)
- **₹300 registration fee**, valid for 1 year **from the date of their first tuition assignment**.
- If no tuition is offered within **1 month** of registration being confirmed, the tutor can ask for the fee back.
- Not refundable once any tuition opportunity has been offered.
- Documents needed: address proof (current and permanent), ID proof, photograph, marksheets/certificates from class 10 up to the highest degree, one reference contact, and accepting the T&C.
- A valid mobile number and personal email are required. Fake profiles get cancelled.

### 3.5 Tutor duties and penalties
- **The admin assigns every match.** Tutors don't browse open requests, but they can accept or decline a tuition they're offered.
- Arrange the **demo/trial class within 24 hours** of getting the tuition details, or tell HomeTutorsWorld immediately.
- Give **5 days' notice** before leaving a tuition. Otherwise **40% of the fee is deducted as a fine**.
- If hired by a client after a gap following the trial class, the tutor must tell HomeTutorsWorld.
- Show ID proof to each new client, and let parents check ID, address and qualifications if they ask.
- It's advised that a parent is at home during classes.
- Keep the profile up to date (phone, email, location, teaching type). Tutors deactivate by calling.
- The tutor is not an employee and is responsible for their own income tax.

**Registration can be cancelled for:** misconduct, long unexplained absence, breaking the rules, being irregular or unpunctual, or **2 failed assignments in a row** (a 3rd chance at admin's discretion).

## 4. Core flow

```
Parent submits a tutor request (landing page or dashboard), no fee
        ↓
Admin reviews → picks a tutor (subject, class, area, mode, gender pref) → sets fee
        ↓
Tutor gets tuition details → accepts / declines
        ↓
Free demo class within 24h → parent feedback (visible to admin only)
        ↓
Confirmed → tuition starts (type: home long/short, online 1:1/group, homework help)
        ↓
After 3 classes: HTW collects month-1 advance from parent
        ↓
Month ends → HTW pays tutor within 1 week (fee − service charge)
        ↓
Month 2+: collect on 1st/2nd → pay tutor (fee − 8% / 15%)
        ↓
Parent unhappy / tutor leaves (5-day notice, else 40% fine) → admin gives a free replacement within 1 week
```

The app works out each payout automatically from the rules above. At first, the admin records collections and payouts by hand.

## 5. Landing page

Sections (first draft):
1. **Hero**: "The Learning Enhancer", "Find a Tutor" and "Become a Tutor" buttons, animated background
2. **Services**: home tuition, online/live tuition
3. **How it works**: animated steps, one track for parents and one for tutors
4. **Subjects and courses**: school classes, languages, IIT-JEE, NEET, hobby classes, competitive exams
5. **Areas served**: an animated NCR map or city list (Delhi, Noida, Greater Noida, Gurgaon, Faridabad, Ghaziabad)
6. **Why us**: verified tutors, free demo class, demo within 24 hours, free replacement within 1 week, billing handled for you
7. **Stats counter** **[later]**: numbers for you to supply, editable from admin
8. **Testimonials**: real Google reviews from the business listing (link above), with a "See all reviews on Google" button. Reviews are copied in by the admin (kept faithful, with name and star rating); automatic sync through the Google Places API is optional later.
9. **For tutors**: benefits plus a "Register as tutor" call to action
10. **FAQ**: accordion
11. **Request form / contact**: 8448622209, WhatsApp button, email
12. **Footer**: Tutor T&C, privacy policy, Delhi office, social links

Motion (Framer Motion + GSAP ScrollTrigger): scroll reveals, staggered cards, smooth scrolling, number counters, hover micro-interactions, an animated hero. Respects the system's "reduce motion" setting.

## 6. Dashboards

### 6.1 Admin
- Overview: new requests, active tuitions, payments due from parents and to tutors, tutors waiting for verification, replacement requests
- **Requests (leads):** list, filter, assign a tutor, set the fee, track status
- **Tutors:** verify documents, mark the ₹300 fee as paid, approve, block or cancel, track failed assignments, apply fines
- **Parents/students:** list and history
- **Tuitions:** active, short or long term, mode, monthly fee, replacements (with the 1-week window)
- **Billing ledger:** parent fees due or collected; tutor payouts due or paid, with the service charge worked out automatically; fines; registration fees and refunds
- **Settings:** service charge rates
- **Content:** testimonials (Google reviews), FAQs, stats on the landing page
- Staff accounts **[later]**

### 6.2 Parent/student
- Post a tutor request (subject, class, mode, area, schedule, short or long term)
- Track the request and see the assigned tutor and their verified documents
- Give feedback on the demo class (visible only to admin)
- Active tuitions: tutor, schedule, class log
- Fees: amount due, payment history, receipts
- Request a replacement (free, within 1 week) or raise a complaint
- Profile: children, classes, address/locality

### 6.3 Teacher
- Register: profile (subjects, classes, areas, modes, experience, availability, expected fee) and document uploads
- Accept the T&C online (replaces the paper signature), with status for the ₹300 fee
- Offered tuitions: details → accept or decline, with a 24-hour demo deadline shown
- Active tuitions and schedule; class log
- Earnings: fee, service charge, net payout, payout status; payout details (bank or UPI)
- "Leave tuition" button that shows the 5-day notice rule
- Ratings and reviews

## 7. Main data (first draft)

`User` (role: admin | parent | teacher) · `ParentProfile` · `Student` · `TeacherProfile` · `TeacherDocument` · `Registration` (₹300 fee, validity, refund) · `Subject` · `Locality` · `TutorRequest` (lead) · `Match` · `Demo` · `Tuition` (type, mode, term, monthly fee) · `ClassLog` · `ParentInvoice/Collection` · `TutorPayout` · `Fine` · `Review` · `Testimonial` · `Complaint/Replacement` · `ServiceChargeRule` · `LoginAttempt`

## 8. Tech stack

- **Next.js (React) + TypeScript**: landing page and all dashboards in one app, good for SEO
- **Tailwind CSS + shadcn/ui**: styling and components
- **Animations:** Framer Motion (main), CSS 3D transforms, inline SVG clay-3D illustrations; GSAP ScrollTrigger only if needed; Spline optional for hero 3D (desktop only, lazy-loaded); no Three.js. See DESIGN.md.
- **Brand colours:** violet + amber (see DESIGN.md)
- **Hosting: Cloudflare** (Next.js runs on Cloudflare Workers through the OpenNext adapter `@opennextjs/cloudflare`); you have an account
- **Supabase**: Postgres database, login (email + password and Google), and private file storage for tutor documents
- **Payments:** recorded by hand at first; Razorpay can come later
- **Notifications:** WhatsApp (WhatsApp Business Cloud API) and email (e.g. Resend)

## 9. Security

1. **Server-side validation on everything.** Every form and API input is checked on the server with Zod schemas, not only in the browser. The database also has row-level security, so each user can only read and change their own data, and admin actions are checked server-side by role.
2. **Passwords are never stored or shown as plain text.** Supabase Auth stores only a **bcrypt hash** (one-way, can't be decrypted). Password fields are always masked. Passwords are never logged, emailed, or returned by any API. Login runs over HTTPS only.
3. **Generic error messages.** Users see messages like "Invalid email or password" or "Something went wrong, please try again". They never see whether an email exists, stack traces or database errors. Details go to server logs only.
4. **Login lockout:** after **5 failed password attempts**, that account is locked for **15 minutes** (changed from 12 hours in December 2026) ("Too many attempts. Try again later or reset your password."). Attempts are counted server-side in a table users can't access.
5. **Forgot password:** a reset link by email that expires after a short time and works only once. The reply is always "If an account exists, we've sent a reset link", so nobody can check which emails are registered.
6. **Tutor documents** are in a private storage bucket. Only that tutor and admins can open them, through short-lived links. Parents see only "verified" status plus what the admin chooses to share.
7. Plus: secure, HTTP-only session cookies; rate limiting on login, sign-up and forms (Cloudflare); security headers (CSP, HSTS); secrets only in environment variables, never in code.

## 10. Build phases

1. **Plan**: this document ✅ (answers received)
2. **Design**: colour palette and type to go with the logo, landing page design ✅
3. **Landing page**: built with motion, plus a working request form and tutor sign-up link ← *in progress (form validates but does not save until phase 4)*
4. **Login and roles**: email/password + Google, lockout, password reset, role-based routing ✅
5. **Admin dashboard**: run the core flow and billing ledger by hand ✅
6. **Teacher dashboard** ✅
7. **Parent dashboard** ✅
8. **Notifications** (WhatsApp + email), with online payments later ← *built; needs the Resend and Meta keys (see SETUP.md)*
9. Testing, security check, launch on hometutorsworld.in, SEO ← *site is ready to deploy; follow the launch steps in SETUP.md*

## 11. Decisions log

- Parent T&C → none for now; no parent registration fee; demo class free
- Replacement → free, within one week
- Fee → set by admin
- Matching → admin assigns; tutors accept or decline
- Group / homework-help rates → **[later]**, editable in admin settings
- Logo → official black-and-white mark from the T&C PDF; we pick the colours
- Contact → Delhi office, 8448622209, contacthometutorsworld.in@gmail.com, hometutorsworld.in
- Testimonials → real Google reviews from the business listing
- Language → English only
- Login → email + password and Google; 5 wrong attempts = 15-minute lock; forgot password
- Database → Supabase; Hosting → Cloudflare
- Notifications → WhatsApp and email
- Mobile → a mobile-friendly website is enough for now
- Payments → recorded by hand first
- Security → server-side validation, hashed passwords, generic errors
