import Link from "@/components/SectionLink";
import { detailPages, SiteFrame } from "@/components/SiteFrame";
import { site } from "@/lib/site";

// Building blocks for the detail pages: services, subjects, locations and trust.
export const wrap = "mx-auto max-w-[1200px] px-6 py-16 sm:px-8 md:py-24";
export const h2 = "text-[28px] font-extrabold leading-[1.16] tracking-[-0.03em] md:leading-none md:text-[clamp(44px,5vw,64px)]";

export type Faq = { q: string; a: string };

export function Faqs({ items }: { items: Faq[] }) {
  return (
    <div className="flex flex-col border-b-2 border-night max-md:border-b max-md:border-[#8a63b0]">
      {items.map((f) => (
        <details key={f.q} className="group border-t-2 border-night max-md:border-t max-md:border-[#8a63b0]">
          <summary className="flex cursor-pointer list-none items-center py-4 md:py-5 justify-between gap-4 text-base font-bold leading-[1.4] md:leading-[1.25] transition hover:translate-x-1 md:text-[22px]">
            {f.q}
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 md:h-8 md:w-8 items-center justify-center rounded-full bg-primary text-2xl leading-none text-white max-md:bg-transparent max-md:text-primary transition group-open:rotate-45">+</span>
          </summary>
          <p className="max-w-[620px] pb-5 text-base leading-[1.55] max-md:text-muted md:pb-5 md:text-lg md:leading-relaxed">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Intro({ title, text }: { title: string; text?: string }) {
  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      <h2 className={h2}>{title}</h2>
      {text && <p className="text-base leading-[1.55] text-muted md:text-[17px] md:leading-relaxed">{text}</p>}
    </div>
  );
}

export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((t) => <li key={t} className="rounded-[10px] border border-line-strong bg-white px-3.5 py-2 text-[15px] font-semibold text-night transition hover:-translate-y-0.5 hover:border-night hover:bg-primary hover:text-white">{t}</li>)}
    </ul>
  );
}

// Page frame: dark header with the title, then the content, questions, and a closing call to action.
export function DetailPage({ path, title, highlight, lead, art, faqs, children }: {
  path: string;
  title: string;
  highlight: string;
  lead: string;
  art: React.ReactNode;
  faqs: Faq[];
  children: React.ReactNode;
}) {
  return (
    <SiteFrame>
      <section className="overflow-hidden bg-mint text-night">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-8 px-6 pb-12 pt-5 sm:px-8 md:gap-10 md:pb-20 md:pt-12">
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-4 md:gap-6">
            <nav aria-label="Breadcrumb" className="text-base font-semibold">
              <Link href="/" className="underline-offset-4 hover:underline">Home</Link> <span aria-hidden="true">/</span>{" "}
              <span aria-current="page">{detailPages.find((p) => p.href === path)?.label}</span>
            </nav>
            <h1 className="text-[34px] font-extrabold leading-[1] max-md:leading-[1.14] tracking-[-0.035em] md:text-[clamp(52px,6vw,76px)]">{title} <span className="text-primary">{highlight}</span></h1>
            <p className="max-w-[560px] text-base max-md:text-muted leading-[1.55] md:leading-[1.5] md:text-[21px]">{lead}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/#request" className="pop rounded-[10px] border-[3px] border-primary bg-primary max-md:rounded-xl max-md:text-base px-7 py-3 text-center text-lg font-extrabold text-white hover:border-primary-hover hover:bg-primary-hover md:py-4">Find a tutor</Link>
              <a href={`tel:${site.phone}`} className="pop rounded-[10px] max-md:hidden border-[3px] border-night px-7 py-4 text-center text-lg font-extrabold hover:bg-primary hover:text-white">Call {site.phoneDisplay}</a>
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_340px] rounded-[20px] bg-primary p-4 text-white md:rounded-[28px] md:p-9">{art}</div>
        </div>
      </section>

      {children}

      <section className="bg-lavender">
        <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-5 max-md:px-6 py-16 md:gap-8 md:py-24">
          <h2 className={`${h2} md:text-center`}>Questions parents ask</h2>
          <Faqs items={faqs} />
        </div>
      </section>

      <section className={`${wrap} flex flex-col gap-5 md:gap-10`}>
        <div className="flex flex-col items-start gap-5 rounded-[20px] bg-mint-2 p-6 md:rounded-[28px] text-night md:flex-row md:items-center md:justify-between md:p-12">
          <div className="flex max-w-[620px] flex-col gap-2">
            <h2 className="text-2xl font-extrabold leading-[1.2] md:leading-[1.1] md:text-[36px]">Meet the tutor before you decide</h2>
            <p className="text-base leading-[1.55] max-md:text-muted md:text-[17px] md:leading-relaxed">Tell us the class, subject and area. We call you back, pick a tutor and arrange a free demo class.</p>
          </div>
          <Link href="/#request" className="pop shrink-0 rounded-[10px] bg-primary px-7 py-4 text-lg font-extrabold text-white hover:bg-primary-hover max-md:hidden">Find a tutor</Link>
        </div>
        <nav aria-label="More about HomeTutorsWorld" className="grid gap-3 sm:grid-cols-3">
          {detailPages.filter((p) => p.href !== path).map((p) => (
            <Link key={p.href} href={p.href} className="flex items-center justify-between lift rounded-2xl border border-line-strong bg-white px-5 py-4 text-lg font-bold hover:border-primary">
              {p.label}<span aria-hidden="true" className="text-primary">→</span>
            </Link>
          ))}
        </nav>
      </section>
    </SiteFrame>
  );
}
