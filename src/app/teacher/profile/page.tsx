import { PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TutorProfileForm } from "./form";

// The database returns "16:30:00"; the form's options are "16:30".
const hhmm = (t?: string | null) => t?.slice(0, 5) ?? null;

export default async function ProfilePage() {
  const user = await requireRole("teacher");
  const db = await createClient();
  const [{ data: me }, { data: p }] = await Promise.all([
    db.from("profiles").select("full_name, phone").eq("id", user.id).single(),
    db.from("tutor_profiles").select("*").eq("tutor_id", user.id).maybeSingle(),
  ]);

  return (
    <>
      <PageTitle title="My profile" />
      <TutorProfileForm
        initial={{
          ...p, full_name: me?.full_name, phone: me?.phone,
          weekday_from: hhmm(p?.weekday_from), weekday_to: hhmm(p?.weekday_to), weekend_from: hhmm(p?.weekend_from), weekend_to: hhmm(p?.weekend_to),
        }}
        oldAvailability={p?.availability ?? null}
        oldFee={p?.expected_fee ?? null}
      />
    </>
  );
}
