import { sendMessage } from "@/app/teacher/actions";
import { ContactButtons, Notice, PageTitle } from "@/components/admin/ui";
import { MessageThread } from "@/components/MessageThread";
import { requireRole } from "@/lib/auth";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export default async function TutorMessages({ searchParams }: PageProps<"/teacher/messages">) {
  const sp = await searchParams;
  const user = await requireRole("teacher");
  const db = await createClient();
  const { data } = await db.from("tutor_messages").select("id, created_at, from_admin, body").eq("tutor_id", user.id).order("id", { ascending: false }).limit(100);

  return (
    <>
      <PageTitle title="Messages"><ContactButtons phone={site.phone} email={site.email} /></PageTitle>
      <Notice sp={sp} />
      <MessageThread messages={data ?? []} viewer="tutor" other={site.name} action={sendMessage} />
    </>
  );
}
