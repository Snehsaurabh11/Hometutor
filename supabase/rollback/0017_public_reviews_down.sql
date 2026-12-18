-- Undo 0017_public_reviews.sql. Approved reviews stop showing on the website; no review is deleted.
begin;
drop function if exists public.public_reviews();
commit;
notify pgrst, 'reload schema';
