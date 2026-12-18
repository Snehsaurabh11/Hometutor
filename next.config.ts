import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// Cloudflare Turnstile, the CAPTCHA on the sign-in forms.
const captcha = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? " https://challenges.cloudflare.com" : "";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
// Google's sign-in window ("Continue with Google" on the sign-in and sign-up pages).
const gis = " https://accounts.google.com/gsi/";

// 'unsafe-inline' scripts: Next.js needs them unless every page is rendered per request with a nonce,
// which would make the landing page slower. Scripts from other sites are still blocked.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${captcha} https://accounts.google.com/gsi/client`,
  `frame-src 'self'${captcha}${gis}`,
  `style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style`,
  "img-src 'self' blob: data:",
  `connect-src 'self'${isDev ? " ws:" : ""}${gis}`,
  "object-src 'none'",
  "base-uri 'self'",
  // Backup Google sign-in (if Google's window can't load): a form that redirects through Supabase to Google.
  `form-action 'self' ${supabase} https://accounts.google.com`,
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  // Off for now: every dashboard reads the login cookie, so nothing there can be prerendered anyway.
  cacheComponents: false,
  poweredByHeader: false,
  experimental: {
    // Tutor document uploads go through a Server Action; the form makes files small first, this only lets the action answer politely when it could not.
    serverActions: { bodySizeLimit: "6mb" },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
