import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Back, Badge, btnGhost, card, ContactButtons, Detail, Empty, h2, name, PageTitle, Table, Td, textLink } from "@/components/admin/ui";
import { adminDb, formatDate, one } from "@/lib/admin";
import { feeText, inr, tuitionTypeLabel, type TuitionType } from "@/lib/billing";
import { requestStatus, ticketKind, tuitionStatus } from "@/lib/labels";

const grid = "grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3";

export default async function ParentDetail({ params }: PageProps<"/admin/parents/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await adminDb();
  const newest = { ascending: false };
  const [{ data: p }, { data: requests }, { data: tuitions }, { data: tickets }] = await Promise.all([
    db.from("profiles").select("full_name, email, phone, created_at").eq("id", id).eq("role", "parent").maybeSingle(),
    db.from("tutor_requests")
      .select("id, created_at, parent_name, phone, need, area, mode, term, timings, status, monthly_fee, hourly_fee, tutor:profiles!tutor_requests_assigned_tutor_id_fkey(id, full_name, email)")
      .eq("parent_id", id).order("created_at", newest),
    db.from("tuitions")
      .select("id, student_label, type, monthly_fee, hourly_rate, start_date, status, tutor:profiles!tuitions_tutor_id_fkey(id, full_name, email), bills:billing_entries(id, period_label, month_number, fee, parent_paid_on)")
      .eq("parent_id", id).order("created_at", newest),
    db.from("support_tickets").select("id, created_at, kind, message, status").eq("parent_id", id).order("created_at", newest),
  ]);
  if (!p) notFound();

  type Tutor = { id: string; full_name: string | null; email: string | null };
  const tutorLink = (t: unknown) => {
    const tutor = one(t as Tutor | Tutor[] | null);
    return tutor ? <Link href={`/admin/tutors/${tutor.id}`} className={textLink}>{tutor.full_name ?? tutor.email}</Link> : "Not assigned yet";
  };
  const bills = (tuitions ?? []).flatMap((t) => t.bills.map((b) => ({ ...b, student: t.student_label }))).sort((a, b) => b.id - a.id);
  const due = bills.filter((b) => !b.parent_paid_on).reduce((s, b) => s + b.fee, 0);

  return (
    <>
      <Back href="/admin/parents">All parents</Back>
      <PageTitle title={p.full_name ?? p.email ?? "Parent"}><ContactButtons phone={p.phone ?? requests?.[0]?.phone} email={p.email} /></PageTitle>

      <section className={`${card} flex flex-col gap-5`}>
        <h2 className={h2}>Contact</h2>
        <dl className={grid}>
          <Detail term="Mobile">{p.phone ?? requests?.[0]?.phone}</Detail>
          <Detail term="Email">{p.email}</Detail>
          <Detail term="Joined">{formatDate(p.created_at)}</Detail>
        </dl>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className={h2}>What the student needs</h2>
        {!requests?.length ? (
          <Empty>No requests yet.</Empty>
        ) : (
          requests.map((r) => {
            const s = requestStatus[r.status as keyof typeof requestStatus];
            return (
              <article key={r.id} className={`${card} flex flex-col gap-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className={name}>{r.need}</h3>
                  <Badge tone={s.tone}>{s.label}</Badge>
                </div>
                <dl className={grid}>
                  <Detail term="Area">{r.area}</Detail>
                  <Detail term="Where">{r.mode === "home" ? "At home" : r.mode === "online" ? "Online" : null}</Detail>
                  <Detail term="For how long">{r.term === "long" ? "More than a month" : r.term === "short" ? "Up to a month" : null}</Detail>
                  <Detail term="Preferred time">{r.timings}</Detail>
                  <Detail term="Contact on this request">{r.parent_name}, {r.phone}</Detail>
                  <Detail term="Sent on">{formatDate(r.created_at)}</Detail>
                  <Detail term="Tutor">{tutorLink(r.tutor)}</Detail>
                  <Detail term="Fee agreed">{feeText(r.hourly_fee, r.monthly_fee)}</Detail>
                </dl>
                <Link href={`/admin/requests/${r.id}`} className={`${btnGhost} self-start`}>Open request #{r.id}</Link>
              </article>
            );
          })
        )}
      </section>

      {!!tuitions?.length && (
        <section className="flex flex-col gap-4">
          <h2 className={h2}>Tuitions</h2>
          {tuitions.map((t) => {
            const s = tuitionStatus[t.status as keyof typeof tuitionStatus];
            return (
              <article key={t.id} className={`${card} flex flex-col gap-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className={name}>{t.student_label}</h3>
                  <Badge tone={s.tone}>{s.label}</Badge>
                </div>
                <dl className={grid}>
                  <Detail term="Tutor">{tutorLink(t.tutor)}</Detail>
                  <Detail term="Type">{tuitionTypeLabel[t.type as TuitionType]}</Detail>
                  <Detail term="Fee">{feeText(t.hourly_rate, t.monthly_fee, t.type === "home_short")}</Detail>
                  <Detail term="Started">{formatDate(t.start_date)}</Detail>
                </dl>
              </article>
            );
          })}
        </section>
      )}

      {bills.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={h2}>Fees</h2>
            <Badge tone={due ? "amber" : "green"}>{due ? `${inr(due)} due` : "All paid"}</Badge>
          </div>
          <Table head={["Tuition", "Period", "Amount", "Status"]}>
            {bills.map((b) => (
              <tr key={b.id}>
                <Td head="Tuition"><strong>{b.student}</strong></Td>
                <Td head="Period">{b.period_label}, month {b.month_number}</Td>
                <Td head="Amount">{inr(b.fee)}</Td>
                <Td head="Status">{b.parent_paid_on ? <Badge tone="green">Paid {formatDate(b.parent_paid_on)}</Badge> : <Badge tone="amber">Due</Badge>}</Td>
              </tr>
            ))}
          </Table>
        </section>
      )}

      {!!tickets?.length && (
        <section className="flex flex-col gap-4">
          <h2 className={h2}>Help messages</h2>
          {tickets.map((t) => (
            <article key={t.id} className={`${card} flex flex-col gap-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={name}>{ticketKind[t.kind as keyof typeof ticketKind]}</h3>
                <Badge tone={t.status === "open" ? "amber" : "green"}>{t.status === "open" ? "Open" : "Resolved"}</Badge>
              </div>
              <p className="text-[17px] [overflow-wrap:anywhere]">{t.message}</p>
              <p className="text-base text-muted">{formatDate(t.created_at)}</p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
