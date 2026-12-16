-- HomeTutorsWorld: 5 wrong passwords now lock an email for 15 minutes instead of 12 hours.
-- Run once in Supabase: SQL Editor > New query > paste all > Run. Running it again does no harm.
-- Only the length of the lock changes; who may call the function stays the same.

create or replace function public.record_login_failure(p_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  e text := lower(trim(p_email));
  f int;
begin
  insert into public.login_attempts as a (email, failures, updated_at)
  values (e, 1, now())
  on conflict (email) do update set
    -- a finished lock, or a quiet 12 hours, starts the count again
    failures = case
      when a.locked_until is not null and a.locked_until <= now() then 1
      when a.locked_until is null and a.updated_at < now() - interval '12 hours' then 1
      else a.failures + 1
    end,
    locked_until = case when a.locked_until > now() then a.locked_until else null end,
    updated_at = now()
  returning failures into f;

  if f >= 5 then
    update public.login_attempts
    set locked_until = now() + interval '15 minutes'
    where email = e and (locked_until is null or locked_until <= now());
    return true;
  end if;
  return false;
end;
$$;

-- Shorten locks that are already running.
update public.login_attempts set locked_until = now() + interval '15 minutes'
where locked_until > now() + interval '15 minutes';
