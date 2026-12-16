import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/auth/AuthForms";
import { GoogleButton } from "@/components/auth/GoogleButton";

export const metadata: Metadata = { title: "Create an account | HomeTutorsWorld" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const sp = await searchParams;
  const role = sp.role === "teacher" ? "teacher" : "parent";

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[32px] font-extrabold leading-tight">Create your account</h1>
      <GoogleButton />
      <div className="flex items-center gap-3 text-base text-muted">
        <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
      </div>
      <SignupForm initialRole={role} />
      <p className="text-center text-base text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
