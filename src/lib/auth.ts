import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type Role = "pending" | "parent" | "teacher" | "admin";

export const roleHome: Record<Role, string> = {
  pending: "/onboarding",
  parent: "/parent",
  teacher: "/teacher",
  admin: "/admin",
};

// The signed-in user's id, email and role, read on the server. Redirects to /login if signed out.
export async function getCurrentUser() {
  await connection(); // always per request: these pages must never be prerendered
  if (!supabaseConfigured()) redirect("/login?error=1");
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) console.error("profile read failed:", error.code, error.message);

  return {
    id: auth.user.id,
    email: auth.user.email ?? "",
    name: (profile?.full_name as string | null) ?? null,
    role: ((profile?.role as Role | undefined) ?? "pending") as Role,
    tourDone: auth.user.user_metadata?.tour_done === true,
  };
}

// Server-side gate for each dashboard: wrong role → sent to their own home.
export async function requireRole(role: Role) {
  const user = await getCurrentUser();
  if (user.role !== role) redirect(roleHome[user.role]);
  return user;
}
