import Link from "next/link";
import { Badge, card, Empty, name, PageTitle } from "@/components/admin/ui";
import { formatDate, one, todayIST } from "@/lib/admin";
import { requireRole } from "@/lib/auth";
import { feeText, tuitionTypeLabel, type TuitionType } from "@/lib/billing";
import { tuitionStatus } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";

export default async function ParentTuitions() {
  const user = await requireRole("parent");
  const db = await createClient();
  const { data: tuitions } = await db
    .from("tuitions")
    .select("id, student_label, type, monthly_fee, hourly_rate, start_date, status, tutor:profiles!tuitions_tutor_id_fkey(full_name)")
    .eq("parent_id", user.id)
    .order("created_at", { ascending: false });
  const today = Date.parse(todayIST());

  return (
    <>
      <PageTitle title="Tuitions" />
      {!tuitions?.length ? (
        <Empty>No tuitions yet. They appear here once classes are confirmed after the demo.</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {tuitions.map((t) => {
            const s = tuitionStatus[t.status as keyof typeof tuitionStatus];
            const daysIn = Math.floor((today - Date.parse(t.start_date)) / 86400000);
            return (
              <li key={t.id} className={`${card} flex flex-col gap-2`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={name}>{t.student_label}</p>
                    <p className="text-[17px] text-muted">
                      {tuitionTypeLabel[t.type as TuitionType]} · tutor {one(t.tutor as { full_name: string | null }[] | null)?.full_name ?? "—"} · {feeText(t.hourly_rate, t.monthly_fee, t.type === "home_short")} · since {formatDate(t.start_date)}
                    </p>
                  </div>
                  <Badge tone={s.tone}>{s.label}</Badge>
                </div>
                {t.status === "active" && daysIn <= 7 && (
                  <p className="text-[17px]">
                    Not happy with the tutor? You can get a <span className="font-semibold">free replacement</span> in the first week.{" "}
                    <Link href={`/parent/support?tuition=${t.id}&kind=replacement`} className="font-bold text-primary underline underline-offset-4">Ask for a replacement</Link>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
