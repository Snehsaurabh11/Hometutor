import { togglePaid } from "@/app/admin/actions";
import { Badge, btnGhost, Empty, Notice, PageTitle, Table, TabLink, Tabs, Td, textLink } from "@/components/admin/ui";
import { adminDb, formatDate, one } from "@/lib/admin";
import { inr } from "@/lib/billing";
import { SubmitButton } from "@/components/SubmitButton";

type Person = { full_name: string | null; email: string | null };
type Tuition = { student_label: string; tutor: Person | Person[] | null };

function PaidButton({ id, side, paidOn }: { id: number; side: "parent" | "tutor"; paidOn: string | null }) {
  return (
    <form action={togglePaid} className="flex flex-col items-start gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="side" value={side} />
      <input type="hidden" name="paid" value={paidOn ? "yes" : "no"} />
      {paidOn ? <Badge tone="green">Paid {formatDate(paidOn)}</Badge> : <Badge tone="amber">Due</Badge>}
      <SubmitButton className={paidOn ? `${textLink} py-1 text-base` : btnGhost} busy="Working…">{paidOn ? "Undo" : "Mark paid"}</SubmitButton>
    </form>
  );
}

export default async function BillingPage({ searchParams }: PageProps<"/admin/billing">) {
  const sp = await searchParams;
  const view = sp.view === "parent" || sp.view === "tutor" ? sp.view : "all";
  const db = await adminDb();

  let q = db
    .from("billing_entries")
    .select("id, period_label, month_number, fee, service_pct, service_charge, fine, tutor_payout, parent_paid_on, tutor_paid_on, tuition:tuitions(student_label, tutor:profiles!tuitions_tutor_id_fkey(full_name, email))")
    .order("created_at", { ascending: false })
    .limit(300);
  if (view === "parent") q = q.is("parent_paid_on", null);
  if (view === "tutor") q = q.is("tutor_paid_on", null);
  const { data: rows } = await q;

  return (
    <>
      <PageTitle title="Billing" />
      <Notice sp={sp} />
      <p className="text-[17px] text-muted">
        Parents pay HomeTutorsWorld: month 1 after 3 classes, then on the 1st or 2nd. Tutors are paid within a week after each month, minus the service charge.
      </p>
      <Tabs>
        <TabLink href="/admin/billing" active={view === "all"}>All</TabLink>
        <TabLink href="/admin/billing?view=parent" active={view === "parent"}>To collect from parents</TabLink>
        <TabLink href="/admin/billing?view=tutor" active={view === "tutor"}>To pay tutors</TabLink>
      </Tabs>
      {!rows?.length ? (
        <Empty>Nothing here. Add a month&apos;s bill from Tuitions.</Empty>
      ) : (
        <Table head={["Tuition", "Period", "Fee", "Service charge", "Fine", "Tutor gets", "Parent paid", "Tutor paid"]}>
          {rows.map((r) => {
            const tuition = one(r.tuition as Tuition | Tuition[] | null);
            const tutor = one(tuition?.tutor);
            return (
              <tr key={r.id}>
                <Td head="Tuition"><strong>{tuition?.student_label ?? "Tuition"}</strong><br /><span className="text-muted">{tutor?.full_name ?? tutor?.email}</span></Td>
                <Td head="Period">{r.period_label}<br /><span className="text-muted">month {r.month_number}</span></Td>
                <Td head="Fee">{inr(r.fee)}</Td>
                <Td head="Service charge">{inr(r.service_charge)} <span className="text-muted">({Number(r.service_pct)}%)</span></Td>
                <Td head="Fine">{r.fine ? inr(r.fine) : "None"}</Td>
                <Td head="Tutor gets"><strong>{inr(r.tutor_payout)}</strong></Td>
                <Td head="Parent paid"><PaidButton id={r.id} side="parent" paidOn={r.parent_paid_on} /></Td>
                <Td head="Tutor paid"><PaidButton id={r.id} side="tutor" paidOn={r.tutor_paid_on} /></Td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
