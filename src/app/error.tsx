"use client";

import Link from "next/link";
import { site } from "@/lib/site";

// Shown instead of a blank page when something fails on our side (for example the database is briefly unreachable).
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-paper px-6 py-16">
      <div className="flex max-w-[520px] flex-col items-start gap-4">
        <h1 className="text-[32px] font-extrabold leading-tight md:text-[44px]">Something went wrong on our side</h1>
        <p className="text-[17px] leading-relaxed text-muted">Please try again in a moment. If it keeps happening, call or WhatsApp us on {site.phoneDisplay} and we&apos;ll help.</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="pop inline-flex min-h-[50px] items-center rounded-xl bg-primary px-6 text-[17px] font-extrabold text-white hover:bg-primary-hover">Try again</button>
          <Link href="/" className="pop inline-flex min-h-[50px] items-center rounded-xl border-2 border-night bg-white px-6 text-[17px] font-bold hover:bg-primary hover:text-white">Go to the home page</Link>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[50px] items-center px-2 text-[17px] font-bold text-primary underline underline-offset-4">WhatsApp us</a>
        </div>
      </div>
    </main>
  );
}
