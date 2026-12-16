import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/subjects", "/locations", "/trust", "/signup", "/terms/tutors", "/privacy"].map((path) => ({ url: `https://hometutorsworld.in${path}` }));
}
