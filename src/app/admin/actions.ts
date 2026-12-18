"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { adminDb, formatDate, monthLabelIST, one, todayIST } from "@/lib/admin";
import { computeBill, inr, monthlyFromHourly, TUITION_TYPES } from "@/lib/billing";
import { notify, type Contact } from "@/lib/notify";

const REQUEST_STATUSES = ["new", "contacted", "tutor_assigned", "demo_scheduled", "confirmed", "closed", "cancelled"] as const;

const id = z.coerce.number().int().positive();
const uuid = z.uuid();
const optionalUuid = z.union([z.literal(""), z.uuid()]).transform((v) => v || null);
const optionalInt = (max: number) =>
  z.union([z.literal(""), z.coerce.number().int().min(0).max(max)]).transform((v) => (v === "" ? null : v));
const optionalDate = z.union([z.literal(""), z.iso.date()]).transform((v) => v || null);
const notes = z.string().trim().max(2000).transform((v) => v || null);
const pct = z.union([z.literal(""), z.coerce.number().min(0).max(100)]).transform((v) => (v === "" ? null : v));

const get = (fd: FormData, k: string) => String(fd.get(k) ?? "");

// Validation or database failure: back to the same page with a generic error.
function fail(path: string, code = "1"): never {
  redirect(`${path}?error=${code}`);
}
function done(path: string): never {
  revalidatePath(path);
  redirect(`${path}?saved=1`);
}

type Db = Awaited<ReturnType<typeof adminDb>>;
type Profile = { full_name: string | null; email: string | null; phone: string | null };
type RequestContact = { parent_name: string; phone: string };
const PROFILE = "full_name, email, phone";

async function profileContact(db: Db, id: string): Promise<Contact | null> {
  const { data } = await db.from("profiles").select(PROFILE).eq("id", id).maybeSingle();
  return data && { name: data.full_name, email: data.email, phone: data.phone };
}
// Website requests have no account, so fall back to the name and phone typed on the request.
const parentContact = (profile: Profile | null, req: RequestContact | null): Contact => ({
  name: profile?.full_name ?? req?.parent_name,
  email: profile?.email,
  phone: profile?.phone ?? req?.phone,
});
async function tuitionParties(db: Db, tuitionId: number) {
  const { data } = await db
    .from("tuitions")
    .select(`student_label, tutor_id, parent:profiles!tuitions_parent_id_fkey(${PROFILE}), request:tutor_requests(parent_name, phone)`)
    .eq("id", tuitionId)
    .maybeSingle();
  if (!data) return null;
  return {
    label: data.student_label as string,
    parent: parentContact(one(data.parent as Profile[] | null), one(data.request as RequestContact[] | null)),
    tutor: await profileContact(db, data.tutor_id),
  };
}

export async function updateRequest(fd: FormData) {
  const p = z
    .object({
      id,
      status: z.enum(REQUEST_STATUSES),
      assigned_tutor_id: optionalUuid,
      hourly_fee: optionalInt(10000).refine((v) => v !== 0),
      admin_notes: notes,
    })
    .safeParse({
      id: get(fd, "id"),
      status: get(fd, "status"),
      assigned_tutor_id: get(fd, "assigned_tutor_id"),
      hourly_fee: get(fd, "hourly_fee"),
      admin_notes: get(fd, "admin_notes"),
    });
  const path = `/admin/requests/${get(fd, "id").replace(/\D/g, "")}`;
  if (!p.success) fail(path);
  const db = await adminDb();
  const { id: rid, ...fields } = p.data;
  const { data: before } = await db
    .from("tutor_requests")
    .select(`status, assigned_tutor_id, need, area, parent_name, phone, parent:profiles!tutor_requests_parent_id_fkey(${PROFILE})`)
    .eq("id", rid)
    .maybeSingle();
  const { error } = await db.from("tutor_requests").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", rid);
  if (error) fail(path);
  if (before) {
    const { status, assigned_tutor_id: tutorId } = fields;
    if (tutorId && tutorId !== before.assigned_tutor_id && status !== "closed" && status !== "cancelled") {
      after(async () =>
        notify(await profileContact(db, tutorId), {
          subject: "New tuition offer",
          text: `You have a new tuition offer: ${before.need}, ${before.area}. Please accept or decline it, and arrange the demo class within 24 hours.`,
          path: "/teacher",
        }),
      );
    }
    if (status === "demo_scheduled" && before.status !== "demo_scheduled") {
      after(() =>
        notify(parentContact(one(before.parent as Profile[] | null), before), {
          subject: "Your free demo class",
          text: `Your free demo class for ${before.need} is being arranged. We or the tutor will call you to confirm the time.`,
          path: "/parent",
        }),
      );
    }
  }
  revalidatePath("/admin/requests");
  done(path);
}

