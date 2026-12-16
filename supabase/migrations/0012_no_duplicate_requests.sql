-- HomeTutorsWorld: the same tutor request can't be saved twice, and a phone number can have 3 open requests.
-- Run once in Supabase: SQL Editor > New query > paste all > Run. Running it again does no harm.
-- Requests already saved are not touched. The limits from 0006 stay (5 a day per number, 100 an hour without an account).
-- "Open" means waiting for us: new, contacted, tutor assigned or demo scheduled.
-- To undo it, run the "Request limit" function from 0006 again.

create or replace function public.limit_tutor_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- One at a time per phone number, so a double click can't save two.
  perform pg_advisory_xact_lock(hashtextextended(new.phone, 0));

  -- The website shows "already submitted" when it sees the hint.
  if (select count(*) >= 3
          -- the same class and area, ignoring capitals, spaces and punctuation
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
