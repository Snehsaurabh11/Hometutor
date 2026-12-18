import { updateRates } from "@/app/admin/actions";
import { btn, card, h2, input, label, Notice, PageTitle } from "@/components/admin/ui";
import { adminDb } from "@/lib/admin";
import { TUITION_TYPES, tuitionTypeLabel } from "@/lib/billing";
import { SubmitButton } from "@/components/SubmitButton";

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  const sp = await searchParams;
  const db = await adminDb();
  const { data: rules } = await db.from("service_charge_rules").select("type, first_month_pct, later_month_pct");
  const byType = new Map((rules ?? []).map((r) => [r.type, r]));

  return (
    <>
      <PageTitle title="Settings" />
      <Notice sp={sp} />
      <form action={updateRates} className={`${card} flex flex-col gap-5`}>
        <div>
          <h2 className={h2}>Service charge rates</h2>
          <p className="text-[17px] text-muted">
            Percent of the tuition fee HomeTutorsWorld keeps. Leave a box empty if there&apos;s no rate yet; bills can&apos;t be made for that type until it&apos;s set.
            Changes apply to new bills only.
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {TUITION_TYPES.map((t) => {
            const r = byType.get(t);
            return (
              <li key={t} className="grid grid-cols-2 items-end gap-x-4 gap-y-3 rounded-2xl bg-lavender p-4 md:grid-cols-[2fr_1fr_1fr] md:items-center">
                <span className="text-lg font-bold leading-snug max-md:col-span-2">{tuitionTypeLabel[t]}</span>
                <label className={label}>Month 1 (%)
                  <input name={`${t}_first`} type="number" min={0} max={100} step={0.01} defaultValue={r?.first_month_pct ?? ""} className={`${input} w-full`} />
                </label>
                {t === "home_short" ? (
                  <span className="text-base text-muted">Billed once, on the total fee<input type="hidden" name={`${t}_later`} value="" /></span>
                ) : (
                  <label className={label}>Later months (%)
                    <input name={`${t}_later`} type="number" min={0} max={100} step={0.01} defaultValue={r?.later_month_pct ?? ""} className={`${input} w-full`} />
                  </label>
                )}
              </li>
            );
          })}
        </ul>
        <div><SubmitButton className={btn} busy="Saving…">Save rates</SubmitButton></div>
      </form>
    </>
  );
}
