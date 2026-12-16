import { requestLeave } from "@/app/teacher/actions";
import { Badge, btnGhost, card, Empty, input, name, Notice, PageTitle } from "@/components/admin/ui";
import { formatDate, todayIST } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import { inr, tuitionTypeLabel, type TuitionType } from "@/lib/billing";
import { tuitionStatus } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export default async function TeacherTuitions({ searchParams }: PageProps<"/teacher/tuitions">) {
  const sp = await searchParams;
  const user = await requireRole("teacher");
  const db = await createClient();
  const { data: tuitions } = await db
    .from("tuitions")
    .select("id, student_label, type, monthly_fee, start_date, status, leave_notice_on, leave_last_day")
    .eq("tutor_id", user.id)
    .order("created_at", { ascending: false });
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
            const notice = t.leave_notice_on && t.leave_last_day ? daysBetween(t.leave_notice_on, t.leave_last_day) : null;
            return (
              <li key={t.id} className={`${card} flex flex-col gap-3`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={name}>{t.student_label}</p>
                    <p className="text-[17px] text-muted">{tuitionTypeLabel[t.type as TuitionType]} · {inr(t.monthly_fee)}{t.type === "home_short" ? " total" : " / month"} · since {formatDate(t.start_date)}</p>
                  </div>
                  <Badge tone={s.tone}>{s.label}</Badge>
                </div>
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
                        <button type="submit" className={btnGhost}>Give notice</button>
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
