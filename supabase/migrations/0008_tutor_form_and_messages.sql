-- HomeTutorsWorld: new tutor form fields, and messages between tutors and admin.
-- Run once in Supabase: SQL Editor > New query > paste all > Run. Running it again does no harm.
-- Includes the 0007 fix, so it works whether or not 0007 was run.

-- ── UPI ID rule from 0007 ──────────────────────────────────────────────────────
alter table public.tutor_profiles drop constraint if exists tutor_profiles_upi_id_check;
alter table public.tutor_profiles add constraint tutor_profiles_upi_id_check
  check (upi_id ~ '^[A-Za-z0-9._-]{2,255}@[A-Za-z]{2,64}$');

-- ── New tutor details ──────────────────────────────────────────────────────────
-- The old availability and expected_fee columns stay: the fees in them are per month, not per hour.
alter table public.tutor_profiles
  add column if not exists weekday_from time,
  add column if not exists weekday_to time,
  add column if not exists weekend_from time,
  add column if not exists weekend_to time,
  add column if not exists hourly_fee int check (hourly_fee between 1 and 10000),
  add column if not exists upi_phone text check (upi_phone ~ '^[6-9][0-9]{9}$');

alter table public.tutor_profiles drop constraint if exists tutor_profiles_times_check;
alter table public.tutor_profiles add constraint tutor_profiles_times_check check (
  (weekday_from is null) = (weekday_to is null) and coalesce(weekday_from < weekday_to, true)
  and (weekend_from is null) = (weekend_to is null) and coalesce(weekend_from < weekend_to, true)
);

grant insert (weekday_from, weekday_to, weekend_from, weekend_to, hourly_fee, upi_phone),
      update (weekday_from, weekday_to, weekend_from, weekend_to, hourly_fee, upi_phone)
  on public.tutor_profiles to authenticated;

-- ── Messages: one conversation per tutor, with the admins ──────────────────────
create table if not exists public.tutor_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tutor_id uuid not null references public.profiles (id) on delete cascade,
  from_admin boolean not null,
  body text not null check (char_length(body) between 1 and 1000)
);
create index if not exists tutor_messages_by_tutor on public.tutor_messages (tutor_id, id desc);

alter table public.tutor_messages enable row level security;

drop policy if exists "Tutors read their own messages" on public.tutor_messages;
create policy "Tutors read their own messages" on public.tutor_messages
  for select to authenticated using (tutor_id = (select auth.uid()));
drop policy if exists "Tutors write as themselves" on public.tutor_messages;
create policy "Tutors write as themselves" on public.tutor_messages
  for insert to authenticated
  with check (tutor_id = (select auth.uid()) and not from_admin
              and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'teacher'));
drop policy if exists "Admins read messages" on public.tutor_messages;
create policy "Admins read messages" on public.tutor_messages
  for select to authenticated using (public.is_admin());
drop policy if exists "Admins write to tutors" on public.tutor_messages;
create policy "Admins write to tutors" on public.tutor_messages
  for insert to authenticated with check (public.is_admin() and from_admin);

-- Nobody can change or delete a message after sending it.
revoke all on public.tutor_messages from anon, authenticated;
grant select on public.tutor_messages to authenticated;
grant insert (tutor_id, from_admin, body) on public.tutor_messages to authenticated;

-- Tutors whose latest message has no reply yet. Row-level security applies, so only admins see all of them.
create or replace function public.tutors_waiting()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select m.tutor_id
  from (select distinct on (tutor_id) tutor_id, from_admin from public.tutor_messages order by tutor_id, id desc) m
  where not m.from_admin;
$$;
revoke execute on function public.tutors_waiting() from public, anon;
grant execute on function public.tutors_waiting() to authenticated;

-- Make the new columns visible to the website straight away.
notify pgrst, 'reload schema';
