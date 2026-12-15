"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { DOC_TYPES, MAX_UPLOAD_BYTES, sniffFileType } from "@/lib/files";
import { notifyAdmin } from "@/lib/notify";
import { cleanMobile } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";

async function teacherDb() {
  const user = await requireRole("teacher");
  return { user, db: await createClient() };
}

const get = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optText = (max: number) => z.string().max(max).transform((v) => v || null);
const optInt = (min: number, max: number) =>
  z.union([z.literal(""), z.coerce.number().int().min(min).max(max)]).transform((v) => (v === "" ? null : v));
const optMatch = (re: RegExp) => z.union([z.literal(""), z.string().regex(re)]).transform((v) => v || null);
const optMobile = z
  .string()
  .transform((v) => v && (cleanMobile(v) ?? "invalid"))
  .pipe(optMatch(/^\d{10}$/));

function fail(path: string, code = "1"): never {
  redirect(`${path}?error=${code}`);
}
function done(path: string): never {
  revalidatePath(path);
  redirect(`${path}?saved=1`);
}

const PROFILE_FIELDS = ["full_name", "phone", "gender", "qualification", "experience_years", "subjects", "classes", "areas", "availability",
  "expected_fee", "reference_name", "reference_phone", "upi_id", "bank_account_name", "bank_account_number", "bank_ifsc"] as const;
// Echoed back so the form keeps what the tutor typed.
export type TutorProfileValues = Partial<Record<(typeof PROFILE_FIELDS)[number], string | number | null>> & { teaches_home?: boolean; teaches_online?: boolean };
export type TutorProfileState = { status: "idle" | "ok" | "error"; message: string; values?: TutorProfileValues };

const MOBILE_HELP = "a 10-digit Indian mobile number that starts with 6, 7, 8 or 9";
const PROFILE_ERRORS: Record<string, string> = {
  full_name: "Please enter your full name.",
  phone: `Your mobile number should be ${MOBILE_HELP}.`,
  experience_years: "Years of teaching experience should be a whole number from 0 to 60.",
  expected_fee: "Expected fee should be a whole number in rupees.",
  reference_phone: `The reference's mobile number should be ${MOBILE_HELP}.`,
  upi_id: "The UPI ID should look like name@okaxis. A phone number alone is not a UPI ID.",
  bank_account_number: "The bank account number should be 9 to 18 digits.",
  bank_ifsc: "The IFSC should be 11 characters, like SBIN0001234 (the fifth is a zero).",
};

export async function saveProfile(_prev: TutorProfileState, fd: FormData): Promise<TutorProfileState> {
  const values = {
    ...Object.fromEntries(PROFILE_FIELDS.map((k) => [k, get(fd, k).slice(0, 400)])),
    teaches_home: fd.get("teaches_home") === "on",
    teaches_online: fd.get("teaches_online") === "on",
  };
  const p = z
    .object({
      full_name: z.string().min(2).max(80),
      phone: optMobile,
      gender: z.union([z.literal(""), z.enum(["female", "male", "other"])]).transform((v) => v || null),
      qualification: optText(200),
      experience_years: optInt(0, 60),
      subjects: optText(300),
      classes: optText(200),
      areas: optText(300),
      teaches_home: z.boolean(),
      teaches_online: z.boolean(),
      availability: optText(200),
      expected_fee: optInt(0, 1000000),
      reference_name: optText(80),
      reference_phone: optMobile,
      upi_id: optMatch(/^[A-Za-z0-9._-]{2,255}@[A-Za-z]{2,64}$/),
      bank_account_name: optText(100),
      bank_account_number: z.string().transform((v) => v.replace(/[\s-]/g, "")).pipe(optMatch(/^\d{9,18}$/)),
      bank_ifsc: z.string().toUpperCase().pipe(optMatch(/^[A-Z]{4}0[A-Z0-9]{6}$/)),
    })
    .safeParse(values);
  if (!p.success) {
    return { status: "error", message: PROFILE_ERRORS[String(p.error.issues[0].path[0])] ?? "Please check your details and try again.", values };
  }

  const { user, db } = await teacherDb();
  const { full_name, phone, ...tutor } = p.data;
  const [a, b] = await Promise.all([
    db.from("profiles").update({ full_name, phone }).eq("id", user.id),
    // tutor_id is left out: the database fills it in, and tutors may not update it, so sending it makes every save fail.
    db.from("tutor_profiles").upsert({ ...tutor, updated_at: new Date().toISOString() }, { onConflict: "tutor_id" }),
  ]);
  if (a.error || b.error) {
    console.error("saveProfile failed:", a.error?.code ?? b.error?.code);
    return { status: "error", message: "Something went wrong on our side and not everything was saved. Please try again, or call or WhatsApp us.", values };
  }
  revalidatePath("/teacher", "layout");
  return { status: "ok", message: "Profile saved.", values };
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
  if (!kind) fail("/teacher/documents", "file");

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
