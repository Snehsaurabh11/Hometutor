-- HomeTutorsWorld: only the website can count wrong passwords, so a stranger can't lock someone out
-- by calling the function directly.
-- Run once in Supabase AFTER 0010: SQL Editor > New query > paste all > Run. Running it again does no harm.
-- Then store the fingerprint of LOGIN_LOCK_KEY (SETUP.md, "Login lock key"). Until then nothing is counted;
-- signing in still works.
-- To undo it, run 0010 again (that opens the gap again).

begin;

-- Fingerprints (SHA-256) of keys only the website's server knows. Never the keys themselves.
-- RLS on with no policies, and no grants: reachable only through the function below.
create table if not exists public.server_keys (
  name text primary key,
  hash text not null check (hash ~ '^[0-9a-f]{64}$')
);
alter table public.server_keys enable row level security;
revoke all on public.server_keys from anon, authenticated;

-- The old version needed no key.
drop function if exists public.record_login_failure(text);

-- Returns true when this failure locks the account.
create or replace function public.record_login_failure(p_email text, p_key text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  e text := lower(trim(p_email));
  f int;
begin
  if not exists (select 1 from public.server_keys
                 where name = 'login_lock' and hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')) then
    raise exception 'not allowed';
  end if;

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

revoke execute on function public.record_login_failure(text, text) from public;
grant execute on function public.record_login_failure(text, text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
