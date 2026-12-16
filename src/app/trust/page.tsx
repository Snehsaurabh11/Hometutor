import type { Metadata } from "next";
import Link from "next/link";
import { DetailPage, Intro, wrap, type Faq } from "@/components/DetailPage";
import { ParentFigure, TeacherFigure } from "@/components/illustrations";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Verified and Safe Home Tutors | Trust on HomeTutorsWorld",
  description:
    "How HomeTutorsWorld checks home tutors: ID proof, qualifications and a reference. Clear fees, a free demo class and a free replacement in the first week.",
  alternates: { canonical: "/trust" },
};

const checks = [
  { title: "Full profile", text: "The tutor gives their qualification, experience, subjects, classes and the areas they can travel to." },
  { title: "Identity", text: "They submit ID proof, and our team checks it." },
  { title: "Qualifications", text: "We ask for a marksheet or certificate, so tutors teach what they have studied." },
  { title: "Reference", text: "Each tutor gives a reference contact, a friend or family member we can call." },
  { title: "Declaration", text: "Tutors accept our terms. A fake profile or false information leads to cancellation of their registration." },
];

const promises = [
  { title: "Transparency", text: "From choosing the tutor to paying the fee, every step is clear. There is no registration fee for parents and no hidden charge. You know the monthly fee before classes start." },
  { title: "Communication", text: "Your account shows the tutor's name, qualification, experience and whether they are verified. You can talk to the tutor at the demo class, and reach our team by phone or WhatsApp." },
  { title: "Your privacy", text: "A tutor sees your phone number only after accepting your request. Tutors' documents and bank details stay private to them and our admin team." },
  { title: "Your feedback counts", text: "After the demo you rate the class and tell us whether to continue. Only our team reads it, so you can be honest. It helps us choose better tutors." },
];

const standards = [
  "Arrange the demo class within 24 hours of getting the tuition details",
  "Show ID proof to each new family",
  "Help parents verify their address and qualifications when asked",
  "Be regular, punctual and respectful",
  "Give 5 days' notice before leaving a tuition",
];

const parents = [
  "Give correct details about the class, subject and address",
  "Ask to see the tutor's ID at the first visit",
  "Keep a parent or guardian at home during lessons",
  "Tell us early if something doesn't feel right",
];

const faqs: Faq[] = [
  { q: "Are your home tutors verified?", a: "We check ID proof and qualifications before marking a tutor as verified. Your account shows whether the tutor matched with your child is verified." },
  { q: "Can I ask the tutor to show ID?", a: "Yes, and we encourage it. Our terms ask tutors to show ID proof to each new family and to help if you want to check their address or qualifications." },
  { q: "What happens if I have a complaint?", a: "Call or WhatsApp us, or send a message from the Help page in your account. Registration can be cancelled for misconduct, long absence or not following our rules." },
  { q: "What if the tutor isn't right for my child?", a: "Tell us within the first week and we arrange another tutor for free." },
  { q: "Are there any hidden charges?", a: "No. Registration and the demo class are free for parents, and we confirm the monthly fee before classes begin." },
];

export default function TrustPage() {
  return (
    <DetailPage
      path="/trust"
      title="You're opening your door to a tutor."
      highlight="We take that seriously"
      lead="Education is the foundation of a good life, and trust comes first. Here is how we check tutors, keep things clear and act when something goes wrong."
      art={<TeacherFigure />}
      faqs={faqs}
    >
      <section className={`${wrap} grid gap-10 lg:grid-cols-[380px_1fr] lg:gap-16`}>
        <div className="flex flex-col gap-6 self-start lg:sticky lg:top-28">
          <Intro title="How we check every tutor" text="A tutor is marked as verified only after our team has reviewed their details." />
          <span className="flex items-center gap-3 self-start rounded-2xl bg-[#ECFDF3] px-5 py-4 font-bold text-success">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6zM8.5 12l2.5 2.5 4.5-5" /></svg>
            Verified tutor
          </span>
        </div>
        <ol className="flex flex-col">
          {checks.map((c, i) => (
            <li key={c.title} className="group relative flex gap-5 pb-8 last:pb-0">
              <span aria-hidden="true" className="absolute bottom-0 left-[23px] top-12 w-0.5 bg-line-strong group-last:hidden" />
              <span aria-hidden="true" className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-extrabold text-white">{i + 1}</span>
              <div className="min-w-0 pt-1.5">
                <h3 className="text-xl font-bold md:text-2xl">{c.title}</h3>
                <p className="mt-1 leading-relaxed text-muted md:text-[17px]">{c.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-primary text-white">
        <div className={`${wrap} flex flex-col gap-5 md:gap-10`}>
          <h2 className="max-w-[640px] text-[32px] font-extrabold leading-[1.04] tracking-[-0.03em] md:leading-none md:text-[clamp(44px,5vw,64px)]">What we promise your family</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {promises.map((p, i) => (
              <Reveal key={p.title} delay={(i % 2) * 0.08} className="lift rounded-[22px] bg-primary-hover p-5 md:p-8">
                <h3 className="text-2xl font-bold text-accent">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-on-night">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} flex flex-wrap items-center gap-5 md:gap-10`}>
        <div className="mx-auto w-full max-w-[220px] flex-[0_1_220px] md:max-w-[320px] md:flex-[0_1_320px]"><ParentFigure /></div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <Intro title="When a tutor falls short" text="We keep a record of how each tutor's assignments go. After two failed assignments in a row, a tutor can lose their registration, and blocked tutors are not given new students." />
          <p className="rounded-2xl bg-lavender p-5 text-[17px] font-semibold leading-relaxed text-primary">Not happy in the first week? We find your child another tutor at no cost.</p>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className={`${wrap} flex flex-col gap-5 md:gap-10`}>
          <Intro title="Trust works both ways" text="Students, parents and tutors all do better when everyone follows a few simple rules." />
          <div className="grid gap-10 md:grid-cols-2">
            {[{ title: "What we ask of tutors", items: standards }, { title: "What we ask of parents", items: parents }].map((g) => (
              <div key={g.title}>
                <h3 className="border-b-[3px] border-accent pb-3 text-xl font-bold">{g.title}</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {g.items.map((t) => <li key={t} className="flex gap-3 leading-relaxed"><span aria-hidden="true" className="font-bold text-success">✓</span>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-muted">Read the full <Link href="/terms/tutors" className="font-semibold text-primary underline underline-offset-4">tutor terms</Link> and our <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4">privacy policy</Link>.</p>
        </div>
      </section>
    </DetailPage>
  );
}
