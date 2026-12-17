import Link from "next/link";

// Shared look for the admin, tutor and parent dashboards.
export const card = "glow rounded-[20px] border-2 border-line bg-white p-4 sm:p-7";
export const input =
  "h-[50px] min-w-0 rounded-[10px] border-2 max-md:border-[1.5px] border-[#8A63B0] bg-white px-3.5 text-[17px] font-normal outline-none transition hover:border-primary focus:border-primary focus:ring-4 focus:ring-primary/20";
export const label = "flex min-w-0 flex-col gap-1.5 text-base font-semibold";
export const btn = "pop inline-flex min-h-[50px] items-center justify-center rounded-xl bg-primary px-6 text-[17px] font-extrabold text-white hover:bg-primary-hover";
export const btnGhost = "pop inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-xl border-2 border-night bg-white px-4 text-base font-bold text-night hover:bg-primary hover:text-white";
export const h2 = "text-[24px] font-extrabold leading-tight md:text-[28px]";
export const name = "font-display text-[21px] font-extrabold leading-tight tracking-[-0.02em] md:text-2xl";
export const textLink = "font-bold text-primary underline underline-offset-4 hover:text-primary-hover";

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 className="min-w-0 text-[30px] font-extrabold leading-[1.14] md:leading-[1.04] [overflow-wrap:anywhere] md:text-[46px]">{title}</h1>
      {children}
    </div>
  );
}

export function Back({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className={`${textLink} self-start py-1 text-[17px] print:hidden`}><span aria-hidden="true">← </span>{children}</Link>;
}

const good = "rounded-xl bg-[#DDF5E7] px-5 py-4 text-[17px] font-bold text-[#14603A]";
const bad = "rounded-xl bg-[#FDE7E4] px-5 py-4 text-[17px] font-bold text-[#A32015]";

// Shows "Saved" or a generic error after a form posts back with ?saved=1 / ?error=…
export function Notice({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  if (sp.saved) return <p role="status" className={good}>Saved.</p>;
  if (sp.error === "rate")
    return <p role="alert" className={bad}>No bill made: the service charge rate for this tuition type isn&apos;t set (Settings), or a short course was already billed.</p>;
  if (sp.error === "hourly")
    return <p role="alert" className={bad}>No bill made: this tuition is charged per hour, so each class is billed from attendance.</p>;
  if (sp.error === "already_verified")
    return <p role="alert" className={bad}>That class is already marked present. Nothing was changed, so nobody is paid twice.</p>;
  if (sp.error === "bad_date")
    return <p role="alert" className={bad}>Choose a date between the tuition&apos;s start date and today.</p>;
  if (sp.error === "reason" || sp.error === "reason_required")
    return <p role="alert" className={bad}>Please choose the tuition and date, and write the reason (at least 5 characters).</p>;
  if (sp.error === "file")
    return <p role="alert" className={bad}>That file wasn&apos;t uploaded. Please check the file type and size allowed for that document and try again.</p>;
  if (sp.error === "notfound")
    return <p role="alert" className={bad}>No account found with that email.</p>;
  if (sp.error === "message")
    return <p role="alert" className={bad}>Your message wasn&apos;t sent. Please write up to 1,000 characters and try again.</p>;
  if (sp.error)
    return <p role="alert" className={bad}>That didn&apos;t save. Please check the values and try again.</p>;
  return null;
}

const tones: Record<string, string> = {
  green: "bg-[#DDF5E7] text-[#14603A]",
  amber: "bg-[#FFE9BF] text-[#6B4000]",
  violet: "bg-lavender text-primary",
  grey: "bg-[#ECE9F1] text-muted",
  red: "bg-[#FDE7E4] text-[#A32015]",
};

export function Badge({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) {
  return <span className={`inline-block rounded-lg px-3 py-1 text-[15px] font-bold leading-snug ${tones[tone]}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-[20px] bg-lavender p-7 text-center text-[17px] font-semibold text-muted md:p-10">{children}</p>;
}

// On phones each row becomes its own card and the headings move beside the values (globals.css, .stack-table).
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="stack-table md:overflow-x-auto md:rounded-[20px] md:border-2 md:border-line md:bg-white">
      <table className="w-full border-collapse">
        <thead className="bg-primary text-left text-base text-accent">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-4 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export function Td({ head, children }: { head: string; children: React.ReactNode }) {
  return <td data-head={head} className="px-4 py-4 align-top text-base leading-[1.45] lg:text-[17px]"><div className="min-w-0 max-md:[overflow-wrap:anywhere] md:break-words">{children}</div></td>;
}

// A label with its value, for detail pages. Use inside <dl>.
export function Detail({ term, wide, children }: { term: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <dt className="text-base text-muted">{term}</dt>
      <dd className="text-[17px] font-bold leading-snug [overflow-wrap:anywhere] md:text-lg">{children || "Not given"}</dd>
    </div>
  );
}

// Call, WhatsApp and email buttons for one person.
export function ContactButtons({ phone, email }: { phone?: string | null; email?: string | null }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {phone && <a href={`tel:${phone}`} className={btnGhost}>Call</a>}
      {phone && <a href={`https://wa.me/91${phone}`} target="_blank" rel="noopener noreferrer" className={btnGhost}>WhatsApp</a>}
      {email && <a href={`mailto:${email}`} className={btnGhost}>Email</a>}
    </div>
  );
}

export function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`pop flex min-h-[46px] shrink-0 items-center whitespace-nowrap rounded-xl px-4 text-base font-bold ${active ? "bg-primary text-white" : "bg-lavender text-night hover:bg-lilac"}`}
    >
      {children}
    </Link>
  );
}
// One row of tabs that swipes sideways on phones.
export function Tabs({ children }: { children: React.ReactNode }) {
  return <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">{children}</div>;
}
