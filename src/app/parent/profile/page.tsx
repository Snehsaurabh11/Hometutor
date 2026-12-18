import { saveParentProfile } from "@/app/parent/actions";
import { btn, card, input, Notice, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/SubmitButton";

export default async function ParentProfile({ searchParams }: PageProps<"/parent/profile">) {
  const sp = await searchParams;
  const user = await requireRole("parent");
  const db = await createClient();
  const { data: me } = await db.from("profiles").select("full_name, phone").eq("id", user.id).single();

  return (
    <>
      <PageTitle title="Profile" />
      <Notice sp={sp} />
      <form action={saveParentProfile} className={`${card} grid gap-4 sm:grid-cols-2`}>
        <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Name
          <input name="full_name" required minLength={2} maxLength={80} defaultValue={me?.full_name ?? ""} autoComplete="name" className={input} />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Mobile number
          <input name="phone" type="tel" inputMode="tel" maxLength={30} defaultValue={me?.phone ?? ""} autoComplete="tel" className={input} />
          <span className="text-base font-normal text-muted">We may send updates about your tuition to this number on WhatsApp.</span>
        </label>
        <p className="text-[17px] text-muted sm:col-span-2">Email: {user.email}</p>
        <div><SubmitButton className={btn} busy="Saving…">Save</SubmitButton></div>
      </form>
    </>
  );
}
