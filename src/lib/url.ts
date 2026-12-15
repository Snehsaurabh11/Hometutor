export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

// Only same-site paths, so a crafted link can't bounce users to another site. Parsed the way a browser
// does, because browsers drop tabs and line breaks: "/<tab>/evil.example" means "//evil.example".
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  if (!next?.startsWith("/")) return fallback;
  const base = "http://same-site.invalid";
  const url = URL.parse(next, base);
  return url?.origin === base && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : fallback;
}
