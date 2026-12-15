import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/parent", "/teacher", "/dashboard", "/onboarding", "/auth/"] },
    sitemap: "https://hometutorsworld.in/sitemap.xml",
  };
}
