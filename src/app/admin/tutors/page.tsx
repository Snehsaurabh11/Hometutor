import Link from "next/link";
import { Badge, btn, btnGhost, card, Empty, name, PageTitle, TabLink, Tabs } from "@/components/admin/ui";
import { adminDb } from "@/lib/admin";
import { inr } from "@/lib/billing";
import { tutorStatus } from "@/lib/labels";

type Status = keyof typeof tutorStatus;

export default async function TutorsPage({ searchParams }: PageProps<"/admin/tutors">) {
  const sp = await searchParams;
  const show = typeof sp.status === "string" && sp.status in tutorStatus ? sp.status : "all";
  const db = await adminDb();
  const [{ data: tutors }, { data: details }, { data: profiles }, { data: waiting }] = await Promise.all([
    db.from("profiles").select("id, full_name, email, phone").eq("role", "teacher").order("created_at", { ascending: false }),
    db.from("tutor_details").select("tutor_id, status"),
    db.from("tutor_profiles").select("tutor_id, subjects, classes, areas, experience_years, hourly_fee"),
    db.rpc("tutors_waiting"),
  ]);
  const statusOf = new Map((details ?? []).map((d) => [d.tutor_id, d.status as Status]));
  const profileOf = new Map((profiles ?? []).map((p) => [p.tutor_id, p]));
  const needsReply = new Set((waiting ?? []) as string[]);
  // Tutors waiting for an answer come first.
  const rows = (tutors ?? [])
    .map((t) => ({ ...t, status: statusOf.get(t.id) ?? ("pending" as Status), reply: needsReply.has(t.id) }))
    // Removed tutors stay in the database but only show under their own tab.
    .filter((t) => (show === "all" ? t.status !== "cancelled" : t.status === show))
    .sort((a, b) => Number(b.reply) - Number(a.reply));

  return (
    <>
      <PageTitle title="Tutors" />
      <Tabs>
        <TabLink href="/admin/tutors" active={show === "all"}>All</TabLink>
        {Object.entries(tutorStatus).map(([k, v]) => <TabLink key={k} href={`/admin/tutors?status=${k}`} active={show === k}>{k === "cancelled" ? "Removed" : v.label}</TabLink>)}
      </Tabs>
      {show === "cancelled" && (
        <p className="text-[17px] text-muted">Removed tutors are kept in the database for your records: profile, documents, classes and payouts. They can&apos;t use the tutor dashboard or be assigned, and they don&apos;t appear anywhere else.</p>
      )}
      {!rows.length ? (
        <Empty>{show === "all" ? "No tutors have signed up yet." : "No tutors here."}</Empty>
      ) : (
        <ul className="grid gap-4 md:gap-5 xl:grid-cols-2">
          {rows.map((t) => {
            const p = profileOf.get(t.id);
            const s = tutorStatus[t.status];
            const facts = [
              ["Subjects", p?.subjects],
              ["Classes", p?.classes],
              ["Areas", p?.areas],
              ["Experience", p?.experience_years != null && `${p.experience_years} ${p.experience_years === 1 ? "year" : "years"}`],
              ["Fee", p?.hourly_fee && `${inr(p.hourly_fee)} per hour`],
            ] as const;
            return (
              <li key={t.id} className={`${card} flex min-w-0 flex-col gap-4`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className={`${name} min-w-0 [overflow-wrap:anywhere]`}>{t.full_name ?? t.email}</h2>
                  <div className="flex flex-wrap gap-2">
                    {t.reply && <Badge tone="red">New message</Badge>}
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </div>
                </div>
                <dl className="grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[17px] leading-snug">
                  {facts.map(([term, value]) => (
                    <div key={term} className="contents">
                      <dt className="text-muted">{term}</dt>
                      <dd className="line-clamp-2 font-semibold [overflow-wrap:anywhere]">{value || "Not given"}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto flex flex-wrap gap-2.5">
                  <Link href={`/admin/tutors/${t.id}`} className={btn}>View profile</Link>
                  {t.phone && <a href={`tel:${t.phone}`} className={btnGhost}>Call</a>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
