import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/AuthForms";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { safeNext } from "@/lib/url";

export const metadata: Metadata = { title: "Sign in | HomeTutorsWorld" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  const failed = sp.error !== undefined;

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[32px] font-extrabold leading-tight">Sign in</h1>
      {failed && (
        <p role="alert" className="rounded-xl bg-[#FDE7E4] px-4 py-3 text-base font-semibold text-[#A32015]">
          {sp.error === "link" ? (
            <>That link didn&apos;t work. It may be old or already used. Please <Link href="/forgot-password" className="underline underline-offset-4">ask for a new reset email</Link>, or sign in below.</>
          ) : (
            "Something went wrong. Please try again."
          )}
        </p>
      )}
      <GoogleButton next={next} />
      <div className="flex items-center gap-3 text-base text-muted">
        <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
      </div>
      <LoginForm next={next} />
      <p className="text-center text-base text-muted">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
