import { arrived, checkCode, requestLeave } from "@/app/teacher/actions";
import { Badge, btn, btnGhost, card, Empty, input, name, Notice, PageTitle } from "@/components/admin/ui";
import { formatDate, todayIST } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import type { ClassRow } from "@/lib/attendance";
import { classFee, inr, monthlyFromHourly, tuitionTypeLabel, type TuitionType } from "@/lib/billing";
import { tuitionStatus } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/SubmitButton";

// What happened after I've Arrived or a code, shown under that tuition.
const ATT: Record<string, { ok: boolean; text: string }> = {
  sent: { ok: true, text: "Code sent to the parent's dashboard. Ask them for the 6-digit code; it works for 5 minutes." },
  ok: { ok: true, text: "Arrival verified. This class is added to your earnings." },
  expired: { ok: false, text: "That code has expired. Press Get a new code." },
  locked: { ok: false, text: "5 wrong tries, so that code is blocked. Press Get a new code." },
  used: { ok: false, text: "This class is already verified." },
  no_code: { ok: false, text: "No code yet. Press I've Arrived first." },
  bad_code: { ok: false, text: "Please type the 6 digits of the code." },
  already_verified: { ok: false, text: "Today's class is already verified." },
  too_many_codes: { ok: false, text: "That's 5 codes for today. Please call HomeTutorsWorld; we can mark the class for you." },
  not_your_class: { ok: false, text: "This tuition isn't open for attendance. Please call HomeTutorsWorld." },
};
const attMessage = (a: string) =>
  a.startsWith("wrong-") ? { ok: false, text: `Wrong code. ${a.slice(6)} ${a.slice(6) === "1" ? "try" : "tries"} left.` } : (ATT[a] ?? { ok: false, text: "That didn't work. Please try again, or call HomeTutorsWorld." });
