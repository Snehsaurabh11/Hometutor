"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { DOC_TYPES, MAX_UPLOAD_BYTES, sniffFileType } from "@/lib/files";
import { notifyAdmin } from "@/lib/notify";
import { attendance } from "@/lib/attendance";
import { createClient } from "@/lib/supabase/server";
import { checkTutorProfile, PROFILE_FIELDS, type ProfileErrors, type ProfileField } from "@/lib/tutorProfile";

async function teacherDb() {
  const user = await requireRole("teacher");
  return { user, db: await createClient() };
}

const get = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
function fail(path: string, code = "1"): never {
  redirect(`${path}?error=${code}`);
}
function done(path: string): never {
  revalidatePath(path);
  redirect(`${path}?saved=1`);
}

// Echoed back so the form keeps what the tutor typed.
export type TutorProfileValues = Partial<Record<ProfileField, string | number | null>> & { teaches_home?: boolean; teaches_online?: boolean };
export type TutorProfileState = { status: "idle" | "ok" | "error"; message: string; values?: TutorProfileValues; errors?: ProfileErrors };

export async function saveProfile(_prev: TutorProfileState, fd: FormData): Promise<TutorProfileState> {
  const typed = Object.fromEntries(PROFILE_FIELDS.map((k) => [k, get(fd, k).slice(0, 400)])) as Record<ProfileField, string>;
  const teaches = { teaches_home: fd.get("teaches_home") === "on", teaches_online: fd.get("teaches_online") === "on" };
  const values = { ...typed, ...teaches };
  const { save, errors } = checkTutorProfile(typed);
  const { full_name, phone, ...tutor } = save;
  // Only fields that passed: undefined ones are dropped, so their saved values stay.
  const person = { ...(full_name !== undefined && { full_name }), ...(phone !== undefined && { phone }) };

  const { user, db } = await teacherDb();
  const [a, b] = await Promise.all([
    Object.keys(person).length ? db.from("profiles").update(person).eq("id", user.id) : { error: null },
    // tutor_id is left out: the database fills it in, and tutors may not update it, so sending it makes every save fail.
    db.from("tutor_profiles").upsert({ ...tutor, ...teaches, updated_at: new Date().toISOString() }, { onConflict: "tutor_id" }),
  ]);
  if (a.error || b.error) {
    console.error("saveProfile failed:", a.error?.code ?? b.error?.code);
    return { status: "error", message: "Something went wrong on our side and not everything was saved. Please try again, or call or WhatsApp us.", values, errors };
  }
  revalidatePath("/teacher", "layout");
  const wrong = Object.keys(errors).length;
  if (wrong) {
    return { status: "error", message: `Everything else is saved. Please check the ${wrong === 1 ? "field" : `${wrong} fields`} marked in red.`, values, errors };
  }
  return { status: "ok", message: "Profile saved.", values };
}

export async function sendMessage(fd: FormData) {
  const body = z.string().min(1).max(1000).safeParse(get(fd, "body").replace(/\r\n/g, "\n"));
  if (!body.success) fail("/teacher/messages", "message");
  const { user, db } = await teacherDb();
  const { error } = await db.from("tutor_messages").insert({ tutor_id: user.id, from_admin: false, body: body.data });
  if (error) fail("/teacher/messages", "message");
  // The message itself stays in the dashboard: it may be private.
  after(() => notifyAdmin({ subject: "New message from a tutor", text: `${user.name ?? user.email} sent you a message. Open their profile to read it.`, path: `/admin/tutors/${user.id}` }));
  revalidatePath("/teacher/messages");
  redirect("/teacher/messages");
}

export async function acceptTerms() {
  const { db } = await teacherDb();
  const { error } = await db.rpc("accept_tutor_terms");
  if (error) fail("/teacher");
  done("/teacher");
}

export async function uploadDocument(fd: FormData) {
  const type = z.enum(Object.keys(DOC_TYPES) as [keyof typeof DOC_TYPES]).safeParse(fd.get("doc_type"));
  const file = fd.get("file");
  if (!type.success || !(file instanceof File) || file.size === 0 || file.size > MAX_UPLOAD_BYTES) fail("/teacher/documents", "file");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffFileType(bytes);
  if (!kind || (type.data === "photo" && kind.ext === "pdf")) fail("/teacher/documents", "file");

  const { user, db } = await teacherDb();
  // Server-made name: the tutor's folder, the document type and a timestamp. The original name is not kept.
  const path = `${user.id}/${type.data}-${Date.now()}.${kind.ext}`;
  const { error } = await db.storage.from("tutor-docs").upload(path, bytes, { contentType: kind.mime, upsert: false });
  if (error) {
    console.error("upload failed:", error.message);
    fail("/teacher/documents");
  }
  done("/teacher/documents");
}

