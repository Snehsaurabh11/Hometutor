import { notFound } from "next/navigation";
import { z } from "zod";
import Link from "next/link";
import { messageTutor, removeTutor, unassignTutor, updateTutor } from "@/app/admin/actions";
import { Back, Badge, btn, card, Confirm, ContactButtons, Detail, h2, input, label, Notice, PageTitle, textLink } from "@/components/admin/ui";
import { MessageThread } from "@/components/MessageThread";
import { adminDb, formatDate } from "@/lib/admin";
import { inr } from "@/lib/billing";
import { DOC_TYPES, docLabel, hasAllDocs } from "@/lib/files";
import { tutorStatus } from "@/lib/labels";
import { timeRange } from "@/lib/tutorProfile";
import { SubmitButton } from "@/components/SubmitButton";

const gender: Record<string, string> = { female: "Female", male: "Male", other: "Other" };
const grid = "grid gap-x-8 gap-y-4 sm:grid-cols-2";

export default async function TutorProfilePage({ params, searchParams }: PageProps<"/admin/tutors/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await adminDb();
  const [{ data: t }, { data: d }, { data: p }, { data: files }, { data: messages }, { data: assigned }, { data: running }] = await Promise.all([
    db.from("profiles").select("full_name, email, phone, created_at").eq("id", id).eq("role", "teacher").maybeSingle(),
    db.from("tutor_details").select("status, registration_paid_on, failed_assignments, admin_notes").eq("tutor_id", id).maybeSingle(),
    db.from("tutor_profiles").select("*").eq("tutor_id", id).maybeSingle(),
    db.storage.from("tutor-docs").list(id, { limit: 100 }),
    db.from("tutor_messages").select("id, created_at, from_admin, body").eq("tutor_id", id).order("id", { ascending: false }).limit(100),
    db.from("tutor_requests").select("id, need, parent_name, status").eq("assigned_tutor_id", id).not("status", "in", "(closed,cancelled)").order("id", { ascending: false }),
    db.from("tuitions").select("id, request_id, student_label").eq("tutor_id", id).neq("status", "ended"),
  ]);
  // Everything this tutor is matched with: open requests, plus running tuitions not tied to one of them.
  const matches = [
    ...(assigned ?? []).map((r) => ({ key: `r${r.id}`, request_id: r.id, tuition_id: null as number | null, label: `${r.need} · ${r.parent_name}`, href: `/admin/requests/${r.id}` })),
    ...(running ?? []).filter((x) => !(assigned ?? []).some((r) => r.id === x.request_id))
      .map((x) => ({ key: `t${x.id}`, request_id: null as number | null, tuition_id: x.id, label: x.student_label, href: "/admin/tuitions" })),
  ];
  if (!t) notFound();

  // 10-minute links: the bucket is private.
  const docs = files ?? [];
  const { data: links } = docs.length ? await db.storage.from("tutor-docs").createSignedUrls(docs.map((f) => `${id}/${f.name}`), 600) : { data: [] };
  const s = tutorStatus[(d?.status ?? "pending") as keyof typeof tutorStatus];
  const title = t.full_name ?? t.email ?? "Tutor";

  return (
    <>
      <Back href="/admin/tutors">All tutors</Back>
      <PageTitle title={title}><ContactButtons phone={t.phone} email={t.email} /></PageTitle>
      <div className="flex flex-wrap gap-2">
        <Badge tone={s.tone}>{s.label}</Badge>
        <Badge tone={d?.registration_paid_on ? "green" : "amber"}>{d?.registration_paid_on ? `₹300 paid ${formatDate(d.registration_paid_on)}` : "₹300 not paid"}</Badge>
        <Badge tone={hasAllDocs(docs.map((f) => f.name)) ? "green" : "amber"}>{hasAllDocs(docs.map((f) => f.name)) ? "All documents uploaded" : "Documents missing"}</Badge>
        <Badge tone={p?.terms_accepted_at ? "green" : "amber"}>{p?.terms_accepted_at ? `Terms accepted ${formatDate(p.terms_accepted_at)}` : "Terms not accepted"}</Badge>
        {(d?.failed_assignments ?? 0) >= 2 && <Badge tone="red">{d?.failed_assignments} failed assignments</Badge>}
      </div>
      <Notice sp={sp} />

      <section className={`${card} flex flex-col gap-5`}>
        <h2 className={h2}>Teaching</h2>
        <dl className={grid}>
          <Detail term="Subjects" wide>{p?.subjects}</Detail>
          <Detail term="Classes and exams">{p?.classes}</Detail>
          <Detail term="Areas">{p?.areas}</Detail>
          <Detail term="Qualification">{p?.qualification}</Detail>
          <Detail term="Experience">{p?.experience_years != null && `${p.experience_years} ${p.experience_years === 1 ? "year" : "years"}`}</Detail>
          <Detail term="Teaches">{[p?.teaches_home && "At the student's home", p?.teaches_online && "Online"].filter(Boolean).join(", ")}</Detail>
          <Detail term="Expected fee">{p?.hourly_fee ? `${inr(p.hourly_fee)} per hour` : p?.expected_fee ? `${inr(p.expected_fee)} per month (older answer)` : null}</Detail>
          <Detail term="Weekdays">{timeRange(p?.weekday_from, p?.weekday_to)}</Detail>
          <Detail term="Weekends">{timeRange(p?.weekend_from, p?.weekend_to)}</Detail>
          {p?.availability && !p.weekday_from && !p.weekend_from && <Detail term="Availability (older answer)" wide>{p.availability}</Detail>}
        </dl>
      </section>

      <div className="grid gap-5 md:gap-7 xl:grid-cols-2">
        <section className={`${card} flex min-w-0 flex-col gap-5`}>
          <h2 className={h2}>Contact</h2>
          <dl className={grid}>
            <Detail term="Mobile">{t.phone}</Detail>
            <Detail term="Email">{t.email}</Detail>
            <Detail term="Gender">{gender[p?.gender ?? ""]}</Detail>
            <Detail term="Joined">{formatDate(t.created_at)}</Detail>
            <Detail term="Reference" wide>{[p?.reference_name, p?.reference_phone].filter(Boolean).join(", ")}</Detail>
          </dl>
        </section>
        <section className={`${card} flex min-w-0 flex-col gap-5`}>
          <h2 className={h2}>Payment details</h2>
          <dl className={grid}>
            <Detail term="UPI ID">{p?.upi_id}</Detail>
            <Detail term="UPI mobile number">{p?.upi_phone}</Detail>
            <Detail term="Bank account">{p?.bank_account_number}</Detail>
            <Detail term="IFSC">{p?.bank_ifsc}</Detail>
            <Detail term="Account holder" wide>{p?.bank_account_name}</Detail>
          </dl>
        </section>
      </div>

      <section className={`${card} flex flex-col gap-4`}>
        <h2 className={h2}>Documents</h2>
        {docs.length ? (
          <ul className="flex flex-col gap-2">
            {docs.map((f) => {
              const url = links?.find((l) => l.path === `${id}/${f.name}`)?.signedUrl;
              return (
                <li key={f.name} className="rounded-xl bg-lavender px-4 py-3 text-[17px]">
                  {url ? <a href={url} target="_blank" rel="noopener noreferrer" className={textLink}>{docLabel(f.name)}</a> : docLabel(f.name)}
                  {f.created_at && <span className="text-muted">, {formatDate(f.created_at)}</span>}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-[17px] text-muted">Nothing uploaded yet. Tutors need to upload: {Object.values(DOC_TYPES).join(", ").toLowerCase().replace("id proof", "ID proof")}.</p>
        )}
      </section>

      <MessageThread messages={messages ?? []} viewer="admin" other={title} action={messageTutor} tutorId={id} />

      <form action={updateTutor} className={`${card} grid gap-5 sm:grid-cols-2 xl:grid-cols-3`}>
        <div className="sm:col-span-full">
          <h2 className={h2}>Verify and manage</h2>
          <p className="mt-1 text-base text-muted">₹300 registration, valid 1 year from the first tuition. Two failed assignments in a row can cancel a registration.</p>
        </div>
        <input type="hidden" name="tutor_id" value={id} />
        <label className={label}>Status
          <select name="status" defaultValue={d?.status ?? "pending"} className={input}>
            {Object.entries(tutorStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <label className={label}>₹300 paid on
          <input type="date" name="registration_paid_on" defaultValue={d?.registration_paid_on ?? ""} className={input} />
        </label>
        <label className={label}>Failed assignments
          <input type="number" name="failed_assignments" min={0} max={100} defaultValue={d?.failed_assignments ?? 0} className={input} />
        </label>
        <label className={`${label} sm:col-span-full`}>Notes (only admins see these)
          <textarea name="admin_notes" maxLength={2000} rows={3} defaultValue={d?.admin_notes ?? ""} className={`${input} h-auto py-3`} />
        </label>
        <div className="sm:col-span-full"><SubmitButton className={`${btn} w-full sm:w-auto`} busy="Saving…">Save changes</SubmitButton></div>
      </form>
      <section className={`${card} flex flex-col gap-4`}>
        <h2 className={h2}>Students</h2>
        {!matches.length ? (
          <p className="text-[17px] text-muted">Not assigned to any family right now.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {matches.map((m) => (
              <li key={m.key} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <Link href={m.href} className={`${textLink} min-w-0 py-2 [overflow-wrap:anywhere]`}>{m.label}</Link>
                <form action={unassignTutor}>
                  <input type="hidden" name="request_id" value={m.request_id ?? ""} />
                  <input type="hidden" name="tuition_id" value={m.tuition_id ?? ""} />
                  <input type="hidden" name="back" value={`/admin/tutors/${id}`} />
                  <Confirm label="Unassign" yes="Yes, unassign"
                    question="This tutor comes off this family. Any running tuition ends and the request goes back to Contacted. Past classes and bills stay." />
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form action={removeTutor} className={`${card} flex flex-col gap-3`}>
        <h2 className={h2}>Remove this tutor</h2>
        <p className="text-[17px] text-muted">
          {d?.status === "cancelled" ? "This tutor's registration is already cancelled, so they can't use the tutor dashboard or be assigned. " : ""}
          Removing unassigns them from every family, ends their running tuitions and cancels their registration. Their past classes, bills and payouts are kept so the accounts still add up.
        </p>
        <input type="hidden" name="tutor_id" value={id} />
        <Confirm label="Remove tutor" yes="Yes, remove this tutor"
          question={<>Remove {t.full_name ?? t.email}? To let them back in later, set their status to Verified above; you&apos;d then assign them again.</>} />
      </form>
    </>
  );
}
