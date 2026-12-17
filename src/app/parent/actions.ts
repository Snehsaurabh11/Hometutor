"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { ALREADY_SUBMITTED } from "@/lib/labels";
import { notifyAdmin } from "@/lib/notify";
import { cleanMobile } from "@/lib/phone";
import { attendance, type ParentCode } from "@/lib/attendance";
import { createClient } from "@/lib/supabase/server";

async function parentDb() {
  const user = await requireRole("parent");
  return { user, db: await createClient() };
}

const get = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const mobile = z.string().transform((v) => cleanMobile(v) ?? "").pipe(z.string().min(1));

function fail(path: string, code = "1"): never {
  redirect(`${path}?error=${code}`);
}
function done(path: string): never {
  revalidatePath(path);
  redirect(`${path}?saved=1`);
}

const REQUEST_FIELDS = ["parent_name", "phone", "need", "area", "mode", "term", "timings"] as const;
// Echoed back on error so the form keeps what the parent typed.
export type ParentRequestState = { message: string; values?: Partial<Record<(typeof REQUEST_FIELDS)[number], string>> };

const FIELD_ERRORS: Record<string, string> = {
  parent_name: "Please enter your name.",
  phone: "Please enter a 10-digit Indian mobile number that starts with 6, 7, 8 or 9.",
  need: "Please enter the class and subjects.",
  area: "Please enter your area or locality.",
};

export async function createRequest(_prev: ParentRequestState, fd: FormData): Promise<ParentRequestState> {
  const values = Object.fromEntries(REQUEST_FIELDS.map((k) => [k, get(fd, k).slice(0, 200)]));
  const p = z
    .object({
      parent_name: z.string().min(2).max(80),
      phone: mobile,
      need: z.string().min(2).max(160),
      area: z.string().min(2).max(120),
      mode: z.enum(["home", "online"]),
      term: z.enum(["long", "short"]),
      timings: z.string().max(120).transform((v) => v || null),
    })
    .safeParse(values);
  if (!p.success) {
    return { message: FIELD_ERRORS[String(p.error.issues[0].path[0])] ?? "Please check your details and try again.", values };
  }
  const { user, db } = await parentDb();
  const { error } = await db.from("tutor_requests").insert({ ...p.data, parent_id: user.id });
  if (error) {
    if (error.hint === "already submitted") return { message: ALREADY_SUBMITTED, values };
    if (error.message === "too many requests") {
      return { message: "We already have several requests from this number today. Please call or WhatsApp us, or try again tomorrow.", values };
    }
    console.error("parent request failed:", error.code);
    return { message: "Something went wrong on our side. Please try again, or call or WhatsApp us.", values };
  }
  const { parent_name, phone, need, area } = p.data;
  after(() => notifyAdmin({ subject: "New tutor request", text: `New tutor request from ${parent_name} (${phone}): ${need}, ${area}.`, path: "/admin/requests" }));
  done("/parent");
}

export async function giveFeedback(fd: FormData) {
  const p = z
    .object({
      request_id: z.coerce.number().int().positive(),
      rating: z.coerce.number().int().min(1).max(5),
      continue_with_tutor: z.enum(["yes", "no"]).transform((v) => v === "yes"),
      comments: z.string().max(1000).transform((v) => v || null),
    })
    .safeParse(Object.fromEntries(["request_id", "rating", "continue_with_tutor", "comments"].map((k) => [k, get(fd, k)])));
  if (!p.success) fail("/parent");
  const { db } = await parentDb();
  const { error } = await db.from("demo_feedback").insert(p.data);
  if (error) fail("/parent");
  const { request_id, rating, continue_with_tutor } = p.data;
  after(() =>
    notifyAdmin({
      subject: `Demo feedback for request #${request_id}`,
      text: `Demo feedback for request #${request_id}: ${rating}/5, ${continue_with_tutor ? "wants to continue" : "wants a different tutor"}.`,
      path: `/admin/requests/${request_id}`,
    }),
  );
  done("/parent");
}

export async function raiseTicket(fd: FormData) {
  const p = z
    .object({
      tuition_id: z.union([z.literal(""), z.coerce.number().int().positive()]).transform((v) => (v === "" ? null : v)),
      kind: z.enum(["replacement", "complaint", "other"]),
      message: z.string().min(5).max(1000),
    })
    .safeParse({ tuition_id: get(fd, "tuition_id"), kind: get(fd, "kind"), message: get(fd, "message") });
  if (!p.success) fail("/parent/support");
  const { db } = await parentDb();
  const { error } = await db.from("support_tickets").insert(p.data);
  if (error) fail("/parent/support");
  // The message itself stays in the dashboard: it may be sensitive.
  const what = { replacement: "replacement request", complaint: "complaint", other: "support message" }[p.data.kind];
  after(() => notifyAdmin({ subject: `New ${what}`, text: `A parent sent a new ${what}. Open Support to read it.`, path: "/admin/support" }));
  done("/parent/support");
}

export async function saveParentProfile(fd: FormData) {
  const p = z
    .object({
      full_name: z.string().min(2).max(80),
      phone: z.union([z.literal(""), mobile]).transform((v) => v || null),
    })
    .safeParse({ full_name: get(fd, "full_name"), phone: get(fd, "phone") });
  if (!p.success) fail("/parent/profile");
  const { user, db } = await parentDb();
  const { error } = await db.from("profiles").update(p.data).eq("id", user.id);
  if (error) fail("/parent/profile");
  done("/parent/profile");
}

// Codes a tutor has asked for at this parent's home right now (polled by the home page).
export async function myCodes(): Promise<ParentCode[]> {
  await requireRole("parent");
  return (await attendance({ action: "codes" })).codes ?? [];
}

// One review of HomeTutorsWorld per parent; the panel disappears once it's sent.
export async function giveSiteReview(fd: FormData) {
  const p = z
    .object({ rating: z.coerce.number().int().min(1).max(5), comment: z.string().max(600).transform((v) => v || null) })
    .safeParse({ rating: get(fd, "rating"), comment: get(fd, "comment") });
  if (!p.success) fail("/parent", "review");
  const { db } = await parentDb();
  const { error } = await db.from("site_reviews").insert(p.data);
  if (error && error.code !== "23505") fail("/parent"); // 23505: already reviewed, nothing to do
  after(() => notifyAdmin({ subject: "New website review", text: `A parent rated HomeTutorsWorld ${p.data.rating}/5. It shows on the website only after you approve it.`, path: "/admin" }));
  revalidatePath("/parent");
  redirect("/parent?reviewed=1");
}
