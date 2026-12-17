-- Undo 0015_site_reviews.sql. WARNING: deletes every review parents have written.
begin;
drop table if exists public.site_reviews;
commit;
notify pgrst, 'reload schema';
