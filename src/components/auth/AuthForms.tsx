"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  requestPasswordReset,
  signIn,
  signUp,
  updatePassword,
  type AuthState,
} from "@/app/(auth)/actions";
import { Captcha } from "@/components/auth/Captcha";

const initial: AuthState = { status: "idle", message: "" };

const input =
  "h-[52px] w-full rounded-[10px] border-2 max-md:border-[1.5px] border-[#8A63B0] bg-white px-3.5 text-[17px] font-normal outline-none transition hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20";
const label = "flex flex-col gap-1.5 text-base font-semibold";
const submit =
  "pop h-[54px] w-full rounded-xl bg-primary text-lg font-extrabold text-white hover:bg-primary-hover disabled:opacity-60";

function Message({ state }: { state: AuthState }) {
  if (state.status === "idle") return null;
  return (
    <p
      role={state.status === "error" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-base font-bold ${
        state.status === "error" ? "bg-[#FDE7E4] text-[#A32015]" : "bg-[#DDF5E7] text-[#14603A]"
      }`}
    >
      {state.message}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, initial);
  return (
    <form action={action} className="flex flex-col gap-4" key={state.email ?? ""}>
      <input type="hidden" name="next" value={next} />
      <label className={label}>
        Email
        <input name="email" type="email" required autoComplete="email" maxLength={254} defaultValue={state.email} className={input} />
      </label>
      <label className={label}>
        <span className="flex justify-between">
          Password
          <Link href="/forgot-password" className="font-medium text-primary hover:underline">Forgot password?</Link>
        </span>
        <input name="password" type="password" required autoComplete="current-password" maxLength={72} className={input} />
      </label>
      <Captcha action="login" attempt={state} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={submit}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

export function SignupForm({ initialRole }: { initialRole: "parent" | "teacher" }) {
  const [state, action, pending] = useActionState(signUp, initial);
  const [role, setRole] = useState(initialRole);

  if (state.status === "ok") return <Message state={state} />;

  return (
    <form action={action} className="flex flex-col gap-4" key={state.email ?? ""}>
      <fieldset className="grid grid-cols-2 gap-2 rounded-xl bg-lavender p-1">
        <legend className="sr-only">I am a</legend>
        {(["parent", "teacher"] as const).map((r) => (
          <label
            key={r}
            className={`cursor-pointer rounded-lg py-3 text-center text-base font-bold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
              role === r ? "bg-white text-primary shadow-sm" : "text-muted"
            }`}
          >
            <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="sr-only" />
            {r === "parent" ? "Parent / student" : "Tutor"}
          </label>
        ))}
      </fieldset>
      <label className={label}>
        Full name
        <input name="fullName" required minLength={2} maxLength={80} autoComplete="name" className={input} />
      </label>
      <label className={label}>
        Email
        <input name="email" type="email" required autoComplete="email" maxLength={254} defaultValue={state.email} className={input} />
      </label>
      <label className={label}>
        Password
        <input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" aria-describedby="pw-hint" className={input} />
        <span id="pw-hint" className="text-[15px] font-normal leading-snug text-muted">8 to 72 characters, with a lowercase letter, a capital letter, a number and a symbol.</span>
      </label>
      <label className="flex items-start gap-2.5 text-base">
        <input type="checkbox" name="terms" required className="mt-0.5 h-6 w-6 shrink-0 accent-primary" />
        <span>
          I agree to the{" "}
          {role === "teacher" ? (
            <Link href="/terms/tutors" className="font-semibold text-primary hover:underline">tutor terms and conditions</Link>
          ) : (
            "terms of service"
          )}{" "}
          and <Link href="/privacy" className="font-semibold text-primary hover:underline">privacy policy</Link>.
        </span>
      </label>
      <Captcha action="signup" attempt={state} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={submit}>{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  if (state.status === "ok") return <Message state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className={label}>
        Email
        <input name="email" type="email" required autoComplete="email" maxLength={254} className={input} />
      </label>
      <Captcha action="reset" attempt={state} />
      <Message state={state} />
      <button type="submit" disabled={pending} className={submit}>{pending ? "Sending…" : "Send reset link"}</button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className={label}>
        New password
        <input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" aria-describedby="new-pw-hint" className={input} />
        <span id="new-pw-hint" className="text-[15px] font-normal leading-snug text-muted">8 to 72 characters, with a lowercase letter, a capital letter, a number and a symbol.</span>
      </label>
      <label className={label}>
        Confirm new password
        <input name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={input} />
      </label>
      <Message state={state} />
      <button type="submit" disabled={pending} className={submit}>{pending ? "Saving…" : "Save new password"}</button>
    </form>
  );
}
