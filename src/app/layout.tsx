import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://hometutorsworld.in"),
  title: "HomeTutorsWorld | Verified Home Tutors in Delhi NCR",
  description:
    "Verified home and online tutors for every subject and class across Delhi, Noida, Greater Noida, Gurgaon, Faridabad and Ghaziabad. Free demo class within 24 hours.",
  openGraph: { siteName: "HomeTutorsWorld", locale: "en_IN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} antialiased`}>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
