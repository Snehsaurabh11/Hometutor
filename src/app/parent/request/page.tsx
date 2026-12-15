import { createRequest } from "@/app/parent/actions";
import { btn, card, input, Notice, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const label = "flex flex-col gap-1.5 text-sm font-semibold";

export default async function NewRequestPage({ searchParams }: PageProps<"/parent/request">) {
  const sp = await searchParams;
  const user = await requireRole("parent");
  const db = await createClient();
  const { data: me } = await db.from("profiles").select("full_name, phone").eq("id", user.id).single();

  return (
    <>
      <PageTitle title="Request a tutor" />
      <Notice sp={sp} />
      <form action={createRequest} className={`${card} grid gap-4 sm:grid-cols-2`}>
        <p className="text-sm text-muted sm:col-span-2">Free for parents. We&apos;ll call you, then the tutor arranges a free demo class within 24 hours.</p>
        <label className={label}>Your name
          <input name="parent_name" required minLength={2} maxLength={80} defaultValue={me?.full_name ?? ""} autoComplete="name" className={input} />
        </label>
        <label className={label}>Mobile number
          <input name="phone" type="tel" required inputMode="tel" minLength={10} maxLength={16} defaultValue={me?.phone ?? ""} autoComplete="tel" className={input} />
          <span className="text-xs font-normal text-muted">We may send updates about your tuition to this number on WhatsApp.</span>
        </label>
        <label className={`${label} sm:col-span-2`}>Class and subjects
          <input name="need" required minLength={2} maxLength={160} placeholder="e.g. Class 8, Maths and Science" className={input} />
        </label>
        <label className={label}>Area / locality
          <input name="area" required minLength={2} maxLength={120} placeholder="e.g. Dwarka Sector 10, Delhi" className={input} />
        </label>
        <label className={label}>Preferred days and time
          <input name="timings" maxLength={120} placeholder="e.g. Weekdays 5–6 pm" className={input} />
        </label>
        <fieldset className="flex flex-col gap-2 text-sm">
          <legend className="mb-1 font-semibold">Where</legend>
          <label className="flex items-center gap-2"><input type="radio" name="mode" value="home" defaultChecked className="h-4 w-4 accent-primary" />At our home</label>
          <label className="flex items-center gap-2"><input type="radio" name="mode" value="online" className="h-4 w-4 accent-primary" />Online</label>
        </fieldset>
        <fieldset className="flex flex-col gap-2 text-sm">
          <legend className="mb-1 font-semibold">For how long</legend>
          <label className="flex items-center gap-2"><input type="radio" name="term" value="long" defaultChecked className="h-4 w-4 accent-primary" />More than a month</label>
          <label className="flex items-center gap-2"><input type="radio" name="term" value="short" className="h-4 w-4 accent-primary" />Up to a month (crash course)</label>
        </fieldset>
        <div className="sm:col-span-2"><button type="submit" className={btn}>Send request</button></div>
      </form>
    </>
  );
}
