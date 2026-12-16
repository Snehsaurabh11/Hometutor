import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { chooseRole } from "@/app/(auth)/actions";
import { getCurrentUser, roleHome } from "@/lib/auth";

export const metadata: Metadata = { title: "Welcome | HomeTutorsWorld" };

// Google sign-ups land here once to say whether they are a parent or a tutor.
export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (user.role !== "pending") redirect(roleHome[user.role]);

  return (
    <form action={chooseRole} className="flex flex-col gap-5">
      <h1 className="text-[32px] font-extrabold leading-tight">Welcome{user.name ? `, ${user.name}` : ""}!</h1>
      <p className="text-muted">How will you use HomeTutorsWorld? You can only choose this once.</p>
      <button name="role" value="parent" className="lift rounded-2xl border-2 border-line-strong p-5 text-left hover:border-primary hover:bg-lavender">
        <span className="block font-display text-xl font-extrabold">I&apos;m a parent or student</span>
        <span className="text-base text-muted">Find a verified home or online tutor.</span>
      </button>
      <button name="role" value="teacher" className="lift rounded-2xl border-2 border-line-strong p-5 text-left hover:border-primary hover:bg-lavender">
        <span className="block font-display text-xl font-extrabold">I&apos;m a tutor</span>
        <span className="text-base text-muted">Get home and online tuitions matched to you.</span>
      </button>
    </form>
  );
}
