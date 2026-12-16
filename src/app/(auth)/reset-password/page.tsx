import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Choose a new password | HomeTutorsWorld" };

// Reached from the reset email link; the proxy sends visitors without a session to /login.
export default function ResetPasswordPage() {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[32px] font-extrabold leading-tight">Choose a new password</h1>
      <ResetPasswordForm />
    </div>
  );
}