export async function createTuition(fd: FormData) {
  const p = z
    .object({
      request_id: id,
      tutor_id: uuid,
      student_label: z.string().trim().min(2).max(120),
      type: z.enum(TUITION_TYPES),
      hourly_rate: z.coerce.number().int().min(1).max(10000),
      class_hours: z.coerce.number().min(0.5).max(6).multipleOf(0.5),
      days_per_week: z.coerce.number().int().min(1).max(7),
      start_date: z.iso.date(),
    })
    // Charged per hour; monthly_fee keeps the expected month for lists and older screens.
    .transform((v) => ({ ...v, monthly_fee: monthlyFromHourly(v.hourly_rate, v.class_hours, v.days_per_week) }))
    .safeParse({
      ...Object.fromEntries(["request_id", "tutor_id", "student_label", "type", "hourly_rate", "days_per_week", "start_date"].map((k) => [k, get(fd, k)])),
      class_hours: get(fd, "class_hours") || "1",
    });
  const back = `/admin/requests/${get(fd, "request_id").replace(/\D/g, "")}`;
  if (!p.success) fail(back);
  const db = await adminDb();
  // Requests made from a parent's account link the tuition to that parent, so it shows in their dashboard.
  const { data: req } = await db.from("tutor_requests").select("parent_id").eq("id", p.data.request_id).single();
  const { data: created, error } = await db.from("tuitions").insert({ ...p.data, parent_id: req?.parent_id ?? null }).select("id").single();
  if (error) fail(back);
  after(async () => {
    const t = await tuitionParties(db, created.id);
    if (!t) return;
    const text = `The tuition ${t.label} is confirmed and starts on ${formatDate(p.data.start_date)}.`;
    await Promise.all([
      notify(t.parent, { subject: "Tuition confirmed", text, path: "/parent/tuitions" }),
      notify(t.tutor, { subject: "Tuition confirmed", text, path: "/teacher/tuitions" }),
    ]);
  });
  await db.from("tutor_requests").update({ status: "confirmed", updated_at: new Date().toISOString() }).eq("id", p.data.request_id);
  revalidatePath("/admin/requests");
  done("/admin/tuitions");
}

export async function updateTutor(fd: FormData) {
  const p = z
    .object({
      tutor_id: uuid,
      status: z.enum(["pending", "verified", "blocked", "cancelled"]),
      registration_paid_on: optionalDate,
      failed_assignments: z.coerce.number().int().min(0).max(100),
      admin_notes: notes,
    })
    .safeParse(Object.fromEntries(["tutor_id", "status", "registration_paid_on", "failed_assignments", "admin_notes"].map((k) => [k, get(fd, k)])));
  const id = uuid.safeParse(get(fd, "tutor_id"));
  const path = id.success ? `/admin/tutors/${id.data}` : "/admin/tutors";
  if (!p.success) fail(path);
  const db = await adminDb();
  const { data: before } = await db.from("tutor_details").select("status").eq("tutor_id", p.data.tutor_id).maybeSingle();
  const { error } = await db.from("tutor_details").upsert({ ...p.data, updated_at: new Date().toISOString() });
  if (error) fail(path);
  // Cancelling a registration from this form does the same as Remove tutor: off every family too.
  if (p.data.status === "cancelled") {
    const { error: removeError } = await db.rpc("admin_remove_tutor", { p_tutor: p.data.tutor_id });
    if (removeError) fail(path);
  }
  if (p.data.status === "verified" && before?.status !== "verified") {
    after(async () =>
      notify(await profileContact(db, p.data.tutor_id), {
        subject: "You're a verified tutor",
        text: "Your HomeTutorsWorld tutor profile is now verified. We'll message you when there's a tuition for you.",
        path: "/teacher",
      }),
    );
  }
  revalidatePath("/admin/tutors");
  done(path);
}

