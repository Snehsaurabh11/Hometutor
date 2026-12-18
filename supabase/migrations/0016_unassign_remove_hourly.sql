-- HomeTutorsWorld: fee per hour on requests, unassigning a tutor, and removing a tutor.
-- Run once in Supabase AFTER 0015: SQL Editor > New query > paste all > Run.
-- Adds one column and replaces/adds functions; changes no saved data. Runs as one step: if any part fails, nothing changes.
-- To undo it, run supabase/rollback/0016_unassign_remove_hourly_down.sql.

begin;
set local lock_timeout = '5s';

-- ── 1. The fee agreed on a request is now per hour ─────────────────────────────
-- monthly_fee stays for older requests; the website shows it only when there's no hourly fee.
alter table public.tutor_requests
  add column if not exists hourly_fee int check (hourly_fee between 1 and 10000);

-- The parent's and the tutor's views of a request now include it. (Changing what a function
-- returns needs drop + create; the website calls these by name, so nothing else changes.)
drop function if exists public.my_requests();
create function public.my_requests()
returns table (id bigint, created_at timestamptz, need text, area text, mode text, term text, timings text,
  status public.request_status, monthly_fee int, hourly_fee int, tutor_name text, tutor_qualification text,
  tutor_experience int, tutor_verified boolean, feedback_given boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.created_at, r.need, r.area, r.mode, r.term, r.timings, r.status, r.monthly_fee, r.hourly_fee,
         p.full_name, tp.qualification, tp.experience_years, coalesce(d.status = 'verified', false),
         exists (select 1 from public.demo_feedback f where f.request_id = r.id)
  from public.tutor_requests r
  left join public.profiles p on p.id = r.assigned_tutor_id
  left join public.tutor_profiles tp on tp.tutor_id = r.assigned_tutor_id
  left join public.tutor_details d on d.tutor_id = r.assigned_tutor_id
  where r.parent_id = (select auth.uid())
  order by r.created_at desc;
$$;

drop function if exists public.my_assigned_requests();
create function public.my_assigned_requests()
returns table (id bigint, need text, area text, parent_name text, phone text, status public.request_status,
  monthly_fee int, hourly_fee int, assigned_at timestamptz, tutor_response text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.need, r.area, r.parent_name,
         case when r.tutor_response = 'accepted' then r.phone end,
         r.status, r.monthly_fee, r.hourly_fee, r.assigned_at, r.tutor_response
  from public.tutor_requests r
  where r.assigned_tutor_id = (select auth.uid()) and r.status not in ('closed', 'cancelled')
  order by r.assigned_at desc nulls last;
$$;

-- ── 2. Unassign: take the tutor off a request (and end its running tuition) ────
-- Pass the request, or a tuition. The request goes back to "Contacted" so a new tutor can be assigned.
-- Past classes, bills and attendance stay as they are.
create or replace function public.admin_unassign(p_request bigint default null, p_tuition bigint default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  req bigint := p_request;
  note text := 'Tutor unassigned on ' || to_char(now() at time zone 'Asia/Kolkata', 'DD Mon YYYY');
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_tuition is not null then
    update public.tuitions set status = 'ended' where id = p_tuition and status <> 'ended' returning request_id into req;
    if req is null then select request_id into req from public.tuitions where id = p_tuition; end if;
  end if;
  if req is null then return; end if;

  update public.tuitions set status = 'ended' where request_id = req and status <> 'ended';
  update public.tutor_requests
  set assigned_tutor_id = null, assigned_at = null, tutor_response = null, tutor_responded_at = null,
      status = case when status in ('closed', 'cancelled') then status else 'contacted' end,
      admin_notes = left(concat_ws(E'\n', admin_notes, note), 2000), updated_at = now()
  where id = req and assigned_tutor_id is not null;
  -- A code waiting at the parent's door for an ended tuition is no use any more.
  update public.attendance_otps o set used_at = now()
  from public.class_sessions s join public.tuitions t on t.id = s.tuition_id
  where o.session_id = s.id and o.used_at is null and t.request_id = req;
end;
$$;

-- ── 3. Remove a tutor: off every request and tuition, registration cancelled ──
-- The login and the money records stay (bills and payouts must add up); the tutor can no longer
-- use the tutor dashboard or be assigned. Setting the status back to Verified lets them back in.
create or replace function public.admin_remove_tutor(p_tutor uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if not exists (select 1 from public.profiles where id = p_tutor and role = 'teacher') then raise exception 'not_a_tutor'; end if;

  for r in select id from public.tutor_requests where assigned_tutor_id = p_tutor loop
    perform public.admin_unassign(r.id, null);
  end loop;
  for r in select id from public.tuitions where tutor_id = p_tutor and status <> 'ended' loop
    perform public.admin_unassign(null, r.id);
  end loop;
  insert into public.tutor_details (tutor_id, status, updated_at) values (p_tutor, 'cancelled', now())
  on conflict (tutor_id) do update set status = 'cancelled', updated_at = now();
end;
$$;

revoke execute on function public.my_requests(), public.my_assigned_requests(),
  public.admin_unassign(bigint, bigint), public.admin_remove_tutor(uuid) from public, anon;
grant execute on function public.my_requests(), public.my_assigned_requests(),
  public.admin_unassign(bigint, bigint), public.admin_remove_tutor(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
