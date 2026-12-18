import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { adminDb } from "@/lib/admin";
import { inr } from "@/lib/billing";

export default async function AdminOverview() {
  const db = await adminDb();
  const count = { count: "exact" as const, head: true };

  const [newReq, activeTuitions, tutorsTotal, tutorsDecided, parentDue, tutorDue, openTickets, waiting] = await Promise.all([
    db.from("tutor_requests").select("id", count).eq("status", "new"),
    db.from("tuitions").select("id", count).eq("status", "active"),
    db.from("profiles").select("id", count).eq("role", "teacher"),
    db.from("tutor_details").select("tutor_id", count).neq("status", "pending"), // verified, blocked or removed: not waiting
    db.from("billing_entries").select("fee").is("parent_paid_on", null),
    db.from("billing_entries").select("tutor_payout").is("tutor_paid_on", null),
    db.from("support_tickets").select("id", count).eq("status", "open"),
    db.rpc("tutors_waiting"),
  ]);

  // shortcut: Supabase returns at most 1,000 rows, so these totals are too low past 1,000 unpaid bills; add them up in the database before then.
  const toCollect = (parentDue.data ?? []).reduce((s, r) => s + r.fee, 0);
  const toPay = (tutorDue.data ?? []).reduce((s, r) => s + r.tutor_payout, 0);

  const tiles = [
    { label: "New requests", value: String(newReq.count ?? 0), href: "/admin/requests?status=new", style: "bg-accent" },
    { label: "Open messages from parents", value: String(openTickets.count ?? 0), href: "/admin/support", style: "bg-[#cfe2fa]" },
    { label: "Tutors waiting for a reply", value: String((waiting.data ?? []).length), href: "/admin/tutors", style: "bg-coral" },
    { label: "Active tuitions", value: String(activeTuitions.count ?? 0), href: "/admin/tuitions", style: "bg-lilac" },
    { label: "Tutors awaiting verification", value: String(Math.max(0, (tutorsTotal.count ?? 0) - (tutorsDecided.count ?? 0))), href: "/admin/tutors?status=pending", style: "bg-lavender" },
    { label: "To collect from parents", value: inr(toCollect), href: "/admin/billing?view=parent", style: "bg-primary-hover text-white" },
    { label: "To pay tutors", value: inr(toPay), href: "/admin/billing?view=tutor", style: "bg-primary text-white" },
  ];

  return (
    <>
      <PageTitle title="Overview" />
      <ul className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className={`lift flex h-full flex-col justify-between gap-3 rounded-[20px] p-4 sm:p-7 ${t.style}`}>
              <span className="text-base font-bold leading-snug sm:text-lg">{t.label}</span>
              <span className="font-display text-[clamp(26px,7.4vw,52px)] font-extrabold leading-none tracking-[-0.03em]">{t.value}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
