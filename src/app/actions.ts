"use server";

import { after } from "next/server";
import { z } from "zod";
import { ALREADY_SUBMITTED } from "@/lib/labels";
import { notifyAdmin } from "@/lib/notify";
import { cleanMobile } from "@/lib/phone";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type RequestState = {
  status: "idle" | "ok" | "error";
  message: string;
  // Echoed back on error so the form keeps what the parent typed.
  values?: Record<"name" | "phone" | "need" | "area", string>;
};

const requestSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().transform((v) => cleanMobile(v) ?? "").pipe(z.string().min(1)),
  need: z.string().trim().min(2).max(160),
  area: z.string().trim().min(2).max(120),
  // Honeypot: real people leave this hidden field empty.
  website: z.string().max(0),
});

export async function requestTutor(_prev: RequestState, formData: FormData): Promise<RequestState> {
  const text = (k: string) => String(formData.get(k) ?? "").slice(0, 200);
  const values = { name: text("name"), phone: text("phone"), need: text("need"), area: text("area") };
  const parsed = requestSchema.safeParse({ ...values, website: text("website") });

  if (!parsed.success) {
    // Generic on purpose: never echo internals back to the visitor.
    const phoneWrong = parsed.error.issues.some((i) => i.path[0] === "phone");
    return {
      status: "error",
      message: phoneWrong ? "Please enter a 10-digit Indian mobile number that starts with 6, 7, 8 or 9." : "Please check your details and try again.",
      values,
    };
  }

  if (!supabaseConfigured()) return { status: "error", message: "Something went wrong. Please call or WhatsApp us.", values };
  const supabase = await createClient();
  // No .select(): submitters may add a request but never read requests back.
  const { error } = await supabase.from("tutor_requests").insert({
    parent_name: parsed.data.name,
    phone: parsed.data.phone,
    need: parsed.data.need,
    area: parsed.data.area,
  });
  if (error) {
    if (error.hint === "already submitted") return { status: "error", message: ALREADY_SUBMITTED, values };
    if (error.message === "too many requests") {
      return { status: "error", message: "We've received a lot of requests. Please call or WhatsApp us instead.", values };
    }
    console.error("request insert failed:", error.code);
    return { status: "error", message: "Something went wrong. Please call or WhatsApp us.", values };
  }

  const { name, phone: mobile, need, area } = parsed.data;
  after(() => notifyAdmin({ subject: "New tutor request", text: `New tutor request from ${name} (${mobile}): ${need}, ${area}.`, path: "/admin/requests" }));
  return { status: "ok", message: "Thank you! We'll call you back soon to set up your free demo class." };
}
