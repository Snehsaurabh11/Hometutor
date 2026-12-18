import Link from "next/link";
import { notFound } from "next/navigation";
import { createTuition, deleteRequests, unassignTutor, updateRequest } from "@/app/admin/actions";
import { Back, Badge, btn, card, Confirm, ContactButtons, Detail, h2, input, label, Notice, PageTitle, textLink } from "@/components/admin/ui";
import { adminDb, formatDate, todayIST } from "@/lib/admin";
import { TUITION_TYPES, tuitionTypeLabel } from "@/lib/billing";
import { requestStatus } from "@/lib/labels";
import { SubmitButton } from "@/components/SubmitButton";

export default async function RequestDetail({ params, searchParams }: PageProps<"/admin/requests/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^\d+$/.test(id)) notFound();
  const db = await adminDb();

  const [{ data: r }, { data: tutors }, { data: details }, { data: feedback }] = await Promise.all([
    db.from("tutor_requests").select("*").eq("id", id).maybeSingle(),
    db.from("profiles").select("id, full_name, email").eq("role", "teacher").order("full_name"),
    db.from("tutor_details").select("tutor_id, status"),
    db.from("demo_feedback").select("rating, continue_with_tutor, comments, created_at").eq("request_id", id).maybeSingle(),
  ]);
  if (!r) notFound();

  const statusOf = new Map((details ?? []).map((d) => [d.tutor_id, d.status]));
  // Verified tutors first; blocked or cancelled tutors can't be assigned.
  const assignable = (tutors ?? [])
    .filter((t) => !["blocked", "cancelled"].includes(statusOf.get(t.id) ?? "pending"))
    .sort((a, b) => Number(statusOf.get(b.id) === "verified") - Number(statusOf.get(a.id) === "verified"));

  const status = requestStatus[r.status as keyof typeof requestStatus];

  return (
    <>
      <Back href="/admin/requests">All requests</Back>
      <PageTitle title={`Request ${r.id}`}><ContactButtons phone={r.phone} /></PageTitle>
      <Notice sp={sp} />

      <section className={`${card} flex flex-col gap-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className={h2}>{r.need}</h2>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
          <Detail term="Parent">{r.parent_id ? <Link href={`/admin/parents/${r.parent_id}`} className={textLink}>{r.parent_name}</Link> : r.parent_name}</Detail>
          <Detail term="Phone">{r.phone}</Detail>
          <Detail term="Area">{r.area}</Detail>
          <Detail term="Where">{r.mode === "home" ? "At home" : r.mode === "online" ? "Online" : null}</Detail>
          <Detail term="For how long">{r.term === "long" ? "More than a month" : r.term === "short" ? "Up to a month" : null}</Detail>
          <Detail term="Preferred time">{r.timings}</Detail>
          <Detail term="Received">{formatDate(r.created_at)}</Detail>
          <Detail term="Sent from">{r.parent_id ? "A parent account" : "The website form, no account"}</Detail>
          {r.assigned_tutor_id && (
            <Detail term="Tutor">
              <Link href={`/admin/tutors/${r.assigned_tutor_id}`} className={textLink}>View tutor profile</Link>
              <span className="block text-base font-normal">{r.tutor_response === "accepted" ? `Accepted ${formatDate(r.tutor_responded_at)}` : "Waiting for the tutor's answer"}</span>
            </Detail>
          )}
          {feedback && (
            <Detail term="Demo feedback (only admins see this)" wide>
              {feedback.rating} out of 5, {feedback.continue_with_tutor ? "wants to continue" : "wants a different tutor"}{feedback.comments ? `: “${feedback.comments}”` : ""}
            </Detail>
          )}
        </dl>
      </section>

      <form action={updateRequest} className={`${card} grid gap-4 sm:grid-cols-2`}>
        <h2 className={`${h2} sm:col-span-2`}>Manage</h2>
        <input type="hidden" name="id" value={r.id} />
        <label className={label}>Status
          <select name="status" defaultValue={r.status} className={input}>
            {Object.entries(requestStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <label className={label}>Assigned tutor
          <select name="assigned_tutor_id" defaultValue={r.assigned_tutor_id ?? ""} className={input}>
            <option value="">Not assigned</option>
            {assignable.map((t) => (
              <option key={t.id} value={t.id}>
                {(t.full_name ?? t.email) + (statusOf.get(t.id) === "verified" ? " ✓ verified" : " (not verified yet)")}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>Fee per hour (₹)
          <input name="hourly_fee" type="number" min={1} max={10000} step={1} defaultValue={r.hourly_fee ?? ""} placeholder={r.monthly_fee ? `Was ₹${r.monthly_fee} a month` : "e.g. 400"} className={input} />
        </label>
        <label className={`${label} sm:col-span-2`}>Notes (only admins see these)
          <textarea name="admin_notes" maxLength={2000} rows={3} defaultValue={r.admin_notes ?? ""} className={`${input} h-auto py-3`} />
        </label>
        <div className="sm:col-span-2"><SubmitButton className={btn} busy="Saving…">Save changes</SubmitButton></div>
      </form>

      {r.assigned_tutor_id && r.status !== "cancelled" && (
        <form action={createTuition} className={`${card} grid gap-4 sm:grid-cols-2`}>
          <div className="sm:col-span-2">
            <h2 className={h2}>Start the tuition</h2>
            <p className="text-[17px] text-muted">After a successful demo. Creates the tuition for billing and marks this request Confirmed.</p>
          </div>
          <input type="hidden" name="request_id" value={r.id} />
          <input type="hidden" name="tutor_id" value={r.assigned_tutor_id} />
          <label className={label}>Student / tuition name
            <input name="student_label" required minLength={2} maxLength={120} defaultValue={`${r.need} · ${r.parent_name}`.slice(0, 120)} className={input} />
          </label>
          <label className={label}>Type
            <select name="type" required defaultValue="home_long" className={input}>
              {TUITION_TYPES.map((t) => <option key={t} value={t}>{tuitionTypeLabel[t]}</option>)}
            </select>
          </label>
          <label className={label}>Fee per hour (₹)
            <input name="hourly_rate" type="number" required min={1} max={10000} step={1} defaultValue={r.hourly_fee ?? ""} placeholder="e.g. 400" className={input} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className={label}>Hours a class
              <input name="class_hours" type="number" min={0.5} max={6} step={0.5} defaultValue={1} className={input} />
            </label>
            <label className={label}>Days a week
              <input name="days_per_week" type="number" required min={1} max={7} step={1} placeholder="e.g. 3" className={input} />
            </label>
          </div>
          <p className="self-end text-base text-muted sm:col-span-2">Each class is billed at the fee per hour when its attendance is verified. Parents and tutors see the month&apos;s total.</p>
          <label className={label}>Start date
            <input name="start_date" type="date" required defaultValue={todayIST()} className={input} />
          </label>
          <div className="sm:col-span-2"><SubmitButton className={btn} busy="Working…">Create tuition</SubmitButton></div>
        </form>
      )}

      <section className={`${card} flex flex-col gap-4`}>
        <h2 className={h2}>Remove or delete</h2>
        {r.assigned_tutor_id && (
          <form action={unassignTutor}>
            <input type="hidden" name="request_id" value={r.id} />
            <input type="hidden" name="back" value={`/admin/requests/${r.id}`} />
            <Confirm label="Unassign the tutor" yes="Yes, unassign"
              question={<>The tutor comes off this request and any running tuition for it ends. The request goes back to Contacted so you can assign someone else. Past classes and bills stay.</>} />
          </form>
        )}
        <form action={deleteRequests}>
          <input type="hidden" name="ids" value={r.id} />
          <Confirm label="Delete this request" yes="Yes, delete it for ever"
            question={<>Request {r.id} and its demo feedback are deleted for good. This can&apos;t be undone.{r.assigned_tutor_id ? " If it has a running tuition, unassign the tutor first." : ""}</>} />
        </form>
      </section>
    </>
  );
}
