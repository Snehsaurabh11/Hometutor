-- HomeTutorsWorld: faster security checks, the indexes the pages need, and two safety rules.
-- Read docs/database-audit.md first. Run once in Supabase AFTER 0008: SQL Editor > New query > paste all > Run.
-- Changes no saved data. Everything runs as one step: if any part fails, nothing is changed.
-- To undo it, run supabase/rollback/0009_performance_and_safety_down.sql.

begin;
-- Don't queue behind a long-running task: give up after 5 seconds and change nothing.
set local lock_timeout = '5s';

-- ── 1. Check "is this an admin?" once per query, not once per row ──────────────
-- Same rules as before. "(select ...)" lets Postgres work the answer out once and reuse it.
alter policy "Users read their own profile; admins read all" on public.profiles
  using (id = (select auth.uid()) or (select public.is_admin()));
alter policy "Admins manage tutor details" on public.tutor_details
  using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "Admins manage requests" on public.tutor_requests
  using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "Admins manage tuitions" on public.tuitions
  using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "Admins manage rates" on public.service_charge_rules
  using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "Admins manage billing" on public.billing_entries
  using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "Admins read tutor profiles" on public.tutor_profiles
  using ((select public.is_admin()));
alter policy "Admins read feedback" on public.demo_feedback
  using ((select public.is_admin()));
alter policy "Admins manage tickets" on public.support_tickets
  using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "Admins read messages" on public.tutor_messages
  using ((select public.is_admin()));
alter policy "Admins write to tutors" on public.tutor_messages
  with check ((select public.is_admin()) and from_admin);
alter policy "Admins read all tutor documents" on storage.objects
  using (bucket_id = 'tutor-docs' and (select public.is_admin()));

-- A tutor's bills: look up the tutor's tuitions once, instead of once for every bill in the table.
alter policy "Tutors read their own billing" on public.billing_entries
  using (tuition_id = any (array(select t.id from public.tuitions t where t.tutor_id = (select auth.uid()))));

-- ── 2. Indexes for lookups the website really makes ────────────────────────────
create index if not exists tutor_requests_by_parent on public.tutor_requests (parent_id, created_at desc);
create index if not exists tutor_requests_by_tutor on public.tutor_requests (assigned_tutor_id);
-- The request limit counts by phone for a day, and by time for an hour. The second also sorts the admin list.
create index if not exists tutor_requests_by_phone on public.tutor_requests (phone, created_at);
create index if not exists tutor_requests_by_time on public.tutor_requests (created_at desc);
create index if not exists tuitions_by_tutor on public.tuitions (tutor_id);
create index if not exists tuitions_by_parent on public.tuitions (parent_id);
create index if not exists support_tickets_by_parent on public.support_tickets (parent_id);

-- ── 3. Safety ──────────────────────────────────────────────────────────────────
-- Any signed-in account could upload files to the private tutor folder storage. Now only tutors can.
alter policy "Tutors upload to their own folder" on storage.objects
  with check (bucket_id = 'tutor-docs'
              and (storage.foldername(name))[1] = (select auth.uid())::text
              and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'teacher'));

-- A double click on "Create tuition" could start the same tuition twice, and bill the family twice.
-- If such doubles already exist, this step is skipped and says so; nothing is deleted.
do $$
begin
  if exists (select 1 from public.tuitions where status = 'active' and request_id is not null
             group by request_id, tutor_id having count(*) > 1) then
    raise warning 'Skipped tuitions_one_active_per_request: some tuitions are already doubled. End the extra ones in Tuitions, then run this file again.';
  else
    create unique index if not exists tuitions_one_active_per_request
      on public.tuitions (request_id, tutor_id) where status = 'active';
  end if;
end;
$$;

commit;
