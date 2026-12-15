-- HomeTutorsWorld: let tutors save a UPI ID.
-- Run once in Supabase: SQL Editor > New query > paste all > Run.
-- The 0004 rule used {2,256}; Postgres allows at most 255 there, so saving any UPI ID failed.
alter table public.tutor_profiles drop constraint tutor_profiles_upi_id_check;
alter table public.tutor_profiles add constraint tutor_profiles_upi_id_check
  check (upi_id ~ '^[A-Za-z0-9._-]{2,255}@[A-Za-z]{2,64}$');
