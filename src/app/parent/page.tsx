import Link from "next/link";
import { giveFeedback } from "@/app/parent/actions";
import { Badge, btn, btnGhost, card, Empty, input, name, Notice, PageTitle } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import { inr } from "@/lib/billing";
import { requestStatus } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";

type MyRequest = {
  id: number; created_at: string; need: string; area: string; mode: string | null; term: string | null; timings: string | null;
  status: keyof typeof requestStatus; monthly_fee: number | null; tutor_name: string | null; tutor_qualification: string | null;
  tutor_experience: number | null; tutor_verified: boolean; feedback_given: boolean;
};

// Parent-facing wording for each request status.
const parentStatus: Record<keyof typeof requestStatus, string> = {
  new: "Received: we'll call you soon",
  contacted: "We're finding the right tutor",
  tutor_assigned: "Tutor found",
  demo_scheduled: "Demo class scheduled",
  confirmed: "Classes confirmed",
  closed: "Closed",
  cancelled: "Cancelled",
};

export default async function ParentHome({ searchParams }: PageProps<"/parent">) {
  const sp = await searchParams;
  const user = await requireRole("parent");
  const db = await createClient();
  const { data } = await db.rpc("my_requests");
  const requests = (data ?? []) as unknown as MyRequest[];

  return (
    <>
      <PageTitle title={`Welcome${user.name ? `, ${user.name}` : ""}`}>
        <Link href="/parent/request" className={`${btn} flex items-center`}>Request a tutor</Link>
      </PageTitle>
      <Notice sp={sp} />
      {!requests.length ? (
        <Empty>No requests yet. Tell us what your child needs and we&apos;ll arrange a free demo class.</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {requests.map((r) => (
            <li key={r.id} className={`${card} flex flex-col gap-3`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className={name}>{r.need}</p>
                  <p className="text-[17px] text-muted">
                    {r.area}{r.mode ? ` · ${r.mode === "home" ? "at home" : "online"}` : ""}{r.term ? ` · ${r.term === "long" ? "long term" : "short term"}` : ""} · sent {formatDate(r.created_at)}
                  </p>
                </div>
                <Badge tone={requestStatus[r.status].tone}>{parentStatus[r.status]}</Badge>
              </div>
              {r.tutor_name && (
                <p className="text-[17px]">
                  Your tutor: <span className="font-semibold">{r.tutor_name}</span>
                  {r.tutor_qualification ? ` · ${r.tutor_qualification}` : ""}
                  {r.tutor_experience != null ? ` · ${r.tutor_experience} years' experience` : ""}
                  {r.tutor_verified && <> · <Badge tone="green">Verified</Badge></>}
                  {r.monthly_fee ? ` · ${inr(r.monthly_fee)} / month` : ""}
                </p>
              )}
              {r.tutor_name && !r.feedback_given && !["closed", "cancelled"].includes(r.status) && (
                <details>
                  <summary className="cursor-pointer text-[17px] font-semibold text-primary">How was the demo class?</summary>
                  <form action={giveFeedback} className="mt-3 flex flex-col gap-3">
                    <input type="hidden" name="request_id" value={r.id} />
                    <fieldset className="flex flex-wrap items-center gap-3 text-[17px]">
                      <legend className="mb-1 font-semibold">Rating</legend>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className="flex min-h-11 items-center gap-2"><input type="radio" name="rating" value={n} required className="h-6 w-6 accent-primary" />{n}</label>
                      ))}
                    </fieldset>
                    <fieldset className="flex flex-wrap gap-4 text-[17px]">
                      <legend className="mb-1 font-semibold">Continue with this tutor?</legend>
                      <label className="flex min-h-11 items-center gap-2"><input type="radio" name="continue_with_tutor" value="yes" required className="h-6 w-6 accent-primary" />Yes</label>
                      <label className="flex min-h-11 items-center gap-2"><input type="radio" name="continue_with_tutor" value="no" className="h-6 w-6 accent-primary" />No, please find another</label>
                    </fieldset>
                    <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Anything else? (optional)
                      <textarea name="comments" maxLength={1000} rows={2} className={`${input} h-auto py-3`} />
                    </label>
                    <p className="text-base text-muted">Only the HomeTutorsWorld team sees this. The tutor doesn&apos;t.</p>
                    <div><button type="submit" className={btnGhost}>Send feedback</button></div>
                  </form>
                </details>
              )}
              {r.feedback_given && <p className="text-base text-muted">Thanks for your demo feedback.</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
