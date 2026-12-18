"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { safeNext, siteUrl } from "@/lib/url";

export type AuthState = { status: "idle" | "ok" | "error"; message: string; email?: string };

// Generic messages on purpose: they never say whether an email is registered.
const MSG = {
  invalid: "Invalid email or password.",
  locked: "Too many attempts. Try again in 15 minutes or reset your password.",
  captcha: "The security check didn't finish. Please wait for it to say success, then try again.",
  failed: "Something went wrong. Please try again.",
  checkEmail: "Check your email for a link to continue.",
  reset: "If an account exists for that email, we've sent a password reset link.",
};

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
// Matches the Supabase password policy. 72 is bcrypt's limit.
const PASSWORD_RULE = "Use 8 to 72 characters with a lowercase letter, a capital letter, a number and a symbol.";
const password = z
  .string()
  .min(8)
  .max(72)
  .regex(/[a-z]/)
  .regex(/[A-Z]/)
  .regex(/[0-9]/)
  .regex(/[^A-Za-z0-9]/);

const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");
// The answer from the CAPTCHA on the form. Supabase checks it, once CAPTCHA protection is on there.
const captcha = (fd: FormData) => ({ captchaToken: field(fd, "cf-turnstile-response").slice(0, 2048) || undefined });

export async function signIn(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const parsed = z.object({ email, password: z.string().min(1).max(72) }).safeParse({
    email: field(fd, "email"),
    password: field(fd, "password"),
  });
  const typedEmail = field(fd, "email").slice(0, 254);
  if (!parsed.success) return { status: "error", message: MSG.invalid, email: typedEmail };
  if (!supabaseConfigured()) return { status: "error", message: MSG.failed, email: typedEmail };

  const supabase = await createClient();
  const { data: locked, error: lockErr } = await supabase.rpc("login_locked", { p_email: parsed.data.email });
  if (lockErr) return { status: "error", message: MSG.failed, email: typedEmail };
  if (locked) return { status: "error", message: MSG.locked, email: typedEmail };

  const { error } = await supabase.auth.signInWithPassword({ ...parsed.data, options: captcha(fd) });
  if (error) {
    if (error.code === "invalid_credentials") {
      // The key proves the call comes from this server: without it, anyone could lock anyone's account.
      const { data: nowLocked, error: countErr } = await supabase.rpc("record_login_failure", {
        p_email: parsed.data.email,
        p_key: process.env.LOGIN_LOCK_KEY ?? "",
      });
      if (countErr) console.error("login failure not counted:", countErr.code);
      return { status: "error", message: nowLocked ? MSG.locked : MSG.invalid, email: typedEmail };
    }
    if (error.code === "email_not_confirmed") {
      return { status: "error", message: "Please confirm your email first, using the link we sent you.", email: typedEmail };
    }
    if (error.code === "captcha_failed") return { status: "error", message: MSG.captcha, email: typedEmail };
    console.error("signIn failed:", error.code ?? error.status);
    return { status: "error", message: MSG.failed, email: typedEmail };
  }

  await supabase.rpc("clear_login_failures");
  redirect(safeNext(field(fd, "next")));
}