export async function messageTutor(fd: FormData) {
  const p = z
    .object({ tutor_id: uuid, body: z.string().trim().min(1).max(1000) })
    .safeParse({ tutor_id: get(fd, "tutor_id"), body: get(fd, "body").replace(/\r\n/g, "\n") });
  const id = uuid.safeParse(get(fd, "tutor_id"));
  const path = id.success ? `/admin/tutors/${id.data}` : "/admin/tutors";
  if (!p.success) fail(path, "message");
  const db = await adminDb();
  const { error } = await db.from("tutor_messages").insert({ ...p.data, from_admin: true });
  if (error) fail(path, "message");
  after(async () =>
    notify(await profileContact(db, p.data.tutor_id), {
      subject: "New message from HomeTutorsWorld",
      text: "You have a new message from HomeTutorsWorld. Please sign in to read it and reply.",
      path: "/teacher/messages",
    }),
  );
  revalidatePath("/admin/tutors");
  revalidatePath(path);
  redirect(`${path}#messages`);
}

export async function setTuitionStatus(fd: FormData) {
  const p = z
    .object({
      id,
      status: z.enum(["active", "paused", "ended"]),
      hourly_rate: optionalInt(10000),
      class_hours: z.coerce.number().min(0.5).max(6).multipleOf(0.5),
      days_per_week: optionalInt(7),
    })
    .refine((v) => v.hourly_rate !== 0 && v.days_per_week !== 0)
    .safeParse({ id: get(fd, "id"), status: get(fd, "status"), hourly_rate: get(fd, "hourly_rate"), class_hours: get(fd, "class_hours") || "1", days_per_week: get(fd, "days_per_week") });
  if (!p.success) fail("/admin/tuitions");
  const { id: tuitionId, ...change } = p.data;
  const db = await adminDb();
  const { error } = await db
    .from("tuitions")
    .update({ ...change, ...(change.hourly_rate && change.days_per_week && { monthly_fee: monthlyFromHourly(change.hourly_rate, change.class_hours, change.days_per_week) }) })
    .eq("id", tuitionId);
  if (error) fail("/admin/tuitions");
  done("/admin/tuitions");
}

