import Link from "next/link";
import { addBill, setTuitionStatus, unassignTutor } from "@/app/admin/actions";
import { Badge, btn, btnGhost, card, Confirm, Detail, Empty, input, label, name, Notice, PageTitle, textLink } from "@/components/admin/ui";
import { adminDb, formatDate, monthLabelIST, one } from "@/lib/admin";
import { classFee, inr, tuitionTypeLabel, type TuitionType } from "@/lib/billing";
import { tuitionStatus } from "@/lib/labels";
import { SubmitButton } from "@/components/SubmitButton";

export default async function TuitionsPage({ searchParams }: PageProps<"/admin/tuitions">) {
  const sp = await searchParams;
  const db = await adminDb();
  // Only the latest bill of each tuition: it holds the number of months billed so far.
  const { data: tuitions } = await db
    .from("tuitions")
    .select("id, tutor_id, student_label, type, monthly_fee, hourly_rate, class_hours, days_per_week, start_date, status, leave_notice_on, leave_last_day, tutor:profiles!tuitions_tutor_id_fkey(full_name, email), bills:billing_entries(month_number)")
    .order("created_at", { ascending: false })
    .order("month_number", { referencedTable: "bills", ascending: false })
    .limit(1, { referencedTable: "bills" });

  return (
    <>
      <PageTitle title="Tuitions" />
      <Notice sp={sp} />
      <p className="text-[17px]">A tutor who leaves without 5 days&apos; notice is fined 40% of the fee (T&amp;C 23). Enter it on that month&apos;s bill.</p>
      {!tuitions?.length ? (
        <Empty>No tuitions yet. Start one from a request after the demo class.</Empty>
      ) : (
        <ul className="flex flex-col gap-5">
          {tuitions.map((t) => {
            const tutor = one(t.tutor as { full_name: string | null; email: string | null }[] | null);
            const billed = t.bills[0]?.month_number ?? 0;
            const s = tuitionStatus[t.status as keyof typeof tuitionStatus];
            return (
              <li key={t.id} className={`${card} flex flex-col gap-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className={`${name} min-w-0 [overflow-wrap:anywhere]`}>{t.student_label}</h2>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={s.tone}>{s.label}</Badge>
                    <Badge tone="violet">{billed} month{billed === 1 ? "" : "s"} billed</Badge>
                  </div>
                </div>
                <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Detail term="Tutor">{tutor && <Link href={`/admin/tutors/${t.tutor_id}`} className={textLink}>{tutor.full_name ?? tutor.email}</Link>}</Detail>
                  <Detail term="Type">{tuitionTypeLabel[t.type as TuitionType]}</Detail>
                  <Detail term="Fee">{t.hourly_rate
                    ? <>{inr(t.hourly_rate)} an hour × {Number(t.class_hours)} h = {inr(classFee(t.hourly_rate, Number(t.class_hours)))} a class<br /><span className="text-muted">about {inr(t.monthly_fee)} a month</span></>
                    : <>{inr(t.monthly_fee)} {t.type === "home_short" ? "in total" : "per month"}<br /><span className="text-muted">Set a fee per hour below</span></>}</Detail>
                  <Detail term="Started">{formatDate(t.start_date)}</Detail>
                </dl>
                {t.leave_notice_on && (
                  <p className="rounded-xl bg-[#FFE9BF] px-5 py-4 text-[17px] font-bold text-[#6B4000]">
                    Tutor gave notice on {formatDate(t.leave_notice_on)}, last class {formatDate(t.leave_last_day)}
                    {Date.parse(t.leave_last_day) - Date.parse(t.leave_notice_on) < 5 * 86400000 ? " (less than 5 days: the 40% fine may apply)." : "."} Arrange a replacement.
                  </p>
                )}
                <div className="grid items-start gap-4 rounded-2xl bg-lavender p-4 sm:p-5 xl:grid-cols-[3fr_2fr] xl:gap-8">
                  {t.status === "active" && t.hourly_rate ? (
                    <p className="text-[17px]">Billed per class: each class verified in <Link href="/admin/attendance" className={textLink}>Attendance</Link> is added to that month&apos;s bill.</p>
                  ) : t.status === "active" && (
                    <form action={addBill} className="flex flex-wrap items-end gap-3">
                      <input type="hidden" name="tuition_id" value={t.id} />
                      <label className={`${label} flex-[1_1_130px]`}>Bill month {billed + 1}
                        <input name="period_label" required minLength={3} maxLength={40} defaultValue={monthLabelIST()} className={`${input} w-full`} />
                      </label>
                      <label className={`${label} flex-[1_1_130px]`}>Fine (₹, optional)
                        <input name="fine" type="number" min={0} max={1000000} step={1} placeholder="0" className={`${input} w-full`} />
                      </label>
                      <SubmitButton className={`${btn} max-sm:w-full`} busy="Working…">Add bill</SubmitButton>
                    </form>
                  )}
                  <form action={setTuitionStatus} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={t.id} />
                    <label className={`${label} flex-[1_1_130px]`}>Status
                      <select name="status" defaultValue={t.status} className={`${input} w-full`}>
                        {Object.entries(tuitionStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </label>
                    <label className={`${label} flex-[1_1_100px]`}>₹ per hour
                      <input name="hourly_rate" type="number" min={1} max={10000} step={1} defaultValue={t.hourly_rate ?? ""} placeholder="e.g. 400" className={`${input} w-full`} />
                    </label>
                    <label className={`${label} flex-[1_1_90px]`}>Hours
                      <input name="class_hours" type="number" min={0.5} max={6} step={0.5} defaultValue={Number(t.class_hours)} className={`${input} w-full`} />
                    </label>
                    <label className={`${label} flex-[1_1_90px]`}>Days a week
                      <input name="days_per_week" type="number" min={1} max={7} step={1} defaultValue={t.days_per_week ?? ""} className={`${input} w-full`} />
                    </label>
                    <SubmitButton className={`${btnGhost} min-h-[50px]`} busy="Saving…">Update</SubmitButton>
                  </form>
                </div>
                {t.status !== "ended" && (
                  <form action={unassignTutor}>
                    <input type="hidden" name="tuition_id" value={t.id} />
                    <input type="hidden" name="back" value="/admin/tuitions" />
                    <Confirm label="Unassign the tutor" yes="Yes, unassign"
                      question="This tuition ends and its request goes back to Contacted, so you can assign another tutor. Past classes and bills stay." />
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
