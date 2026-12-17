-- Undo 0014_class_attendance.sql. WARNING: deletes all attendance records, codes, credits and the override history.
-- Fees already added to monthly bills stay on those bills; check Billing before you run this.
-- Run once in Supabase: SQL Editor > New query > paste all > Run.

begin;
drop function if exists public.admin_attendance(int), public.admin_mark_attendance(bigint, date, text), public.my_classes(),
  public.att_check(uuid, bigint, text), public.att_parent_codes(uuid), public.att_set_otp(bigint, text, text),
  public.att_open(uuid, bigint), public.credit_class(bigint);
drop table if exists public.attendance_overrides, public.attendance_credits, public.attendance_otps, public.class_sessions;
drop function if exists public.forbid_change();
alter table public.tuitions drop column if exists hourly_rate, drop column if exists class_hours, drop column if exists days_per_week;
commit;

notify pgrst, 'reload schema';
