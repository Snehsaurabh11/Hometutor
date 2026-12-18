import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Gabarito, Onest } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz"] });
// Phones only (globals.css, "Phones"). Not preloaded, so larger screens never download them.
const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"], preload: false });
const onest = Onest({ variable: "--font-onest", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://hometutorsworld.in"),
  title: "HomeTutorsWorld | Verified Home Tutors in Delhi NCR",
  description:
    "Verified home and online tutors for every subject and class across Delhi, Noida, Greater Noida, Gurgaon, Faridabad and Ghaziabad. Free demo class within 24 hours.",
  openGraph: { siteName: "HomeTutorsWorld", locale: "en_IN", type: "website" },
  twitter: { card: "summary_large_image" },
  applicationName: "HomeTutorsWorld",
  // iPhone "Add to Home Screen": opens full screen, named HomeTutorsWorld (the icon is app/apple-icon.png).
  appleWebApp: { capable: true, title: "HomeTutorsWorld", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#e1f5eb" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${gabarito.variable} ${onest.variable} antialiased`}>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