export async function deleteDocument(fd: FormData) {
  const { user, db } = await teacherDb();
  const name = get(fd, "name");
  // Only a file in this tutor's own folder, named the way uploadDocument names files.
  if (!new RegExp(`^${user.id}/[a-z_]+-\\d+\\.(pdf|jpg|png|webp)$`).test(name)) fail("/teacher/documents");
  const { error } = await db.storage.from("tutor-docs").remove([name]);
  if (error) fail("/teacher/documents");
  done("/teacher/documents");
}

export async function respondToRequest(fd: FormData) {
  const p = z
    .object({ id: z.coerce.number().int().positive(), accept: z.enum(["yes", "no"]) })
    .safeParse({ id: get(fd, "id"), accept: get(fd, "accept") });
  if (!p.success) fail("/teacher");
  const { user, db } = await teacherDb();
  // The database ignores requests that aren't this tutor's or are already answered, so only alert for a real answer.
  const { data: offers } = await db.rpc("my_assigned_requests");
  const offer = (offers as { id: number; need: string; tutor_response: string | null }[] | null)?.find((o) => o.id === p.data.id && !o.tutor_response);
  const { error } = await db.rpc("respond_to_request", { p_id: p.data.id, p_accept: p.data.accept === "yes" });
  if (error) fail("/teacher");
  if (offer) {
    const answer = p.data.accept === "yes" ? "accepted" : "declined";
    after(() =>
      notifyAdmin({
        subject: `Tutor ${answer} request #${offer.id}`,
        text: `${user.name ?? user.email} ${answer} request #${offer.id} (${offer.need}).`,
        path: `/admin/requests/${offer.id}`,
      }),
    );
  }
  done("/teacher");
}

export async function requestLeave(fd: FormData) {
  const p = z
    .object({ id: z.coerce.number().int().positive(), last_day: z.iso.date() })
    .safeParse({ id: get(fd, "id"), last_day: get(fd, "last_day") });
  if (!p.success) fail("/teacher/tuitions");
  const { user, db } = await teacherDb();
  // Same conditions as request_leave(), which ignores anything else.
  const { data: tuition } = await db
    .from("tuitions")
    .select("student_label")
    .eq("id", p.data.id)
    .eq("status", "active")
    .is("leave_notice_on", null)
    .maybeSingle();
  const { error } = await db.rpc("request_leave", { p_tuition: p.data.id, p_last_day: p.data.last_day });
  if (error) fail("/teacher/tuitions");
  if (tuition) {
    after(() =>
      notifyAdmin({
        subject: "Tutor leaving a tuition",
        text: `${user.name ?? user.email} gave notice for ${tuition.student_label}. Last day: ${p.data.last_day}.`,
        path: "/admin/tuitions",
      }),
    );
  }
  done("/teacher/tuitions");
}

// ── Attendance: I've Arrived, then the code the parent reads out ──────────────
const positiveId = z.coerce.number().int().positive();

export async function arrived(fd: FormData) {
  await requireRole("teacher");
  const tuition = positiveId.safeParse(get(fd, "tuition_id"));
  if (!tuition.success) fail("/teacher/tuitions");
  const r = await attendance({ action: "arrive", tuition_id: tuition.data });
  const back = `/teacher/tuitions?att=${r.session_id ? "sent" : r.error ?? "failed"}#t${tuition.data}`;
  revalidatePath("/teacher/tuitions");
  redirect(back);
}

export async function checkCode(fd: FormData) {
  await requireRole("teacher");
  const p = z
    .object({ session_id: positiveId, tuition_id: positiveId, code: z.string().regex(/^\d{6}$/) })
    .safeParse({ session_id: get(fd, "session_id"), tuition_id: get(fd, "tuition_id"), code: get(fd, "code").replace(/\s/g, "") });
  if (!p.success) redirect(`/teacher/tuitions?att=bad_code#t${get(fd, "tuition_id").replace(/\D/g, "")}`);
  const r = await attendance({ action: "verify", session_id: p.data.session_id, code: p.data.code });
  const att = r.result === "wrong" ? `wrong-${r.tries_left}` : (r.result ?? r.error ?? "failed");
  revalidatePath("/teacher/tuitions");
  redirect(`/teacher/tuitions?att=${att}#t${p.data.tuition_id}`);
}
