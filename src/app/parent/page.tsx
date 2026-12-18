import Link from "next/link";
import { giveFeedback } from "@/app/parent/actions";
import { Badge, btnGhost, card, Empty, h2, input, name, Notice } from "@/components/admin/ui";
import { ArrivalCodes } from "@/components/parent/ArrivalCodes";
import { ReviewPanel } from "@/components/parent/ReviewPanel";
import { TableArt } from "@/components/TableArt";
import { formatDate, todayIST } from "@/lib/admin";
import { attendance, type ClassRow } from "@/lib/attendance";
import { requireRole } from "@/lib/auth";
import { classFee, feeText, inr, monthlyFromHourly, type ParentFee } from "@/lib/billing";
import { requestStatus } from "@/lib/labels";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/SubmitButton";

type MyRequest = {
  id: number; created_at: string; need: string; area: string; mode: string | null; term: string | null; timings: string | null;
  status: keyof typeof requestStatus; monthly_fee: number | null; hourly_fee: number | null; tutor_name: string | null; tutor_qualification: string | null;
  tutor_experience: number | null; tutor_verified: boolean; feedback_given: boolean;
};

// Parent-facing wording for each request status.
const parentStatus: Record<keyof typeof requestStatus, string> = {
  new: "Received: we'll call you soon",
  contacted: "We're finding the right tutor",
  tutor_assigned: "Tutor found",
  demo_scheduled: "Demo class scheduled",
  confirmed: "Classes confirmed",
  closed: "Closed",
  cancelled: "Cancelled",
};

type Tuition = {
  id: number; request_id: number | null; student_label: string; type: string; monthly_fee: number; hourly_rate: number | null;
  class_hours: number; days_per_week: number | null; start_date: string; status: string;
};

const STEPS = ["Request sent", "Tutor found", "Free demo class", "Classes running"];
// Which step a request is on (0-based): the ones before it are done.
const stepOf = (r: MyRequest, running: boolean) =>
  running ? 3 : r.status === "confirmed" || r.feedback_given ? 3 : r.status === "demo_scheduled" || r.status === "tutor_assigned" ? 2 : 1;
const classWords = (c: ClassRow) =>
  c.status === "arrived" ? "Tutor arrived · waiting for your code" : c.method === "otp" ? "Arrival verified with your code" : "Marked present by HomeTutorsWorld";

