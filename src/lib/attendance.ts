import "server-only";
import { createClient } from "@/lib/supabase/server";

// Talks to the "attendance" Edge Function (supabase/functions/attendance) as the signed-in user.
export type ParentCode = { session_id: number; student_label: string; tutor_name: string | null; code: string; expires_at: string };
export type AttendanceReply = { error?: string; session_id?: number; expires_at?: string; result?: string; tries_left?: number; codes?: ParentCode[] };

export async function attendance(body: Record<string, unknown>): Promise<AttendanceReply> {
  const db = await createClient();
  const { data, error } = await db.functions.invoke("attendance", { body });
  if (!error) return data as AttendanceReply;
  // A 4xx/5xx from the function: its JSON body says why.
  const res = (error as { context?: Response }).context;
  return ((await res?.json?.().catch(() => null)) as AttendanceReply | null) ?? { error: "failed" };
}

// One class of a tutor or parent, from my_classes().
export type ClassRow = {
  id: number; tuition_id: number; student_label: string; class_date: string; status: "arrived" | "verified";
  method: "otp" | "admin" | null; arrived_at: string | null; verified_at: string | null; fee: number | null; tutor_payout: number | null;
};
