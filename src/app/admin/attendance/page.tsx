import Link from "next/link";
import { markAttendance } from "@/app/admin/actions";
import { Badge, btn, btnGhost, card, Empty, h2, input, label, Notice, PageTitle, Table, Td } from "@/components/admin/ui";
import { adminDb, formatDate, todayIST } from "@/lib/admin";
import { inr } from "@/lib/billing";
import { SubmitButton } from "@/components/SubmitButton";

type Row = {
  id: number; tuition_id: number; student_label: string; tutor_name: string | null; class_date: string; status: "arrived" | "verified";
  method: "otp" | "admin" | null; arrived_at: string | null; verified_at: string | null; verified_by_name: string | null;
  override_reason: string | null; fee: number | null; service_charge: number | null; tutor_payout: number | null; period_label: string | null;
};
type Override = { id: number; created_at: string; class_date: string; student_label: string; admin_id: string; tutor_id: string; reason: string };

const time = (d: string | null) => (d ? new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "");

export default async function AttendancePage({ searchParams }: PageProps<"/admin/attendance">) {
  const sp = await searchParams;
  const db = await adminDb();
  const [{ data: rowData }, { data: tuitions }, { data: overrideData }, { data: people }] = await Promise.all([
    db.rpc("admin_attendance", { p_days: 62 }),
    db.from("tuitions").select("id, student_label").neq("status", "ended").order("created_at", { ascending: false }),
    db.from("attendance_overrides").select("id, created_at, class_date, student_label, admin_id, tutor_id, reason").order("id", { ascending: false }).limit(200),
    db.from("profiles").select("id, full_name, email").in("role", ["admin", "teacher"]),
  ]);
  const rows = (rowData ?? []) as Row[];
  const overrides = (overrideData ?? []) as Override[];
  const nameOf = new Map((people ?? []).map((p) => [p.id, p.full_name ?? p.email ?? "—"]));
  const today = todayIST();
  // Phones show the 2 newest classes until "Show all" is pressed; laptops always show all.
  const all = sp.all === "1";
  const month = rows.filter((r) => r.status === "verified" && r.class_date.slice(0, 7) === today.slice(0, 7));
  const byOtp = month.filter((r) => r.method === "otp");
  const byAdmin = month.filter((r) => r.method === "admin");
  const sum = (list: Row[], k: "fee" | "tutor_payout") => list.reduce((s, r) => s + (r[k] ?? 0), 0);

  return (
    <>
      <PageTitle title="Attendance" />
      <Notice sp={sp} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[20px] bg-mint-2 p-5 sm:p-6"><p className="text-[17px] font-bold">Verified with parent&apos;s code</p><p className="font-display text-[36px] font-extrabold leading-tight">{byOtp.length}</p><p className="text-base">classes this month</p></div>
        <div className="rounded-[20px] bg-lilac p-5 sm:p-6"><p className="text-[17px] font-bold">Marked by admin</p><p className="font-display text-[36px] font-extrabold leading-tight">{byAdmin.length}</p><p className="text-base">classes this month, code bypassed</p></div>
        <div className="rounded-[20px] bg-cream p-5 sm:p-6"><p className="text-[17px] font-bold">Fees from classes</p><p className="font-display text-[36px] font-extrabold leading-tight">{inr(sum(month, "fee"))}</p><p className="text-base">tutors get {inr(sum(month, "tutor_payout"))} after service charge</p></div>
      </div>

      <form action={markAttendance} className={`${card} grid gap-4 sm:grid-cols-2`}>
        <div className="sm:col-span-2">
          <h2 className={h2}>Mark attendance manually</h2>
          <p className="text-[17px] text-muted">When the parent can&apos;t share the code. The class is marked &ldquo;Admin verified, code bypassed&rdquo;, the fee is added to the tutor&apos;s bill once, and your name and reason are kept for ever.</p>
        </div>
        <label className={label}>Tuition
          <select name="tuition_id" required defaultValue="" className={input}>
            <option value="" disabled>Choose a tuition</option>
            {(tuitions ?? []).map((t) => <option key={t.id} value={t.id}>{t.student_label}</option>)}
          </select>
        </label>
        <label className={label}>Class date
          <input name="class_date" type="date" required max={today} defaultValue={today} className={input} />
        </label>
        <label className={`${label} sm:col-span-2`}>Reason (required)
          <textarea name="reason" required minLength={5} maxLength={500} rows={2} placeholder="e.g. Parent's phone was off; tutor called us from the home at 5:05 pm" className={`${input} h-auto py-3`} />
        </label>
        <div className="sm:col-span-2"><SubmitButton className={btn} busy="Working…">Mark present</SubmitButton></div>
      </form>

      <h2 id="classes" className={`${h2} scroll-mt-24`}>Classes in the last 2 months</h2>
      {!rows.length ? (
        <Empty>No classes yet. They appear when a tutor presses I&apos;ve Arrived.</Empty>
      ) : (
        <Table head={["Date", "Tuition", "Tutor", "How", "Fee", "Tutor gets", "Bill"]}>
          {rows.map((r, i) => (
            <tr key={r.id} className={i >= 2 && !all ? "max-md:!hidden" : undefined}>
              <Td head="Date"><strong>{formatDate(r.class_date)}</strong>{r.arrived_at && <><br /><span className="text-muted">arrived {time(r.arrived_at)}</span></>}</Td>
              <Td head="Tuition">{r.student_label}</Td>
              <Td head="Tutor">{r.tutor_name ?? "—"}</Td>
              <Td head="How">
                {r.status === "arrived" ? <Badge tone="amber">Waiting for code</Badge>
                  : r.method === "otp" ? <Badge tone="green">OTP verified</Badge>
                  : <><Badge tone="violet">Admin verified · code bypassed</Badge><br /><span className="text-muted">by {r.verified_by_name ?? "—"}: {r.override_reason}</span></>}
              </Td>
              <Td head="Fee">{r.fee != null ? inr(r.fee) : r.status === "verified" ? <span className="text-muted">monthly fee</span> : "—"}</Td>
              <Td head="Tutor gets">{r.tutor_payout != null ? <strong>{inr(r.tutor_payout)}</strong> : "—"}</Td>
              <Td head="Bill">{r.period_label ?? "—"}</Td>
            </tr>
          ))}
        </Table>
      )}
      {rows.length > 2 && (
        <Link href={all ? "/admin/attendance#classes" : "/admin/attendance?all=1#classes"} scroll={false} className={`${btnGhost} self-start md:hidden`}>
          {all ? "Show only the newest 2" : `Show all ${rows.length} classes`}
        </Link>
      )}

      <h2 className={h2}>Override history</h2>
      <p className="text-[17px] text-muted">Every manual approval, newest first. These lines can&apos;t be changed or deleted.</p>
      {!overrides.length ? (
        <Empty>No manual approvals yet.</Empty>
      ) : (
        <Table head={["When", "Class", "Tutor", "Approved by", "Reason"]}>
          {overrides.map((o) => (
            <tr key={o.id}>
              <Td head="When">{formatDate(o.created_at)} {time(o.created_at)}</Td>
              <Td head="Class">{formatDate(o.class_date)} · {o.student_label}</Td>
              <Td head="Tutor">{nameOf.get(o.tutor_id) ?? "—"}</Td>
              <Td head="Approved by">{nameOf.get(o.admin_id) ?? "—"}</Td>
              <Td head="Reason">{o.reason}</Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
