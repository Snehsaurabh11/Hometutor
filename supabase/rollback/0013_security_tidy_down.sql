-- Undo 0013_security_tidy.sql: restores the policy and the two functions as they were in 0004 / 0012.
-- Run once in Supabase: SQL Editor > New query > paste all > Run.

begin;

-- 1. Back to ownership only (no teacher-role check) on the tutor profile policy.
alter policy "Tutors manage their own profile" on public.tutor_profiles
  with check (tutor_id = (select auth.uid()));

-- 2. respond_to_request without the name flattening (0004 version).
create or replace function public.respond_to_request(p_id bigint, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  who text := (select coalesce(full_name, email) from public.profiles where id = (select auth.uid()));
begin
  if p_accept then
    update public.tutor_requests
    set tutor_response = 'accepted', tutor_responded_at = now(), updated_at = now()
    where id = p_id and assigned_tutor_id = (select auth.uid()) and tutor_response is null;
  else
    update public.tutor_requests
    set tutor_response = 'declined', tutor_responded_at = now(), assigned_tutor_id = null,
        status = 'contacted', updated_at = now(),
        admin_notes = left(concat_ws(E'\n', admin_notes, 'Declined by ' || who || ' on ' || to_char(now() at time zone 'Asia/Kolkata', 'DD Mon YYYY')), 2000)
    where id = p_id and assigned_tutor_id = (select auth.uid()) and tutor_response is null;
  end if;
end;
$$;

-- 3. Hourly cap for visitors without an account back to 100 (0012 version).
create or replace function public.limit_tutor_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.phone, 0));

  if (select count(*) >= 3
          or coalesce(bool_or(
               regexp_replace(lower(need), '[[:space:][:punct:]]+', '', 'g') = regexp_replace(lower(new.need), '[[:space:][:punct:]]+', '', 'g')
               and regexp_replace(lower(area), '[[:space:][:punct:]]+', '', 'g') = regexp_replace(lower(new.area), '[[:space:][:punct:]]+', '', 'g')), false)
      from public.tutor_requests
      where phone = new.phone and status in ('new', 'contacted', 'tutor_assigned', 'demo_scheduled')) then
    raise exception 'too many requests' using hint = 'already submitted';
  end if;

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

commit;

notify pgrst, 'reload schema';
