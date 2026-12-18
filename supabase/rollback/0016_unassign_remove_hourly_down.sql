-- Undo 0016_unassign_remove_hourly.sql: puts back the 0004/0005 request views and removes the new functions.
-- WARNING: deletes every fee per hour typed on requests. Unassignments and removals already done stay done.
-- Run once in Supabase: SQL Editor > New query > paste all > Run.

begin;
drop function if exists public.admin_remove_tutor(uuid), public.admin_unassign(bigint, bigint);
drop function if exists public.my_requests(), public.my_assigned_requests();
create or replace function public.my_requests()
returns table (id bigint, created_at timestamptz, need text, area text, mode text, term text, timings text,
  status public.request_status, monthly_fee int, tutor_name text, tutor_qualification text,
  tutor_experience int, tutor_verified boolean, feedback_given boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.created_at, r.need, r.area, r.mode, r.term, r.timings, r.status, r.monthly_fee,
         p.full_name, tp.qualification, tp.experience_years, coalesce(d.status = 'verified', false),
         exists (select 1 from public.demo_feedback f where f.request_id = r.id)
  from public.tutor_requests r
  left join public.profiles p on p.id = r.assigned_tutor_id
  left join public.tutor_profiles tp on tp.tutor_id = r.assigned_tutor_id
  left join public.tutor_details d on d.tutor_id = r.assigned_tutor_id
  where r.parent_id = (select auth.uid())
  order by r.created_at desc;
$$;

create or replace function public.my_assigned_requests()
returns table (id bigint, need text, area text, parent_name text, phone text, status public.request_status,
  monthly_fee int, assigned_at timestamptz, tutor_response text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.need, r.area, r.parent_name,
         case when r.tutor_response = 'accepted' then r.phone end,
         r.status, r.monthly_fee, r.assigned_at, r.tutor_response
  from public.tutor_requests r
  where r.assigned_tutor_id = (select auth.uid()) and r.status not in ('closed', 'cancelled')
  order by r.assigned_at desc nulls last;
$$;

revoke execute on function public.my_requests(), public.my_assigned_requests() from public, anon;
grant execute on function public.my_requests(), public.my_assigned_requests() to authenticated;
alter table public.tutor_requests drop column if exists hourly_fee;
commit;

notify pgrst, 'reload schema';
