-- HomeTutorsWorld: three small security tidy-ups found in the security review.
-- Run once in Supabase AFTER 0012: SQL Editor > New query > paste all > Run. Running it again does no harm.
-- Changes no saved data. Everything runs as one step: if any part fails, nothing is changed.
-- To undo it, run supabase/rollback/0013_security_tidy_down.sql.

begin;

-- ── 1. Only teachers can create a tutor profile ───────────────────────────────
-- Before: any signed-in account (a parent or a not-yet-chosen account) could create a
-- tutor profile row for itself, incl. bank fields. It gained nothing, but left stray rows
-- an admin might see. Same rule the document-upload policy already uses (0009).
alter policy "Tutors manage their own profile" on public.tutor_profiles
  with check (tutor_id = (select auth.uid())
              and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'teacher'));

-- ── 2. A tutor's name can't forge lines in the admin notes ─────────────────────
-- When a tutor declines a job we add "Declined by <name> on <date>" to the admin notes.
-- A name with line breaks could fake extra note lines, so flatten it to one line first.
create or replace function public.respond_to_request(p_id bigint, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  who text := left(regexp_replace(
                trim(coalesce((select full_name from public.profiles where id = (select auth.uid())),
                              (select email from public.profiles where id = (select auth.uid())))),
                '\s+', ' ', 'g'), 80);
begin
  if p_accept then
    update public.tutor_requests
    set tutor_response = 'accepted', tutor_responded_at = now(), updated_at = now()
    where id = p_id and assigned_tutor_id = (select auth.uid()) and tutor_response is null;
  else
    -- declining hands the request back to admin, with a note of who declined
    update public.tutor_requests
    set tutor_response = 'declined', tutor_responded_at = now(), assigned_tutor_id = null,
        status = 'contacted', updated_at = now(),
        admin_notes = left(concat_ws(E'\n', admin_notes, 'Declined by ' || who || ' on ' || to_char(now() at time zone 'Asia/Kolkata', 'DD Mon YYYY')), 2000)
    where id = p_id and assigned_tutor_id = (select auth.uid()) and tutor_response is null;
  end if;
end;
$$;

-- ── 3. Fewer junk leads straight to the database ───────────────────────────────
-- The public key lets a spammer post leads to the database without the website or its
-- CAPTCHA. They can read nothing, but could clutter the requests list. This lowers the
-- cap for visitors without an account from 100 to 20 per hour. Signed-in parents are not
-- affected; the 5-a-day-per-number limit and the duplicate check are unchanged.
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
              where parent_id is null and created_at > now() - interval '1 hour') >= 20) then
    raise exception 'too many requests';
  end if;
  return new;
end;
$$;

commit;

notify pgrst, 'reload schema';
