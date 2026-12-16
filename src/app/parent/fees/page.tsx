import Link from "next/link";
import { Badge, Empty, PageTitle, Table, Td, textLink } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin";
import { inr, type ParentFee as Fee } from "@/lib/billing";
import { requireRole } from "@/lib/auth";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export default async function FeesPage() {
  await requireRole("parent");
  const db = await createClient();
  const { data } = await db.rpc("my_fees");
  const fees = (data ?? []) as unknown as Fee[];
  const due = fees.filter((f) => !f.parent_paid_on).reduce((s, f) => s + f.fee, 0);

  return (
    <>
      <PageTitle title="Fees" />
      <div className="flex flex-col gap-1 rounded-[20px] bg-accent p-5 sm:p-7">
        <p className="text-[17px] font-bold">Due now</p>
        <p className="font-display text-[40px] font-extrabold leading-tight tracking-[-0.03em]">{inr(due)}</p>
        <p className="text-[17px]">
          First month: after 3 classes. Then on the 1st or 2nd of each month. To pay, call or WhatsApp{" "}
          <a href={`tel:${site.phone}`} className="font-semibold text-primary">{site.phoneDisplay}</a>.
        </p>
      </div>
      {!fees.length ? (
        <Empty>No fees yet.</Empty>
      ) : (
        <Table head={["Tuition", "Period", "Amount", "Status", "Receipt"]}>
          {fees.map((f) => (
            <tr key={f.id}>
              <Td head="Tuition"><strong>{f.student_label}</strong></Td>
              <Td head="Period">{f.period_label}</Td>
              <Td head="Amount">{inr(f.fee)}</Td>
              <Td head="Status">{f.parent_paid_on ? <Badge tone="green">Paid {formatDate(f.parent_paid_on)}</Badge> : <Badge tone="amber">Due</Badge>}</Td>
              <Td head="Receipt">{f.parent_paid_on ? <Link href={`/parent/fees/${f.id}`} className={textLink}>View receipt</Link> : "After payment"}</Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