const how = (c: ClassRow) => (c.status === "arrived" ? "Waiting for code" : c.method === "otp" ? "Verified with code" : "Marked by HomeTutorsWorld");

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export default async function TeacherTuitions({ searchParams }: PageProps<"/teacher/tuitions">) {
  const sp = await searchParams;
  const user = await requireRole("teacher");
  const db = await createClient();
  const { data: tuitions } = await db
    .from("tuitions")
    .select("id, student_label, type, monthly_fee, hourly_rate, class_hours, days_per_week, start_date, status, leave_notice_on, leave_last_day, parent_id")
    .eq("tutor_id", user.id)
    .order("created_at", { ascending: false });
  const { data: classRows } = await db.rpc("my_classes");
  const classes = (classRows ?? []) as ClassRow[];
  const att = typeof sp.att === "string" ? attMessage(sp.att) : null;
  const today = todayIST();
  const minLastDay = new Date(Date.parse(today) + 5 * 86400000).toISOString().slice(0, 10);

  return (
    <>
      <PageTitle title="My tuitions" />
      <Notice sp={sp} />
      {!tuitions?.length ? (
        <Empty>No tuitions yet. They appear here once a family confirms after the demo class.</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {tuitions.map((t) => {
            const s = tuitionStatus[t.status as keyof typeof tuitionStatus];
            const mine = classes.filter((c) => c.tuition_id === t.id);
            const todays = mine.find((c) => c.class_date.slice(0, 10) === today);
            const thisMonth = mine.filter((c) => c.status === "verified" && c.class_date.slice(0, 7) === today.slice(0, 7));
            const notice = t.leave_notice_on && t.leave_last_day ? daysBetween(t.leave_notice_on, t.leave_last_day) : null;
            return (
              <li key={t.id} id={`t${t.id}`} className={`${card} flex scroll-mt-28 flex-col gap-3`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={name}>{t.student_label}</p>
                    <p className="text-[17px] text-muted">
                      {tuitionTypeLabel[t.type as TuitionType]} · {t.hourly_rate
                        ? `${inr(t.hourly_rate)} an hour × ${Number(t.class_hours)} h a class${t.days_per_week ? ` · about ${inr(monthlyFromHourly(t.hourly_rate, Number(t.class_hours), t.days_per_week))} a month` : ""}`
                        : `${inr(t.monthly_fee)}${t.type === "home_short" ? " total" : " / month"}`} · since {formatDate(t.start_date)}
                    </p>
                  </div>
                  <Badge tone={s.tone}>{s.label}</Badge>
                </div>
                {t.status === "active" && t.parent_id && (
                  <section aria-label="Today's attendance" className="flex flex-col gap-3 rounded-2xl bg-lavender p-4 sm:p-5">
                    {todays?.status === "verified" ? (
                      <p className="text-[17px] font-bold text-success">✓ Today&apos;s class is verified ({how(todays).toLowerCase()}).</p>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-3">
                          <form action={arrived}>
                            <input type="hidden" name="tuition_id" value={t.id} />
                            <SubmitButton className={todays ? btnGhost : btn} busy="Sending code…">{todays ? "Get a new code" : "I've Arrived"}</SubmitButton>
                          </form>
                          <p className="text-base text-muted">{todays ? "The parent can see the code in their dashboard." : "Press when you reach the student's home. The parent gets a code."}</p>
                        </div>
                        {todays && (
                          <form action={checkCode} className="flex flex-wrap items-end gap-3">
                            <input type="hidden" name="session_id" value={todays.id} />
                            <input type="hidden" name="tuition_id" value={t.id} />
                            <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Code from the parent
                              <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="6 digits"
                                className={`${input} w-[11ch] text-center font-display text-[22px] tracking-[0.2em]`} />
                            </label>
                            <SubmitButton className={btn} busy="Checking…">Verify</SubmitButton>
                          </form>
                        )}
                      </>
                    )}
                    {att && sp.att && (
                      <p role={att.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-base font-bold ${att.ok ? "bg-[#DDF5E7] text-[#14603A]" : "bg-[#FDE7E4] text-[#A32015]"}`}>{att.text}</p>
                    )}
                    <p className="text-base">
                      This month: <strong>{thisMonth.length} class{thisMonth.length === 1 ? "" : "es"} verified</strong>
                      {t.hourly_rate ? <> · you get <strong>{inr(thisMonth.reduce((s, c) => s + (c.tutor_payout ?? 0), 0))}</strong> after the service charge ({inr(classFee(t.hourly_rate, Number(t.class_hours)))} a class)</> : null}
                    </p>
                  </section>
                )}
                {mine.length > 0 && (
                  <details>
                    <summary className="cursor-pointer text-[17px] font-semibold text-primary">Class history</summary>
                    <ul className="mt-2 flex flex-col divide-y divide-line text-base">
                      {mine.slice(0, 20).map((c) => (
                        <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
                          <span>{formatDate(c.class_date)}</span>
                          <Badge tone={c.status === "arrived" ? "amber" : c.method === "otp" ? "green" : "violet"}>{how(c)}</Badge>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {notice !== null ? (
                  <p className="text-[17px]">
                    You gave notice on {formatDate(t.leave_notice_on)}; last class {formatDate(t.leave_last_day)}.
                    {notice < 5 && <span className="font-semibold text-[#B42318]"> That&apos;s less than 5 days&apos; notice, so a 40% fine may apply.</span>}
                  </p>
                ) : (
                  t.status === "active" && (
                    <details>
                      <summary className="cursor-pointer text-[17px] font-semibold text-primary">I need to leave this tuition</summary>
                      <form action={requestLeave} className="mt-3 flex flex-wrap items-end gap-3">
                        <input type="hidden" name="id" value={t.id} />
                        <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Last class date
                          <input type="date" name="last_day" required min={today} defaultValue={minLastDay} className={input} />
                        </label>
                        <SubmitButton className={btnGhost} busy="Working…">Give notice</SubmitButton>
                        <p className="basis-full text-base text-muted">The terms need 5 days&apos; notice. Leaving sooner can mean a 40% fine.</p>
                      </form>
                    </details>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
