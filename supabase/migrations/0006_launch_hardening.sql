-- HomeTutorsWorld phase 9: demo feedback fix and a limit on tutor requests.
-- Run once in Supabase: SQL Editor > New query > paste all > Run.

-- ── Demo feedback ──────────────────────────────────────────────────────────────
-- The 0005 policy looked up tutor_requests as the parent, who may not read that table,
-- so every parent's feedback was refused. This checks ownership without opening the table.
create or replace function public.can_give_feedback(p_request bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tutor_requests r
    where r.id = p_request and r.parent_id = (select auth.uid()) and r.assigned_tutor_id is not null
  );
$$;

revoke execute on function public.can_give_feedback(bigint) from public, anon;
grant execute on function public.can_give_feedback(bigint) to authenticated;

drop policy "Parents give feedback on their own requests" on public.demo_feedback;
create policy "Parents give feedback on their own requests" on public.demo_feedback
  for insert to authenticated
  with check (parent_id = (select auth.uid()) and public.can_give_feedback(request_id));

-- ── Request limit ──────────────────────────────────────────────────────────────
-- In the database because the public key also allows requests that skip the website.
-- 5 per phone number per day, and 100 per hour in total from visitors without an account.
create or replace function public.limit_tutor_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.tutor_requests
      where phone = new.phone and created_at > now() - interval '1 day') >= 5
     or (new.parent_id is null
         and (select count(*) from public.tutor_requests
              where parent_id is null and created_at > now() - interval '1 hour') >= 100) then
    raise exception 'too many requests';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_tutor_requests() from public, anon, authenticated;

create trigger tutor_requests_limit
  before insert on public.tutor_requests
  for each row execute function public.limit_tutor_requests();
