import { PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ParentRequestForm } from "./form";

export default async function NewRequestPage() {
  const user = await requireRole("parent");
  const db = await createClient();
  const { data: me } = await db.from("profiles").select("full_name, phone").eq("id", user.id).single();

  return (
    <>
      <PageTitle title="Request a tutor" />
      <ParentRequestForm name={me?.full_name ?? ""} phone={me?.phone ?? ""} />
    </>
  );
}
