-- HomeTutorsWorld: parents rate the website from their dashboard. One review per parent.
-- Run once in Supabase AFTER 0014: SQL Editor > New query > paste all > Run.
-- Adds one new table; changes no saved data. To undo it, run supabase/rollback/0015_site_reviews_down.sql.

begin;

-- A review is hidden until the team approves it ('approved'), so nothing appears on the website by itself.
create table public.site_reviews (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  parent_id uuid not null unique default auth.uid() references public.profiles (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 600),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden'))
);

alter table public.site_reviews enable row level security;
create policy "Parents write one review" on public.site_reviews
  for insert to authenticated
  with check (parent_id = (select auth.uid()) and status = 'pending'
              and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'parent'));
create policy "Parents read their own review" on public.site_reviews
  for select to authenticated using (parent_id = (select auth.uid()));
create policy "Admins manage reviews" on public.site_reviews
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.site_reviews from anon, authenticated;
grant select, update, delete on public.site_reviews to authenticated;
grant insert (rating, comment) on public.site_reviews to authenticated;

commit;

notify pgrst, 'reload schema';
