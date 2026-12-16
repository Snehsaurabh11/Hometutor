import Link from "next/link";
import { site } from "@/lib/site";

// shortcut: the name set as text until the official logo file is supplied (public/logo.svg).
export function Logo() {
  return (
    <Link href="/" aria-label="HomeTutorsWorld home" className="shrink-0 py-2 font-display text-[clamp(17px,5.2vw,20px)] font-extrabold tracking-[-0.03em] text-night transition hover:text-primary sm:text-2xl">
      HomeTutorsWorld
    </Link>
  );
}

// The marigold and mango-leaf garland that hangs over the front door.
export function Garland() {
  const drops = Array.from({ length: 32 }, (_, i) => i * 120);
  return (
    <svg aria-hidden="true" viewBox="0 0 3840 64" preserveAspectRatio="xMidYMin slice" className="block h-11 w-full md:h-16">
      <path d={`M0 12q60 22 120 0${"t120 0".repeat(31)}`} fill="none" stroke="#1F7A4D" strokeWidth="4" />
      {drops.map((x) => <path key={x} d={`M${x + 60} 20q-12 22 0 42q12-20 0-42z`} fill="#1F7A4D" />)}
      {drops.map((x, i) => (
        <g key={x}>
          <circle cx={x + 4} cy="20" r="11" fill={i % 2 ? "#E5432D" : "#FFD84D"} />
          <circle cx={x + 30} cy="26" r="11" fill={i % 2 ? "#FFD84D" : "#E5432D"} />
          <circle cx={x + 90} cy="20" r="11" fill={i % 2 ? "#E5432D" : "#FFD84D"} />
        </g>
      ))}
    </svg>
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
    <footer className="bg-night text-white print:hidden">
      <Garland />
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-start justify-between gap-x-12 gap-y-5 px-5 pb-8 pt-4 sm:px-8 md:pt-6">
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