export async function signUp(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const parsed = z
    .object({
      fullName: z.string().trim().min(2).max(80),
      email,
      password,
      role: z.enum(["parent", "teacher"]),
      terms: z.literal("on"),
    })
    .safeParse({
      fullName: field(fd, "fullName"),
      email: field(fd, "email"),
      password: field(fd, "password"),
      role: field(fd, "role"),
      terms: field(fd, "terms"),
    });
  const typedEmail = field(fd, "email").slice(0, 254);

  if (!parsed.success) {
    const pw = parsed.error.issues.some((i) => i.path[0] === "password");
    return {
      status: "error",
      message: pw
        ? PASSWORD_RULE
        : "Please check your details and accept the terms.",
      email: typedEmail,
    };
  }
  if (!supabaseConfigured()) return { status: "error", message: MSG.failed, email: typedEmail };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      ...captcha(fd),
      emailRedirectTo: `${siteUrl()}/auth/callback`,
      data: { full_name: parsed.data.fullName, role: parsed.data.role },
    },
  });

  // An already-registered email gets the same reply, so sign-up can't be used to probe accounts.
  if (error && error.code !== "user_already_exists") {
    if (error.code === "weak_password") {
      return { status: "error", message: PASSWORD_RULE, email: typedEmail };
    }
    if (error.code === "email_address_invalid") {
      return { status: "error", message: "Please use a real email address you can open.", email: typedEmail };
    }
    if (error.code === "captcha_failed") return { status: "error", message: MSG.captcha, email: typedEmail };
    console.error("signUp failed:", error.code ?? error.status);
    return { status: "error", message: MSG.failed, email: typedEmail };
  }
  return { status: "ok", message: "Account created. " + MSG.checkEmail };
}

export async function requestPasswordReset(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const parsed = email.safeParse(field(fd, "email"));
  if (!parsed.success) return { status: "error", message: "Please enter a valid email address." };
  if (!supabaseConfigured()) return { status: "error", message: MSG.failed };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    ...captcha(fd),
    redirectTo: `${siteUrl()}/auth/callback?next=/reset-password`,
  });
  if (error?.code === "captcha_failed") return { status: "error", message: MSG.captcha };
  if (error && error.status !== 429) console.error("reset failed:", error.code ?? error.status);
  return { status: "ok", message: MSG.reset };
}

export async function updatePassword(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const pw = field(fd, "password");
  if (!password.safeParse(pw).success) {
    return { status: "error", message: PASSWORD_RULE };
  }
  if (pw !== field(fd, "confirm")) return { status: "error", message: "The two passwords don't match." };
  if (!supabaseConfigured()) return { status: "error", message: MSG.failed };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: pw });
  if (error) {
    if (error.code === "same_password") return { status: "error", message: "Choose a password you haven't used here before." };
    console.error("updatePassword failed:", error.code ?? error.status);
    return { status: "error", message: MSG.failed };
  }
  await supabase.rpc("clear_login_failures");
  redirect("/dashboard");
}

export async function signInWithGoogle(fd: FormData) {
  if (!supabaseConfigured()) redirect("/login?error=1");
  const supabase = await createClient();
  const next = safeNext(String(fd.get("next") ?? ""));
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect("/login?error=1");
  redirect(data.url);
}

// Google's sign-in window on our own page (components/auth/GoogleButton.tsx) hands us Google's signed ID token;
// Supabase checks it with Google and the nonce, then signs the user in. Nothing goes through supabase.co in the browser.
export async function signInWithGoogleToken(token: string, nonce: string, next: string): Promise<{ error: string }> {
  if (typeof token !== "string" || token.length < 20 || token.length > 8192 || typeof nonce !== "string" || nonce.length > 200) {
    return { error: MSG.failed };
  }
  if (!supabaseConfigured()) return { error: MSG.failed };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token, nonce });
  if (error) {
    console.error("google sign-in failed:", error.code ?? error.status);
    return { error: "Google sign-in didn't work. Please try again, or sign in with your email." };
  }
  redirect(safeNext(next));
}

export async function signOut() {
  if (supabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function chooseRole(fd: FormData) {
  const role = z.enum(["parent", "teacher"]).safeParse(fd.get("role"));
  if (!role.success) redirect("/onboarding");
  const supabase = await createClient();
  await supabase.rpc("choose_role", { new_role: role.data });
  redirect("/dashboard");
}

// The dashboard tour was finished or skipped: remember it on the account, so it shows only once.
export async function finishTour() {
  if (!supabaseConfigured()) return;
  const supabase = await createClient();
  await supabase.auth.updateUser({ data: { tour_done: true } });
}
