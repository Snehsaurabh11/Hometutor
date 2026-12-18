import type { MetadataRoute } from "next";

// Lets phones and computers install the site like an app ("Add to Home screen").
// It opens on the user's dashboard (signed-out users are sent to sign in first).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "HomeTutorsWorld",
    short_name: "HomeTutors",
    description: "Verified home tutors in Delhi NCR. Your tuition, class codes, fees and messages in one place.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#fbf8fe",
    theme_color: "#e1f5eb",
    lang: "en-IN",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
