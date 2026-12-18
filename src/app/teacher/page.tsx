import Link from "@/components/SectionLink";
import { acceptTerms, respondToRequest } from "@/app/teacher/actions";
import { Badge, btn, btnGhost, card, Empty, h2, name, Notice, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { feeText } from "@/lib/billing";
import { hasAllDocs } from "@/lib/files";
import { tutorStatus } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/SubmitButton";

type Offer = {
  id: number; need: string; area: string; parent_name: string; phone: string | null;
  monthly_fee: number | null; hourly_fee: number | null; assigned_at: string | null; tutor_response: string | null;
};

const fmt = (d: string) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function TeacherHome({ searchParams }: PageProps<"/teacher">) {
  const sp = await searchParams;
  const user = await requireRole("teacher");
  const db = await createClient();

  const [{ data: status }, { data: profile }, { data: docs }, { data: offerRows }, { data: lastMessage }] = await Promise.all([
    db.rpc("my_tutor_status").single<{ status: keyof typeof tutorStatus; registration_paid_on: string | null; failed_assignments: number }>(),
    db.from("tutor_profiles").select("subjects, areas, upi_id, upi_phone, bank_account_number, terms_accepted_at").eq("tutor_id", user.id).maybeSingle(),
    db.storage.from("tutor-docs").list(user.id, { limit: 100 }),
    db.rpc("my_assigned_requests"),
    db.from("tutor_messages").select("from_admin, body").eq("tutor_id", user.id).order("id", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const offers = (offerRows ?? []) as unknown as Offer[];
  const s = tutorStatus[status?.status ?? "pending"];
  const steps = [
    { done: Boolean(profile?.subjects && profile?.areas), label: "Complete your profile", href: "/teacher/profile" },
    { done: Boolean(profile?.upi_id || profile?.upi_phone || profile?.bank_account_number), label: "Add payment details (UPI or bank)", href: "/teacher/profile" },
    { done: hasAllDocs((docs ?? []).map((d) => d.name)), label: "Upload your ID proof, address proof, marksheet and photo", href: "/teacher/documents" },
    { done: Boolean(profile?.terms_accepted_at), label: "Accept the tutor terms and conditions", href: "#terms" },
    { done: Boolean(status?.registration_paid_on), label: "Pay the ₹300 registration fee (we'll confirm it)", href: null },
    { done: status?.status === "verified", label: "Get verified by our team", href: null },
  ];

  return (
    <>
      <PageTitle title={`Welcome${user.name ? `, ${user.name}` : ""}`}>
        <Badge tone={s.tone}>{s.label}</Badge>
      </PageTitle>
      <Notice sp={sp} />
      {lastMessage?.from_admin && (
        <Link href="/teacher/messages" className="lift flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-[20px] bg-mint-2 p-5 text-night sm:p-7">
          <span className="min-w-0 flex-[1_1_300px]">
            <span className="block text-[21px] font-extrabold leading-tight">New message from HomeTutorsWorld</span>
            <span className="line-clamp-2 text-[17px] [overflow-wrap:anywhere]">{lastMessage.body}</span>
          </span>
          <span className="text-[17px] font-bold underline underline-offset-4">Read and reply</span>
        </Link>
      )}

      <section className={`${card} flex flex-col gap-3`}>
        <h2 className={h2}>Get ready to teach</h2>
        <ol className="flex flex-col gap-2">
          {steps.map((st) => (
            <li key={st.label} className="flex items-center gap-3 text-[17px]">
              <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-base font-bold ${st.done ? "bg-success text-white" : "bg-lavender text-primary"}`}>{st.done ? "✓" : ""}</span>
              <span className="sr-only">{st.done ? "Done:" : "To do:"}</span>
              {st.href && !st.done ? <Link href={st.href} className="font-bold text-primary underline underline-offset-4">{st.label}</Link> : <span className={st.done ? "text-muted" : "font-semibold"}>{st.label}</span>}
            </li>
          ))}
        </ol>
      </section>

      {!profile?.terms_accepted_at && (
        <section id="terms" className={`${card} flex flex-col gap-3`}>
          <h2 className={h2}>Tutor terms and conditions</h2>
          <ul className="list-disc space-y-1 pl-5 text-[17px] text-muted">
            <li>Service charge: home tuition 40% of the first month&apos;s fee, then 8%; short courses 25% of the total; online one to one 50%, then 15%.</li>
            <li>₹300 registration, valid for 1 year from your first tuition.</li>
            <li>Arrange the demo class within 24 hours of getting the details.</li>
            <li>Give 5 days&apos; notice before leaving a tuition, or 40% of the fee is deducted as a fine.</li>
            <li>We collect fees from parents and pay you within a week after each month.</li>
          </ul>
          <p className="text-[17px]">
            Read all the terms: <Link href="/terms/tutors" target="_blank" className="font-bold text-primary underline underline-offset-4">Tutor terms and conditions</Link>
          </p>
          <form action={acceptTerms}>
            <SubmitButton className={btn} busy="Working…">I have read and accept the terms</SubmitButton>
          </form>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className={h2}>Tuitions offered to you</h2>
        {!offers?.length ? (
          <Empty>No tuitions offered right now. We&apos;ll match you based on your subjects and areas.</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {offers.map((o) => {
              const deadline = o.assigned_at ? new Date(new Date(o.assigned_at).getTime() + 24 * 3600 * 1000).toISOString() : null;
              return (
                <li key={o.id} className={`${card} flex flex-col gap-3`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className={name}>{o.need}</p>
                      <p className="text-[17px] text-muted">{o.area}{feeText(o.hourly_fee, o.monthly_fee) ? ` · ${feeText(o.hourly_fee, o.monthly_fee)}` : ""}</p>
                    </div>
                    {o.tutor_response === "accepted" ? <Badge tone="green">Accepted</Badge> : <Badge tone="amber">Waiting for your answer</Badge>}
                  </div>
                  {o.tutor_response === "accepted" ? (
                    <p className="text-[17px]">
                      Parent: <span className="font-semibold">{o.parent_name}</span> · <a href={`tel:${o.phone}`} className="font-semibold text-primary">{o.phone}</a>
                      {deadline && <> · Arrange the demo class by <span className="font-semibold">{fmt(deadline)}</span></>}
                    </p>
                  ) : (
                    <form action={respondToRequest} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="id" value={o.id} />
                      <SubmitButton name="accept" value="yes" className={btn} busy="Working…">Accept</SubmitButton>
                      <SubmitButton name="accept" value="no" className={btnGhost} busy="Working…">Decline</SubmitButton>
                      <span className="text-base text-muted">The parent&apos;s number appears after you accept.</span>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
