import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { safeNext, siteUrl } from "@/lib/url";

// Landing point for links in Supabase emails (password reset, confirm email). The link carries a
// one-time token that Supabase checks itself, so it works on any device or browser, unlike
// /auth/callback, which needs the browser that asked for the email.
const TYPES: EmailOtpType[] = ["recovery", "email", "signup", "email_change", "invite", "magiclink"];

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(request.nextUrl.searchParams.get("next"), type === "recovery" ? "/reset-password" : "/dashboard");

  if (tokenHash && type && TYPES.includes(type) && supabaseConfigured()) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${siteUrl()}${next}`);
  }
  return NextResponse.redirect(`${siteUrl()}/login?error=link`);
}
