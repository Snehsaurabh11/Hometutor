import { Badge, Empty, PageTitle, Table, Td } from "@/components/admin/ui";
import { formatDate, one } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import { inr } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";

export default async function EarningsPage() {
  await requireRole("teacher");
  const db = await createClient();
  // Row-level security returns only bills for this tutor's own tuitions.
  const { data: rows } = await db
    .from("billing_entries")
    .select("id, period_label, month_number, fee, service_pct, service_charge, fine, tutor_payout, tutor_paid_on, tuition:tuitions(student_label)")
    .order("created_at", { ascending: false });

  const due = (rows ?? []).filter((r) => !r.tutor_paid_on).reduce((s, r) => s + r.tutor_payout, 0);
  const paid = (rows ?? []).filter((r) => r.tutor_paid_on).reduce((s, r) => s + r.tutor_payout, 0);

  return (
    <>
      <PageTitle title="Earnings" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[20px] bg-accent p-5 sm:p-7"><p className="text-[17px] font-bold">Due to you</p><p className="font-display text-[40px] font-extrabold leading-tight tracking-[-0.03em]">{inr(due)}</p></div>
        <div className="rounded-[20px] bg-lilac p-5 sm:p-7"><p className="text-[17px] font-bold">Paid so far</p><p className="font-display text-[40px] font-extrabold leading-tight tracking-[-0.03em]">{inr(paid)}</p></div>
      </div>
      <p className="text-[17px] text-muted">We pay within a week after each month ends, to the UPI or bank details in your profile.</p>
      {!rows?.length ? (
        <Empty>No bills yet.</Empty>
      ) : (
        <Table head={["Tuition", "Period", "Fee", "Service charge", "Fine", "You get", "Status"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <Td head="Tuition"><strong>{one(r.tuition as { student_label: string }[] | null)?.student_label ?? "Tuition"}</strong></Td>
              <Td head="Period">{r.period_label}<br /><span className="text-muted">month {r.month_number}</span></Td>
              <Td head="Fee">{inr(r.fee)}</Td>
              <Td head="Service charge">{inr(r.service_charge)} <span className="text-muted">({Number(r.service_pct)}%)</span></Td>
              <Td head="Fine">{r.fine ? inr(r.fine) : "None"}</Td>
              <Td head="You get"><strong>{inr(r.tutor_payout)}</strong></Td>
              <Td head="Status">{r.tutor_paid_on ? <Badge tone="green">Paid {formatDate(r.tutor_paid_on)}</Badge> : <Badge tone="amber">Due</Badge>}</Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
