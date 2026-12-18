-- HomeTutorsWorld: show approved parent reviews on the website.
-- Run once in Supabase AFTER 0016: SQL Editor > New query > paste all > Run.
-- Adds one function; changes no saved data. To undo it, run supabase/rollback/0017_public_reviews_down.sql.

begin;

-- Approved reviews only, with the parent's first name and last initial ("Neha S."), never their email or full name.
create or replace function public.public_reviews()
returns table (id bigint, created_at timestamptz, rating int, comment text, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.created_at, r.rating, r.comment,
         coalesce(nullif(trim(split_part(trim(p.full_name), ' ', 1) || ' ' ||
                  coalesce(left(nullif(regexp_replace(trim(p.full_name), '^\S+\s*', ''), ''), 1) || '.', '')), ''), 'A parent')
  from public.site_reviews r
  left join public.profiles p on p.id = r.parent_id
  where r.status = 'approved'
  order by r.created_at desc
  limit 200;
$$;

revoke execute on function public.public_reviews() from public;
grant execute on function public.public_reviews() to anon, authenticated;

commit;

notify pgrst, 'reload schema';
