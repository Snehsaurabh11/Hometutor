import { raiseTicket } from "@/app/parent/actions";
import { Badge, btn, card, Empty, h2, input, Notice, PageTitle } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/SubmitButton";

const kinds = { replacement: "Replace my tutor", complaint: "Complaint", other: "Something else" } as const;

export default async function SupportPage({ searchParams }: PageProps<"/parent/support">) {
  const sp = await searchParams;
  const user = await requireRole("parent");
  const db = await createClient();
  const [{ data: tuitions }, { data: tickets }] = await Promise.all([
    db.from("tuitions").select("id, student_label").eq("parent_id", user.id).order("created_at", { ascending: false }),
    db.from("support_tickets").select("id, created_at, kind, message, status, tuition_id").order("created_at", { ascending: false }),
  ]);
  const preTuition = typeof sp.tuition === "string" ? sp.tuition : "";
  const preKind = typeof sp.kind === "string" && sp.kind in kinds ? sp.kind : "complaint";

  return (
    <>
      <PageTitle title="Help" />
      <Notice sp={sp} />
      <form action={raiseTicket} className={`${card} grid gap-4 sm:grid-cols-2`}>
        <p className="text-[17px] text-muted sm:col-span-2">
          Tell us what&apos;s wrong and we&apos;ll call you. Replacements are free in the first week. Urgent? Call or WhatsApp{" "}
          <a href={`tel:${site.phone}`} className="font-semibold text-primary">{site.phoneDisplay}</a>.
        </p>
        <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">What do you need?
          <select name="kind" defaultValue={preKind} className={input}>
            {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Which tuition?
          <select name="tuition_id" defaultValue={preTuition} className={input}>
            <option value="">Not about a tuition</option>
            {(tuitions ?? []).map((t) => <option key={t.id} value={t.id}>{t.student_label}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold sm:col-span-2">Message
          <textarea name="message" required minLength={5} maxLength={1000} rows={4} className={`${input} h-auto py-3`} />
        </label>
        <div><SubmitButton className={btn} busy="Sending…">Send</SubmitButton></div>
      </form>
      <section className="flex flex-col gap-3">
        <h2 className={h2}>Your messages</h2>
        {!tickets?.length ? (
          <Empty>No messages yet.</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {tickets.map((t) => (
              <li key={t.id} className={`${card} flex flex-col gap-2`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{kinds[t.kind as keyof typeof kinds]} · {formatDate(t.created_at)}</span>
                  {t.status === "open" ? <Badge tone="amber">We&apos;re on it</Badge> : <Badge tone="green">Resolved</Badge>}
                </div>
                <p className="text-[17px] text-muted">{t.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
