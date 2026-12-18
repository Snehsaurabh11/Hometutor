import Link from "@/components/SectionLink";
import { Logo } from "@/components/Brand";
import { InstallApp } from "@/components/InstallApp";
import { SiteMenu } from "@/components/SiteMenu";
import { site } from "@/lib/site";

export const detailPages = [
  { href: "/services", label: "Our services" },
  { href: "/subjects", label: "Subjects and courses" },
  { href: "/locations", label: "Locations we serve" },
  { href: "/trust", label: "Trust and safety" },
];

const menu = [
  { href: "/#services", label: "Services" },
  { href: "/#classes", label: "Classes" },
  { href: "/#areas", label: "Areas" },
  { href: "/#why", label: "Why us" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/#questions", label: "Questions" },
  { href: "/signup?role=teacher", label: "Become a tutor" },
];

const footer = [
  { title: "Find a tutor", links: [{ href: "/#how", label: "How it works" }, { href: "/reviews", label: "Reviews" }, ...detailPages.slice(0, 3)] },
  { title: "Trust us", links: [detailPages[3], { href: "/#questions", label: "Questions" }, { href: "/privacy", label: "Privacy policy" }] },
  { title: "For tutors", links: [{ href: "/signup?role=teacher", label: "Become a tutor" }, { href: "/terms/tutors", label: "Tutor terms" }, { href: "/login", label: "Sign in" }] },
];

const whatsappLabel = "Chat with HomeTutorsWorld on WhatsApp";

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" />
      <path d="M9 9.5c.3 1.6 1.9 3.6 4 4.4l1.2-1.1 1.8.9c-.2 1-1.1 1.7-2.1 1.6C10.6 15 8.5 12.6 8.3 10c0-1 .6-1.8 1.5-2l.9 1.8z" />
    </svg>
  );
}

// Header, footer, WhatsApp button and the phone bottom bar shared by the homepage and the detail pages.
export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-50 bg-mint">
        <div className="mx-auto flex h-[58px] max-w-[1200px] items-center justify-between gap-3 pl-2 pr-4 sm:h-[68px] sm:px-8 lg:h-[76px]">
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <SiteMenu items={menu} />
            <Logo />
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <nav aria-label="Main" className="hidden items-center gap-5 text-[17px] font-semibold text-night lg:flex">
              {menu.slice(0, 5).map((i) => (
                <Link key={i.href} href={i.href} className="border-b-[3px] border-transparent py-2 transition hover:border-night">{i.label}</Link>
              ))}
            </nav>
            <Link href="/login" className="whitespace-nowrap py-2.5 text-base font-bold text-night underline underline-offset-4 transition hover:text-primary md:text-[17px] md:font-semibold">Sign in</Link>
            <Link href="/#request" className="pop rounded-[10px] bg-primary px-5 py-3 text-[17px] font-bold text-white hover:bg-primary-hover max-md:hidden">Book a free demo</Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="bg-primary text-white">
        {/* Phones get one compact two-column list of links; the booking and call buttons are in the bottom bar. */}
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-x-12 gap-y-10 px-6 pb-8 pt-12 max-md:grid max-md:grid-cols-2 max-md:gap-x-5 max-md:gap-y-0 sm:px-8 md:pb-11 md:pt-14">
          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-5 max-md:col-span-2 max-md:mb-4">
            <p className="font-display text-[28px] font-extrabold leading-[1.16] md:leading-[1.05] tracking-[-0.03em] md:text-[40px]">When should we ring your bell?</p>
            <div className="flex flex-wrap gap-3 max-md:hidden">
              <Link href="/#request" className="pop rounded-[10px] bg-accent px-5 py-4 text-lg font-extrabold text-night">Book a free demo</Link>
              <a href={`tel:${site.phone}`} className="pop rounded-[10px] border-[3px] border-white px-5 py-[13px] text-lg font-extrabold hover:bg-white hover:text-night">Call {site.phoneDisplay}</a>
            </div>
            <InstallApp variant="footer" />
          </div>
          {footer.map((c) => (
            <nav key={c.title} aria-label={c.title} className="flex min-w-0 flex-[1_1_160px] flex-col items-start gap-1 max-md:contents">
              <p className="mb-1 text-xl font-extrabold text-accent max-md:hidden">{c.title}</p>
              {c.links.map((l) => <Link key={l.href} href={l.href} className="py-2.5 text-base transition hover:translate-x-1 hover:text-accent md:py-1.5 md:text-lg">{l.label}</Link>)}
            </nav>
          ))}
        </div>
        <div className="mx-6 border-t-2 max-md:border-t border-night-chip max-md:pb-[88px] md:mx-0">
          <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-x-8 gap-y-1 py-4 text-[15px] md:py-5 md:pl-8 md:pr-24 md:text-[17px]">
            <span>HomeTutorsWorld, {site.tagline}</span>
            <span className="[overflow-wrap:anywhere]">{site.office}. {site.email}</span>
          </div>
        </div>
      </footer>

      {/* Phones: booking, call and WhatsApp within thumb reach. Larger screens: the floating WhatsApp button. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2.5 bg-white px-3.5 pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-4px_16px_rgb(43_15_71/0.1)] md:hidden">
        <Link href="/#request" className="pop flex min-h-[52px] flex-1 items-center justify-center rounded-xl bg-primary text-base font-extrabold text-white">Book a free demo</Link>
        <a href={`tel:${site.phone}`} aria-label={`Call ${site.phoneDisplay}`} className="pop flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-lavender text-primary">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor"><path d="M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4 5.5a2 2 0 0 1 2-2z" /></svg>
        </a>
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={whatsappLabel} className="pop flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-[#128C4A]"><WhatsAppIcon /></a>
      </div>
      <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={whatsappLabel} className="pop fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#128C4A] shadow-lg max-md:hidden"><WhatsAppIcon /></a>
    </>
  );
}