function greeting() {
  const h = Number(new Date().toLocaleString("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function ParentHome({ searchParams }: PageProps<"/parent">) {
  const sp = await searchParams;
  const user = await requireRole("parent");
  const db = await createClient();
  const [{ data }, { data: tuitionRows }, { data: feeRows }, { data: classRows }, { data: review }, codes] = await Promise.all([
    db.rpc("my_requests"),
    db.from("tuitions").select("id, request_id, student_label, type, monthly_fee, hourly_rate, class_hours, days_per_week, start_date, status").eq("parent_id", user.id).order("created_at", { ascending: false }),
    db.rpc("my_fees"),
    db.rpc("my_classes"),
    db.from("site_reviews").select("id").eq("parent_id", user.id).maybeSingle(),
    attendance({ action: "codes" }),
  ]);
  const requests = (data ?? []) as unknown as MyRequest[];
  const tuitions = (tuitionRows ?? []) as Tuition[];
  const fees = (feeRows ?? []) as ParentFee[];
  const classes = (classRows ?? []) as ClassRow[];

  // The request this page is about: the newest one still going, preferring one with a tutor.
  const open = requests.filter((r) => !["closed", "cancelled"].includes(r.status));
  const focus = open.find((r) => r.tutor_name) ?? open[0] ?? null;
  const tuition = tuitions.find((t) => t.status === "active" && (t.request_id === focus?.id || !focus)) ?? tuitions.find((t) => t.status === "active") ?? null;
  const running = Boolean(tuition);
  const today = todayIST();
  const month = new Date().toLocaleDateString("en-IN", { month: "long", timeZone: "Asia/Kolkata" });
  const monthClasses = classes.filter((c) => c.tuition_id === tuition?.id && c.status === "verified" && c.class_date.slice(0, 7) === today.slice(0, 7));
  const toPay = fees.filter((f) => !f.parent_paid_on && f.tuition_id === tuition?.id).reduce((s, f) => s + f.fee, 0);
  const first = user.name?.split(" ")[0];
  const step = focus ? stepOf(focus, running) : 0;
  const showReview = !review && requests.some((r) => r.tutor_name);

  return (
    <>
      <ArrivalCodes first={codes.codes ?? []} />
      <Notice sp={sp} />
      {sp.reviewed && <p role="status" className="rounded-xl bg-[#DDF5E7] px-5 py-4 text-[17px] font-bold text-[#14603A]">Thank you for your review. Our team will check it and put it on the website.</p>}

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-mint p-5 sm:p-7 md:px-8">
        <div className="flex min-w-0 max-w-[560px] flex-[1_1_320px] flex-col gap-2.5">
          <h1 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em] [overflow-wrap:anywhere] md:text-[38px]">{greeting()}{first ? `, ${first}` : ""}</h1>
          <p className="text-[17px] leading-normal md:text-lg">
            {tuition ? <>The tuition for <strong>{tuition.student_label}</strong> is running.{focus?.timings ? <> Class time: <strong>{focus.timings}</strong>.</> : null}</>
              : focus ? <>{focus.need}: <strong>{parentStatus[focus.status]}</strong>.</>
              : <>Tell us what your child needs and we&apos;ll arrange a <strong>free demo class</strong> with a checked tutor near you.</>}
          </p>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <Link href="/parent/request" className="pop inline-flex min-h-12 items-center rounded-xl bg-primary px-5 text-[17px] font-extrabold text-white hover:bg-primary-hover">{requests.length ? "Request another tutor" : "Request a tutor"}</Link>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={`${btnGhost} min-h-12`}>Message us on WhatsApp</a>
          </div>
        </div>
        <TableArt className="h-auto w-[240px] shrink-0 max-sm:w-[200px] lg:w-[290px]" />
      </section>

      {focus && (
        <section aria-label="Tuition progress" className="rounded-[20px] border-2 border-line bg-white p-4 sm:px-6 sm:py-5">
          <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {STEPS.map((label, i) => {
              const done = i < step || (i === 3 && running && monthClasses.length > 0);
              return (
                <li key={label} className="flex items-center gap-2.5 text-base">
                  <span aria-hidden="true" className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full font-extrabold ${done ? "bg-success text-white" : i === step ? "bg-primary text-white" : "bg-lavender text-muted"}`}>{done ? "✓" : i + 1}</span>
                  <span className={done || i === step ? "font-bold" : "text-muted"}>
                    {label}<span className="sr-only">{done ? ": done" : i === step ? ": now" : ": next"}</span>
                    {i === 3 && tuition && <span className="block text-sm font-normal text-muted">since {formatDate(tuition.start_date)}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {(focus?.tutor_name || tuition || showReview) && (
        <div className={`grid items-start gap-5 md:gap-6 ${showReview ? "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" : ""}`}>
          <div className="flex min-w-0 flex-col gap-5 md:gap-6">
            {focus?.tutor_name && (
              <article className={`${card} flex flex-col gap-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[22px] font-extrabold">Your tutor</h2>
                  {focus.tutor_verified && <Badge tone="green">Documents checked</Badge>}
                </div>
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cream text-[22px] font-extrabold">
                    {focus.tutor_name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className={`${name} [overflow-wrap:anywhere]`}>{focus.tutor_name}</p>
                    <p className="text-base text-muted">{[focus.tutor_qualification, focus.tutor_experience != null && `${focus.tutor_experience} years teaching`].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                <dl className="grid gap-3 text-base sm:grid-cols-3">
                  <div className="rounded-xl bg-lavender p-3"><dt className="text-muted">Time</dt><dd className="font-bold">{focus.timings ?? "We'll confirm"}</dd></div>
                  <div className="rounded-xl bg-lavender p-3"><dt className="text-muted">Where</dt><dd className="font-bold">{focus.mode === "online" ? "Online" : "At home"}</dd></div>
                  <div className="rounded-xl bg-lavender p-3"><dt className="text-muted">Fee</dt><dd className="font-bold">{tuition?.hourly_rate ? `${inr(tuition.hourly_rate)} an hour` : tuition ? `${inr(tuition.monthly_fee)} a month` : feeText(focus.hourly_fee, focus.monthly_fee) ?? "We'll confirm"}</dd></div>
                </dl>
                {tuition && <p className="text-base text-muted">Not happy with the tutor? <Link href={`/parent/support?tuition=${tuition.id}&kind=replacement`} className="font-bold text-primary underline underline-offset-4">Ask for a free replacement</Link></p>}
              </article>
            )}

            {tuition && (
              <article className={`${card} flex flex-wrap items-center justify-between gap-4`}>
                <div className="min-w-0">
                  <p className="text-base text-muted">{month} fees{tuition.hourly_rate ? " so far" : ""}</p>
                  <p className="font-display text-[28px] font-extrabold leading-tight">
                    {inr(tuition.hourly_rate ? monthClasses.reduce((s, c) => s + (c.fee ?? 0), 0) : tuition.monthly_fee)}
                    {toPay > 0 && <span className="ml-2 align-middle text-base font-semibold text-[#9a3412]">{inr(toPay)} to pay</span>}
                  </p>
                  {tuition.hourly_rate && (
                    <p className="text-base text-muted">
                      {monthClasses.length} class{monthClasses.length === 1 ? "" : "es"} × {inr(classFee(tuition.hourly_rate, Number(tuition.class_hours)))} ({inr(tuition.hourly_rate)} an hour × {Number(tuition.class_hours)} h)
                      {tuition.days_per_week ? <><br />About {inr(monthlyFromHourly(tuition.hourly_rate, Number(tuition.class_hours), tuition.days_per_week))} a month for {tuition.days_per_week} day{tuition.days_per_week === 1 ? "" : "s"} a week</> : null}
                    </p>
                  )}
                </div>
                <Link href="/parent/fees" className={`${btnGhost} min-h-12`}>See fees</Link>
              </article>
            )}

            {tuition && (
              <article className={`${card} flex flex-col gap-3`}>
                <h2 className="text-[22px] font-extrabold">Classes</h2>
                {classes.length ? (
                  <ul className="flex flex-col divide-y divide-line text-base">
                    {classes.slice(0, 5).map((c) => (
                      <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span><strong>{formatDate(c.class_date)}</strong>{tuitions.length > 1 ? <span className="text-muted"> · {c.student_label}</span> : null}</span>
                        <Badge tone={c.status === "arrived" ? "amber" : c.method === "otp" ? "green" : "violet"}>{classWords(c)}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-base text-muted">When the tutor arrives, a code appears at the top of this page. Tell it to the tutor, and the class is counted here.</p>
                )}
              </article>
            )}
          </div>

          {showReview && <ReviewPanel child={null} shownAs={`${first ?? "Parent"}${user.name?.includes(" ") ? ` ${user.name.split(" ").at(-1)?.[0]}.` : ""}, ${site.office}`} />}
        </div>
      )}

      <h2 className={h2}>Your requests</h2>
      {!requests.length ? (
        <Empty>No requests yet. Tell us what your child needs and we&apos;ll arrange a free demo class.</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {requests.map((r) => (
            <li key={r.id} className={`${card} flex flex-col gap-3`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className={name}>{r.need}</p>
                  <p className="text-[17px] text-muted">
                    {r.area}{r.mode ? ` · ${r.mode === "home" ? "at home" : "online"}` : ""}{r.term ? ` · ${r.term === "long" ? "long term" : "short term"}` : ""} · sent {formatDate(r.created_at)}
                  </p>
                </div>
                <Badge tone={requestStatus[r.status].tone}>{parentStatus[r.status]}</Badge>
              </div>
              {r.tutor_name && (
                <p className="text-[17px]">
                  Your tutor: <span className="font-semibold">{r.tutor_name}</span>
                  {r.tutor_qualification ? ` · ${r.tutor_qualification}` : ""}
                  {r.tutor_experience != null ? ` · ${r.tutor_experience} years' experience` : ""}
                  {r.tutor_verified && <> · <Badge tone="green">Verified</Badge></>}
                  {feeText(r.hourly_fee, r.monthly_fee) && !tuitions.some((t) => t.request_id === r.id) ? ` · ${feeText(r.hourly_fee, r.monthly_fee)}` : ""}
                </p>
              )}
              {r.tutor_name && !r.feedback_given && !["closed", "cancelled"].includes(r.status) && (
                <details>
                  <summary className="cursor-pointer text-[17px] font-semibold text-primary">How was the demo class?</summary>
                  <form action={giveFeedback} className="mt-3 flex flex-col gap-3">
                    <input type="hidden" name="request_id" value={r.id} />
                    <fieldset className="flex flex-wrap items-center gap-3 text-[17px]">
                      <legend className="mb-1 font-semibold">Rating</legend>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className="flex min-h-11 items-center gap-2"><input type="radio" name="rating" value={n} required className="h-6 w-6 accent-primary" />{n}</label>
                      ))}
                    </fieldset>
                    <fieldset className="flex flex-wrap gap-4 text-[17px]">
                      <legend className="mb-1 font-semibold">Continue with this tutor?</legend>
                      <label className="flex min-h-11 items-center gap-2"><input type="radio" name="continue_with_tutor" value="yes" required className="h-6 w-6 accent-primary" />Yes</label>
                      <label className="flex min-h-11 items-center gap-2"><input type="radio" name="continue_with_tutor" value="no" className="h-6 w-6 accent-primary" />No, please find another</label>
                    </fieldset>
                    <label className="flex min-w-0 flex-col gap-1.5 text-base font-semibold">Anything else? (optional)
                      <textarea name="comments" maxLength={1000} rows={2} className={`${input} h-auto py-3`} />
                    </label>
                    <p className="text-base text-muted">Only the HomeTutorsWorld team sees this. The tutor doesn&apos;t.</p>
                    <div><SubmitButton className={btnGhost} busy="Sending…">Send feedback</SubmitButton></div>
                  </form>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
