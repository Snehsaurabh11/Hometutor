"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { notifyAdmin } from "@/lib/notify";
import { createClient } from "@/lib/supabase/server";

async function parentDb() {
  const user = await requireRole("parent");
  return { user, db: await createClient() };
}

const get = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const mobile = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/));

function fail(path: string, code = "1"): never {
  redirect(`${path}?error=${code}`);
}
function done(path: string): never {
  revalidatePath(path);
  redirect(`${path}?saved=1`);
}

export async function createRequest(fd: FormData) {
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
    .safeParse(Object.fromEntries(["parent_name", "phone", "need", "area", "mode", "term", "timings"].map((k) => [k, get(fd, k)])));
  if (!p.success) fail("/parent/request");
  const { user, db } = await parentDb();
  const { error } = await db.from("tutor_requests").insert({ ...p.data, parent_id: user.id });
  if (error) {
    console.error("parent request failed:", error.code);
    fail("/parent/request");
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