// Adds the next month's bill for a tuition, with the service charge worked out from the rates.
export async function addBill(fd: FormData) {
  const p = z
    .object({
      tuition_id: id,
      period_label: z.string().trim().min(3).max(40),
      fine: z.union([z.literal(""), z.coerce.number().int().min(0).max(1000000)]).transform((v) => (v === "" ? 0 : v)),
    })
    .safeParse({ tuition_id: get(fd, "tuition_id"), period_label: get(fd, "period_label") || monthLabelIST(), fine: get(fd, "fine") });
  if (!p.success) fail("/admin/tuitions");
  const db = await adminDb();

  const { data: tuition } = await db.from("tuitions").select("type, monthly_fee, hourly_rate").eq("id", p.data.tuition_id).single();
  if (!tuition) fail("/admin/tuitions");
  if (tuition.hourly_rate) fail("/admin/tuitions", "hourly"); // billed per class from attendance; a monthly bill would charge twice
  const { data: rule } = await db.from("service_charge_rules").select("first_month_pct, later_month_pct").eq("type", tuition.type).single();
  const { data: last } = await db
    .from("billing_entries")
    .select("month_number")
    .eq("tuition_id", p.data.tuition_id)
    .order("month_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const monthNumber = (last?.month_number ?? 0) + 1;
  const bill = rule ? computeBill(tuition.monthly_fee, monthNumber, rule, p.data.fine) : null;
  if (!bill) fail("/admin/tuitions", "rate");

  const { error } = await db.from("billing_entries").insert({
    tuition_id: p.data.tuition_id,
    month_number: monthNumber,
    period_label: p.data.period_label,
    fee: tuition.monthly_fee,
    service_pct: bill.pct,
    service_charge: bill.serviceCharge,
    fine: bill.fine,
    tutor_payout: bill.tutorPayout,
  });
  if (error) fail("/admin/tuitions");
  after(async () => {
    const t = await tuitionParties(db, p.data.tuition_id);
    await notify(t?.parent, {
      subject: `Fee for ${p.data.period_label}`,
      text: `The fee for ${t?.label}, ${p.data.period_label}, is ${inr(tuition.monthly_fee)}. Please pay HomeTutorsWorld.`,
      path: "/parent/fees",
    });
  });
  revalidatePath("/admin/tuitions");
  done("/admin/billing");
}

// Marks a parent payment or tutor payout as paid today; pressing again undoes it.
export async function togglePaid(fd: FormData) {
  const p = z
    .object({ id, side: z.enum(["parent", "tutor"]), paid: z.enum(["yes", "no"]) })
    .safeParse({ id: get(fd, "id"), side: get(fd, "side"), paid: get(fd, "paid") });
  if (!p.success) fail("/admin/billing");
  const db = await adminDb();
  const column = p.data.side === "parent" ? "parent_paid_on" : "tutor_paid_on";
  const paying = p.data.paid === "no";
  const change = db.from("billing_entries").update({ [column]: paying ? todayIST() : null }).eq("id", p.data.id);
  // Only an unpaid bill can become paid, so a double click doesn't send two messages.
  const { data: bill, error } = await (paying ? change.is(column, null) : change)
    .select("tuition_id, period_label, fee, tutor_payout")
    .maybeSingle();
  if (error) fail("/admin/billing");
  if (bill && paying) {
    after(async () => {
      const t = await tuitionParties(db, bill.tuition_id);
      if (!t) return;
      await (p.data.side === "parent"
        ? notify(t.parent, {
            subject: "Payment received",
            text: `We received ${inr(bill.fee)} for ${t.label}, ${bill.period_label}. Thank you.`,
            path: "/parent/fees",
          })
        : notify(t.tutor, {
            subject: "Payout sent",
            text: `Your payout of ${inr(bill.tutor_payout)} for ${t.label}, ${bill.period_label}, has been paid.`,
            path: "/teacher/earnings",
          }));
    });
  }
  done("/admin/billing");
}

export async function updateRates(fd: FormData) {
  const rows = TUITION_TYPES.map((type) => ({
    type,
    first: pct.safeParse(get(fd, `${type}_first`)),
    later: pct.safeParse(get(fd, `${type}_later`)),
  }));
  if (rows.some((r) => !r.first.success || !r.later.success)) fail("/admin/settings");
  const db = await adminDb();
  for (const r of rows) {
    const { error } = await db
      .from("service_charge_rules")
      .update({ first_month_pct: r.first.data, later_month_pct: r.later.data, updated_at: new Date().toISOString() })
      .eq("type", r.type);
    if (error) fail("/admin/settings");
  }
  done("/admin/settings");
}

export async function setTicketStatus(fd: FormData) {
  const p = z.object({ id, status: z.enum(["open", "resolved"]) }).safeParse({ id: get(fd, "id"), status: get(fd, "status") });
  if (!p.success) fail("/admin/support");
  const db = await adminDb();
  const { data: ticket, error } = await db
    .from("support_tickets")
    .update({ status: p.data.status, resolved_at: p.data.status === "resolved" ? new Date().toISOString() : null })
    .eq("id", p.data.id)
    .neq("status", p.data.status)
    .select("parent_id")
    .maybeSingle();
  if (error) fail("/admin/support");
  if (ticket && p.data.status === "resolved") {
    after(async () =>
      notify(await profileContact(db, ticket.parent_id), {
        subject: "Your support message is resolved",
        text: "We've marked your support message as resolved. If something is still wrong, please send us a new one or call us.",
        path: "/parent/support",
      }),
    );
  }
  done("/admin/support");
}

export async function setRole(fd: FormData) {
  const p = z
    .object({ email: z.string().trim().toLowerCase().pipe(z.email()), role: z.enum(["parent", "teacher", "admin"]) })
    .safeParse({ email: get(fd, "email"), role: get(fd, "role") });
  if (!p.success) fail("/admin/staff");
  const db = await adminDb();
  const { data: target } = await db.from("profiles").select("id").eq("email", p.data.email).maybeSingle();
  if (!target) fail("/admin/staff", "notfound");
  const { error } = await db.rpc("set_user_role", { target: target.id, new_role: p.data.role });
  if (error) fail("/admin/staff");
  done("/admin/staff");
}

// Marks a class as held without the parent's code. The database keeps the reason and who did it, for ever.
export async function markAttendance(fd: FormData) {
  const p = z
    .object({ tuition_id: id, class_date: z.iso.date(), reason: z.string().trim().min(5).max(500) })
    .safeParse({ tuition_id: get(fd, "tuition_id"), class_date: get(fd, "class_date"), reason: get(fd, "reason") });
  if (!p.success) fail("/admin/attendance", "reason");
  const db = await adminDb();
  const { error } = await db.rpc("admin_mark_attendance", { p_tuition: p.data.tuition_id, p_date: p.data.class_date, p_reason: p.data.reason });
  if (error) fail("/admin/attendance", ["already_verified", "bad_date", "reason_required"].includes(error.message) ? error.message : "1");
  revalidatePath("/admin/billing");
  done("/admin/attendance");
}

// ── Unassign, delete, remove ───────────────────────────────────────────────────
// Takes the tutor off a request (or a tuition's request). The request goes back to Contacted,
// its running tuition ends, and the tutor and parent dashboards stop showing the match.
export async function unassignTutor(fd: FormData) {
  const optionalId = z.union([z.literal(""), id]).transform((v) => (v === "" ? null : v));
  const p = z.object({ request_id: optionalId, tuition_id: optionalId, back: z.string().regex(/^\/admin(\/[\w-]+)*$/) })
    .safeParse({ request_id: get(fd, "request_id"), tuition_id: get(fd, "tuition_id"), back: get(fd, "back") });
  if (!p.success || (!p.data.request_id && !p.data.tuition_id)) fail("/admin/requests");
  const db = await adminDb();
  const { error } = await db.rpc("admin_unassign", { p_request: p.data.request_id, p_tuition: p.data.tuition_id });
  if (error) fail(p.data.back);
  revalidatePath("/admin", "layout");
  done(p.data.back);
}

// Deletes one or more requests. A request with a running tuition must be unassigned or ended first.
export async function deleteRequests(fd: FormData) {
  const ids = z.array(id).min(1).max(200).safeParse(fd.getAll("ids").map(String));
  const back = get(fd, "back") === "list" ? "/admin/requests" : `/admin/requests/${fd.getAll("ids")[0]}`;
  if (!ids.success) fail(back === "/admin/requests" ? back : "/admin/requests", "none");
  const db = await adminDb();
  const { data: live } = await db.from("tuitions").select("request_id").in("request_id", ids.data).neq("status", "ended").limit(1);
  if (live?.length) fail(back, "has_tuition");
  const { error } = await db.from("tutor_requests").delete().in("id", ids.data);
  if (error) fail(back);
  revalidatePath("/admin", "layout");
  redirect(`/admin/requests?deleted=${ids.data.length}`);
}

// Removes a tutor: off every request and tuition, registration cancelled, tutor dashboard closed.
// Their login, bills and payouts stay, so the money records still add up.
export async function removeTutor(fd: FormData) {
  const tutor = uuid.safeParse(get(fd, "tutor_id"));
  if (!tutor.success) fail("/admin/tutors");
  const db = await adminDb();
  const { error } = await db.rpc("admin_remove_tutor", { p_tutor: tutor.data });
  if (error) fail(`/admin/tutors/${tutor.data}`);
  revalidatePath("/admin", "layout");
  done(`/admin/tutors/${tutor.data}`);
}

// Approve a parent's review (it shows on /reviews) or hide it.
export async function setReviewStatus(fd: FormData) {
  const p = z.object({ id, status: z.enum(["approved", "hidden"]) }).safeParse({ id: get(fd, "id"), status: get(fd, "status") });
  if (!p.success) fail("/admin/reviews");
  const db = await adminDb();
  const { error } = await db.from("site_reviews").update({ status: p.data.status }).eq("id", p.data.id);
  if (error) fail("/admin/reviews");
  revalidatePath("/reviews");
  done("/admin/reviews");
}
