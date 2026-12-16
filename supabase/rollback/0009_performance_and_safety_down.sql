-- Undoes supabase/migrations/0009_performance_and_safety.sql. No saved data is touched.
-- Only for emergencies: SQL Editor > New query > paste all > Run.

begin;
set local lock_timeout = '5s';

alter policy "Users read their own profile; admins read all" on public.profiles
  using (id = (select auth.uid()) or public.is_admin());
alter policy "Admins manage tutor details" on public.tutor_details using (public.is_admin()) with check (public.is_admin());
alter policy "Admins manage requests" on public.tutor_requests using (public.is_admin()) with check (public.is_admin());
alter policy "Admins manage tuitions" on public.tuitions using (public.is_admin()) with check (public.is_admin());
alter policy "Admins manage rates" on public.service_charge_rules using (public.is_admin()) with check (public.is_admin());
alter policy "Admins manage billing" on public.billing_entries using (public.is_admin()) with check (public.is_admin());
alter policy "Admins read tutor profiles" on public.tutor_profiles using (public.is_admin());
alter policy "Admins read feedback" on public.demo_feedback using (public.is_admin());
alter policy "Admins manage tickets" on public.support_tickets using (public.is_admin()) with check (public.is_admin());
alter policy "Admins read messages" on public.tutor_messages using (public.is_admin());
alter policy "Admins write to tutors" on public.tutor_messages with check (public.is_admin() and from_admin);
alter policy "Admins read all tutor documents" on storage.objects using (bucket_id = 'tutor-docs' and public.is_admin());
alter policy "Tutors read their own billing" on public.billing_entries
  using (exists (select 1 from public.tuitions t where t.id = tuition_id and t.tutor_id = (select auth.uid())));
alter policy "Tutors upload to their own folder" on storage.objects
  with check (bucket_id = 'tutor-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop index if exists public.tutor_requests_by_parent, public.tutor_requests_by_tutor, public.tutor_requests_by_phone,
  public.tutor_requests_by_time, public.tuitions_by_tutor, public.tuitions_by_parent, public.support_tickets_by_parent,
  public.tuitions_one_active_per_request;

commit;
