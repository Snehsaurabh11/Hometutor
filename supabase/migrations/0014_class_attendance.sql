-- HomeTutorsWorld: hourly fees, class attendance with a parent OTP, admin override, and tutor earnings per class.
-- Run once in Supabase AFTER 0013: SQL Editor > New query > paste all > Run.
-- Adds new tables and columns only; changes no saved data. Runs as one step: if any part fails, nothing changes.
-- Then deploy the Edge Function in supabase/functions/attendance (see docs/attendance.md).
-- To undo it, run supabase/rollback/0014_class_attendance_down.sql.

begin;
set local lock_timeout = '5s';

-- ── 1. Hourly fees on a tuition ────────────────────────────────────────────────
-- A tuition with an hourly rate is billed per class from attendance; one without keeps the monthly bill as before.
alter table public.tuitions
  add column if not exists hourly_rate int check (hourly_rate between 1 and 10000),
  add column if not exists class_hours numeric(3, 1) not null default 1 check (class_hours between 0.5 and 6),
  add column if not exists days_per_week int check (days_per_week between 1 and 7);

-- ── 2. Classes ─────────────────────────────────────────────────────────────────
-- One row per tuition per day. "arrived": the tutor pressed I've Arrived; "verified": attendance counts.
create table public.class_sessions (
  id bigint generated always as identity primary key,
  tuition_id bigint not null references public.tuitions (id) on delete restrict,
  class_date date not null,
  arrived_at timestamptz,
  status text not null default 'arrived' check (status in ('arrived', 'verified')),
  method text check (method in ('otp', 'admin')),
  verified_at timestamptz,
  verified_by uuid references public.profiles (id) on delete set null,
  override_reason text check (char_length(override_reason) between 5 and 500),
  unique (tuition_id, class_date),
  check ((status = 'verified') = (method is not null and verified_at is not null)),
  check ((method = 'admin') = (override_reason is not null))
);

