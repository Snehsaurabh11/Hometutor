import { PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TutorProfileForm } from "./form";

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
      <TutorProfileForm initial={{ ...p, full_name: me?.full_name, phone: me?.phone }} />
    </>
  );
}
