import Link from "next/link";
import { site } from "@/lib/site";

// shortcut: the name set as text until the official logo file is supplied (public/logo.svg).
export function Logo() {
  return (
    <Link href="/" aria-label="HomeTutorsWorld home" className="shrink-0 py-2 font-display text-[clamp(17px,4.8vw,18.5px)] font-extrabold tracking-[-0.03em] text-night transition hover:text-primary sm:text-2xl">
      HomeTutorsWorld
    </Link>
  );
}

const links = [
  { href: "/", label: "Website" },
  { href: "/trust", label: "Trust and safety" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms/tutors", label: "Tutor terms" },
];

// Compact footer for the dashboards and the sign-in pages.
export function SmallFooter() {
  return (
    <footer className="bg-primary text-white print:hidden">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-start justify-between gap-x-12 gap-y-5 px-5 pb-8 pt-8 sm:px-8 md:pt-10">
        <div className="min-w-0">
          <p className="font-display text-2xl font-extrabold tracking-[-0.03em]">HomeTutorsWorld</p>
          <p className="text-base text-on-night">{site.tagline}, {site.office}</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 text-[17px] sm:flex sm:flex-wrap">
          {links.map((l) => <Link key={l.href} href={l.href} className="py-2 transition hover:text-accent">{l.label}</Link>)}
        </nav>
        <div className="flex min-w-0 flex-col text-[17px]">
          <p className="flex gap-6">
            <a href={`tel:${site.phone}`} className="py-2 font-bold text-accent underline-offset-4 hover:underline">Call {site.phoneDisplay}</a>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="py-2 font-bold text-accent underline-offset-4 hover:underline">WhatsApp</a>
          </p>
          <a href={`mailto:${site.email}`} className="py-1 [overflow-wrap:anywhere] hover:text-accent">{site.email}</a>
        </div>
      </div>
    </footer>
  );
}