-- The current code for a class. Only the Edge Function (service role) reads or writes it:
-- it holds a keyed hash of the code, and an encrypted copy so the parent can be shown it. Never the code itself.
create table public.attendance_otps (
  session_id bigint primary key references public.class_sessions (id) on delete cascade,
  otp_hash text not null check (char_length(otp_hash) between 32 and 200),
  otp_box text not null check (char_length(otp_box) between 20 and 400),
  expires_at timestamptz not null,
  attempts int not null default 0 check (attempts between 0 and 5),
  issued int not null default 1 check (issued between 1 and 5),
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- The fee credited for each verified class. One per class, ever: that is what stops double pay.
create table public.attendance_credits (
  id bigint generated always as identity primary key,
  session_id bigint not null unique references public.class_sessions (id) on delete restrict,
  billing_entry_id bigint not null references public.billing_entries (id) on delete restrict,
  hourly_rate int not null,
  class_hours numeric(3, 1) not null,
  fee int not null check (fee >= 0),
  service_pct numeric(5, 2) not null,
  service_charge int not null check (service_charge >= 0),
  tutor_payout int not null check (tutor_payout >= 0),
  created_at timestamptz not null default now()
);

-- Permanent record of every manual approval. No foreign keys, so nothing deleted elsewhere can remove a line.
create table public.attendance_overrides (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id bigint not null,
  tuition_id bigint not null,
  class_date date not null,
  admin_id uuid not null,
  tutor_id uuid not null,
  parent_id uuid,
  student_label text not null,
  reason text not null check (char_length(reason) between 5 and 500)
);

create or replace function public.forbid_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'this record is permanent';
end;
$$;
create trigger attendance_overrides_permanent before update or delete on public.attendance_overrides
  for each row execute function public.forbid_change();
create trigger attendance_credits_permanent before update or delete on public.attendance_credits
  for each row execute function public.forbid_change();

create index class_sessions_by_date on public.class_sessions (class_date desc);

-- ── 3. Row-level security ──────────────────────────────────────────────────────
-- Admins read everything; tutors and parents read through the functions below; nobody writes directly.
alter table public.class_sessions enable row level security;
alter table public.attendance_otps enable row level security;
alter table public.attendance_credits enable row level security;
alter table public.attendance_overrides enable row level security;

create policy "Admins read classes" on public.class_sessions for select to authenticated using ((select public.is_admin()));
create policy "Admins read credits" on public.attendance_credits for select to authenticated using ((select public.is_admin()));
create policy "Admins read overrides" on public.attendance_overrides for select to authenticated using ((select public.is_admin()));
-- attendance_otps: no policy at all, so no signed-in user can read it, admins included.

revoke all on public.class_sessions, public.attendance_otps, public.attendance_credits, public.attendance_overrides from anon, authenticated;
grant select on public.class_sessions, public.attendance_credits, public.attendance_overrides to authenticated;

-- ── 4. Earnings: add one class to the tutor's bill for that month ──────────────
-- Same rules as a monthly bill: month 1 uses the first-month rate, later months the later rate.
-- Called only inside the functions below, in the same transaction as the attendance.
create or replace function public.credit_class(p_session bigint)
returns void
language plpgsql
set search_path = ''
as $$
declare
  s public.class_sessions;
  t public.tuitions;
  b public.billing_entries;
  r public.service_charge_rules;
  label text;
  class_fee int;
  pct numeric;
  month_no int;
begin
  select * into s from public.class_sessions where id = p_session;
  if s.status is distinct from 'verified' then return; end if;
  -- One credit at a time per tuition, so two classes can't both open the same month.
  select * into t from public.tuitions where id = s.tuition_id for update;
  if t.hourly_rate is null then return; end if;  -- monthly tuition: billed by admin as before
  if exists (select 1 from public.attendance_credits where session_id = p_session) then return; end if;

  class_fee := round(t.hourly_rate * t.class_hours);
  label := to_char(s.class_date, 'Mon YYYY');
  select * into r from public.service_charge_rules where type = t.type;

  select * into b from public.billing_entries where tuition_id = t.id and period_label = label for update;
  if not found then
    select coalesce(max(month_number), 0) + 1 into month_no from public.billing_entries where tuition_id = t.id;
    -- shortcut: a type with no rate set (group, homework) is credited at 0% until the admin sets one in Settings.
    pct := coalesce(case when month_no = 1 then r.first_month_pct else r.later_month_pct end, r.first_month_pct, 0);
    insert into public.billing_entries (tuition_id, month_number, period_label, fee, service_pct, service_charge, fine, tutor_payout)
    values (t.id, month_no, label, class_fee, pct, round(class_fee * pct / 100), 0, class_fee - round(class_fee * pct / 100))
    returning * into b;
  else
    pct := b.service_pct;
    update public.billing_entries
    set fee = b.fee + class_fee,
        service_charge = round((b.fee + class_fee) * pct / 100),
        tutor_payout = b.fee + class_fee - round((b.fee + class_fee) * pct / 100) - b.fine
    where id = b.id;
  end if;

  insert into public.attendance_credits (session_id, billing_entry_id, hourly_rate, class_hours, fee, service_pct, service_charge, tutor_payout)
  values (p_session, b.id, t.hourly_rate, t.class_hours, class_fee, pct, round(class_fee * pct / 100), class_fee - round(class_fee * pct / 100));
end;
$$;
revoke execute on function public.credit_class(bigint) from public, anon, authenticated;

-- ── 5. OTP steps: only the Edge Function may call these (service role) ─────────
-- It checks who the user is from their login token, then passes their id in.

-- Tutor pressed I've Arrived: today's class for their active tuition. Returns the class id.
create or replace function public.att_open(p_tutor uuid, p_tuition bigint)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  sid bigint;
  st text;
begin
  if not exists (select 1 from public.tuitions
                 where id = p_tuition and tutor_id = p_tutor and status = 'active'
                   and parent_id is not null and start_date <= today) then
    raise exception 'not_your_class';
  end if;
  insert into public.class_sessions (tuition_id, class_date, arrived_at) values (p_tuition, today, now())
  on conflict (tuition_id, class_date) do nothing;
  select id, status into sid, st from public.class_sessions where tuition_id = p_tuition and class_date = today for update;
  if st = 'verified' then raise exception 'already_verified'; end if;
  update public.class_sessions set arrived_at = now() where id = sid;
  return sid;
end;
$$;

-- Stores a new code for the class: 5 minutes, 5 tries, at most 5 codes a class.
create or replace function public.att_set_otp(p_session bigint, p_hash text, p_box text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  exp timestamptz;
begin
  if not exists (select 1 from public.class_sessions where id = p_session and status = 'arrived') then
    raise exception 'already_verified';
  end if;
  insert into public.attendance_otps (session_id, otp_hash, otp_box, expires_at)
  values (p_session, p_hash, p_box, now() + interval '5 minutes')
  on conflict (session_id) do update
    set otp_hash = excluded.otp_hash, otp_box = excluded.otp_box, expires_at = excluded.expires_at,
        attempts = 0, used_at = null, issued = public.attendance_otps.issued + 1, created_at = now()
    where public.attendance_otps.issued < 5
  returning expires_at into exp;
  if exp is null then raise exception 'too_many_codes'; end if;
  return exp;
end;
$$;

-- Codes waiting for this parent: only for their own tuitions, only while usable.
create or replace function public.att_parent_codes(p_parent uuid)
returns table (session_id bigint, student_label text, tutor_name text, otp_box text, expires_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, t.student_label, p.full_name, o.otp_box, o.expires_at
  from public.attendance_otps o
  join public.class_sessions s on s.id = o.session_id
  join public.tuitions t on t.id = s.tuition_id
  left join public.profiles p on p.id = t.tutor_id
  where t.parent_id = p_parent and s.status = 'arrived'
    and o.used_at is null and o.attempts < 5 and o.expires_at > now();
$$;

-- Tutor typed a code. Checks and records it in one step, so two quick tries can't both slip through.
-- Returns ok | wrong:<tries left> | expired | locked | used | no_code.
create or replace function public.att_check(p_tutor uuid, p_session bigint, p_hash text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.attendance_otps;
  st text;
begin
  select s.status into st from public.class_sessions s join public.tuitions t on t.id = s.tuition_id
  where s.id = p_session and t.tutor_id = p_tutor
  for update of s;
  if st is null then raise exception 'not_your_class'; end if;
  if st = 'verified' then return 'used'; end if;

  select * into o from public.attendance_otps where session_id = p_session for update;
  if not found then return 'no_code'; end if;
  if o.used_at is not null then return 'used'; end if;
  if o.attempts >= 5 then return 'locked'; end if;
  if o.expires_at <= now() then return 'expired'; end if;

  if o.otp_hash = p_hash then
    update public.attendance_otps set used_at = now() where session_id = p_session;
    update public.class_sessions set status = 'verified', method = 'otp', verified_at = now() where id = p_session;
    perform public.credit_class(p_session);
    return 'ok';
  end if;
  update public.attendance_otps set attempts = attempts + 1 where session_id = p_session;
  return case when o.attempts + 1 >= 5 then 'locked' else 'wrong:' || (4 - o.attempts) end;
end;
$$;

revoke execute on function public.att_open(uuid, bigint), public.att_set_otp(bigint, text, text),
  public.att_parent_codes(uuid), public.att_check(uuid, bigint, text) from public, anon, authenticated;
grant execute on function public.att_open(uuid, bigint), public.att_set_otp(bigint, text, text),
  public.att_parent_codes(uuid), public.att_check(uuid, bigint, text) to service_role;

-- ── 6. What tutors, parents and admins may see or do ──────────────────────────
-- Classes of the last 62 days for the signed-in tutor or parent. The parent sees the fee, the tutor their share.
create or replace function public.my_classes()
returns table (id bigint, tuition_id bigint, student_label text, class_date date, status text, method text,
  arrived_at timestamptz, verified_at timestamptz, fee int, tutor_payout int)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.tuition_id, t.student_label, s.class_date, s.status, s.method, s.arrived_at, s.verified_at,
         c.fee, case when t.tutor_id = (select auth.uid()) then c.tutor_payout end
  from public.class_sessions s
  join public.tuitions t on t.id = s.tuition_id
  left join public.attendance_credits c on c.session_id = s.id
  where (t.tutor_id = (select auth.uid()) or t.parent_id = (select auth.uid()))
    and s.class_date > (now() at time zone 'Asia/Kolkata')::date - 62
  order by s.class_date desc, s.id desc;
$$;

-- Admin marks a class as held without a code. The reason is required and kept for ever.
create or replace function public.admin_mark_attendance(p_tuition bigint, p_date date, p_reason text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tuitions;
  sid bigint;
  st text;
  why text := left(regexp_replace(trim(coalesce(p_reason, '')), '\s+', ' ', 'g'), 500);
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if char_length(why) < 5 then raise exception 'reason_required'; end if;
  select * into t from public.tuitions where id = p_tuition;
  if not found or t.status = 'ended' then raise exception 'no_such_tuition'; end if;
  if p_date is null or p_date < t.start_date or p_date > (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'bad_date';
  end if;

  insert into public.class_sessions (tuition_id, class_date) values (p_tuition, p_date)
  on conflict (tuition_id, class_date) do nothing;
  select id, status into sid, st from public.class_sessions where tuition_id = p_tuition and class_date = p_date for update;
  if st = 'verified' then raise exception 'already_verified'; end if;

  update public.class_sessions
  set status = 'verified', method = 'admin', verified_at = now(), verified_by = (select auth.uid()), override_reason = why
  where id = sid;
  update public.attendance_otps set used_at = now() where session_id = sid and used_at is null;
  insert into public.attendance_overrides (session_id, tuition_id, class_date, admin_id, tutor_id, parent_id, student_label, reason)
  values (sid, p_tuition, p_date, (select auth.uid()), t.tutor_id, t.parent_id, t.student_label, why);
  perform public.credit_class(sid);
  return sid;
end;
$$;

-- Attendance and the money it made, for the admin page.
create or replace function public.admin_attendance(p_days int default 62)
returns table (id bigint, tuition_id bigint, student_label text, tutor_name text, class_date date, status text,
  method text, arrived_at timestamptz, verified_at timestamptz, verified_by_name text, override_reason text,
  fee int, service_charge int, tutor_payout int, period_label text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
  select s.id, s.tuition_id, t.student_label, coalesce(tp.full_name, tp.email), s.class_date, s.status, s.method,
         s.arrived_at, s.verified_at, coalesce(ap.full_name, ap.email), s.override_reason,
         c.fee, c.service_charge, c.tutor_payout, b.period_label
  from public.class_sessions s
  join public.tuitions t on t.id = s.tuition_id
  left join public.profiles tp on tp.id = t.tutor_id
  left join public.profiles ap on ap.id = s.verified_by
  left join public.attendance_credits c on c.session_id = s.id
  left join public.billing_entries b on b.id = c.billing_entry_id
  where s.class_date > (now() at time zone 'Asia/Kolkata')::date - least(greatest(p_days, 1), 400)
  order by s.class_date desc, s.id desc;
end;
$$;

revoke execute on function public.my_classes(), public.admin_mark_attendance(bigint, date, text), public.admin_attendance(int) from public, anon;
grant execute on function public.my_classes(), public.admin_mark_attendance(bigint, date, text), public.admin_attendance(int) to authenticated;

commit;

notify pgrst, 'reload schema';
