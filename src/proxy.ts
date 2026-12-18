import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/dashboard", "/admin", "/parent", "/teacher", "/onboarding", "/reset-password"];

// Refreshes the Supabase session cookie on each request and sends signed-out visitors
// away from private pages. Role checks happen again on the server in each dashboard layout.
export async function proxy(request: NextRequest) {
  // One secure address for everyone: http:// and www. go to https://hometutorsworld.in, same page.
  const { hostname, protocol } = request.nextUrl;
  // The old workers.dev address too, so search engines see one website, not two copies.
  if (hostname.endsWith(".workers.dev") || (hostname.endsWith("hometutorsworld.in") && (hostname.startsWith("www.") || protocol === "http:"))) {
    const to = request.nextUrl.clone();
    to.hostname = "hometutorsworld.in";
    to.protocol = "https:";
    to.port = "";
    return NextResponse.redirect(to, 308);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;

  if (!data?.claims && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = "";
    login.searchParams.set("next", path);
    return NextResponse.redirect(login);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
