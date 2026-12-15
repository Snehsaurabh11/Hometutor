import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import { RequestForm } from "@/components/RequestForm";
import {
  FlowArrow,
  HomeScene,
  OnlineScene,
  ParentFigure,
  StudentFigure,
  TeacherFigure,
} from "@/components/illustrations";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells Google the business name, phone and cities served.
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: site.name,
  slogan: site.tagline,
  url: "https://hometutorsworld.in",
  telephone: `+91${site.phone}`,
  email: site.email,
  address: { "@type": "PostalAddress", addressLocality: site.office, addressCountry: "IN" },
  areaServed: site.cities,
  sameAs: [site.googleReviews],
}).replace(/</g, "\\u003c");

const subjects = ["All school classes", "CBSE", "ICSE", "State boards", "Maths", "Science", "English", "Languages", "IIT-JEE", "NEET", "Competitive exams", "Hobby classes"];

const steps = [
  { who: "Parent", Figure: ParentFigure, title: "Tell us what your child needs", text: "Subject, class, area and timings, by form, call or WhatsApp." },
  { who: "Teacher", Figure: TeacherFigure, title: "We match a verified tutor", text: "Our team picks a tutor whose ID, address and qualifications we have checked. The free demo class happens within 24 hours." },
  { who: "Student", Figure: StudentFigure, title: "Your child starts learning", text: "Classes begin at home or online. Not the right fit? Free replacement within a week." },
];

const why = [
  { title: "Verified tutors", text: "ID, address and qualifications checked before any tutor is sent to you." },
  { title: "Free demo class", text: "Meet the tutor and see a class before you commit." },
  { title: "Free replacement", text: "Not happy in the first week? We find you another tutor at no cost." },
  { title: "One point of contact", text: "We manage scheduling and fees, so you deal with one team." },
];

const faqs = [
  { q: "Is the demo class really free?", a: "Yes. There is no charge for the demo class and no registration fee for parents." },
  { q: "How soon can a tutor start?", a: "Once we match a tutor, the demo class is arranged within 24 hours." },
  { q: "What if the tutor is not a good fit?", a: "Tell us within the first week and we will arrange a replacement tutor for free." },
  { q: "How do I pay the fees?", a: "You pay HomeTutorsWorld directly. The first month is due after 3 classes, then on the 1st or 2nd of each month." },
];

const eyebrow = "text-sm font-semibold uppercase tracking-[0.1em] text-primary";
const h2 = "text-[32px] font-extrabold leading-[1.1] md:text-[44px]";
const section = "mx-auto max-w-[1200px] px-6 py-16 md:py-24";

function Header() {
  return (
    <header className="relative z-50 border-b md:sticky md:top-0 border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-3">
        <a href="#" className="flex items-center gap-3" aria-label="HomeTutorsWorld home">
          {/* shortcut: monogram stand-in until the official logo file is supplied (public/logo.svg). */}
          <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-lavender font-display text-xl font-extrabold text-primary">H</span>
          <span className="flex flex-col">
            <span className="font-display text-lg font-extrabold tracking-[0.01em] text-primary md:text-xl">HOMETUTORSWORLD</span>
            <span className="text-[11px] uppercase tracking-[0.28em] text-muted">{site.tagline}</span>
          </span>
        </a>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-medium">
          <a href="#services" className="hidden hover:text-primary md:inline">Services</a>
          <a href="#how" className="hidden hover:text-primary md:inline">How it works</a>
          <a href="#tutors" className="hidden hover:text-primary md:inline">For tutors</a>
          <a href="#faq" className="hidden hover:text-primary md:inline">FAQ</a>
          <a href="/login" className="hover:text-primary">Log in</a>
          <a href="#request" className="rounded-full bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary-hover">Find a Tutor</a>
        </nav>
      </div>
    </header>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Header />
      <main>
        <Hero />

        <section id="services" className={`${section} flex flex-col gap-10`}>
          <Reveal className="flex max-w-[640px] flex-col gap-3">
            <span className={eyebrow}>Our services</span>
            <h2 className={h2}>Learning at home, or live online</h2>
          </Reveal>
          <div className="flex flex-wrap gap-6">
            {[
              { Scene: HomeScene, title: "Home tuition", text: "A verified tutor teaches at your home, one to one. Long-term classes or short crash courses before exams." },
              { Scene: OnlineScene, title: "Online and live tuition", text: "Live classes one to one or in small groups, with the same tutor checks as home tuition." },
            ].map(({ Scene, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08} className="flex min-w-0 flex-[1_1_340px] flex-col gap-3.5 rounded-3xl border border-line bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg md:p-9">
                <Scene />
                <h3 className="text-[26px] font-bold">{title}</h3>
                <p className="text-[17px] leading-relaxed text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="how" className="bg-lavender">
          <div className={`${section} flex flex-col gap-10`}>
            <Reveal className="flex flex-col gap-3">
              <span className={eyebrow}>How it works</span>
              <h2 className={h2}>Three steps to the right tutor</h2>
            </Reveal>
            <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-stretch">
              {steps.map(({ who, Figure, title, text }, i) => (
                <div key={who} className="contents">
                  {i > 0 && <div className="flex items-center"><FlowArrow /></div>}
                  <Reveal delay={i * 0.15} className="flex w-full min-w-0 flex-1 flex-col gap-3 rounded-3xl bg-white p-6">
                    <Figure />
                    <span className="text-[13px] font-bold uppercase tracking-[0.1em] text-primary">Step {i + 1} · {who}</span>
                    <h3 className="text-[22px] font-bold">{title}</h3>
                    <p className="leading-relaxed text-muted">{text}</p>
                  </Reveal>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={`${section} flex flex-wrap gap-14`}>
          <Reveal className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
            <span className={eyebrow}>Subjects and courses</span>
            <h2 className={h2}>Every subject, every class</h2>
            <ul className="flex flex-wrap gap-2.5">
              {subjects.map((s) => (
                <li key={s} className="rounded-full border border-line-strong bg-white px-4 py-2.5 text-[15px] font-medium">{s}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="flex min-w-0 flex-[1_1_400px] flex-col gap-5 rounded-[28px] bg-night p-8 text-white md:p-10">
            <h3 className="text-[28px] font-bold">Areas we serve</h3>
            <p className="leading-relaxed text-on-night">Home tutors across Delhi NCR, with more cities coming.</p>
            <ul className="flex flex-wrap gap-2.5">
              {site.cities.map((c) => (
                <li key={c} className="rounded-xl bg-night-2 px-4 py-2.5 text-[15px] font-medium">{c}</li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section className="border-y border-line bg-white">
          <div className={`${section} flex flex-col gap-10`}>
            <Reveal><h2 className={`${h2} max-w-[640px]`}>Why parents choose HomeTutorsWorld</h2></Reveal>
            <div className="flex flex-wrap gap-8">
              {why.map((w, i) => (
                <Reveal key={w.title} delay={i * 0.08} className="flex min-w-0 flex-[1_1_230px] flex-col gap-2.5 border-t-[3px] border-accent pt-5">
                  <h3 className="text-xl font-bold">{w.title}</h3>
                  <p className="leading-relaxed text-muted">{w.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className={`${section} flex flex-col gap-6`}>
          <Reveal className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-3">
              <span className={eyebrow}>Reviews on Google</span>
              <h2 className={h2}>What parents say</h2>
            </div>
            <a href={site.googleReviews} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-4 hover:underline">
              See all reviews on Google
            </a>
          </Reveal>
          {/* shortcut: review cards wait for real Google reviews (name, stars, text, copied word for word). */}
        </section>

        <section id="tutors" className="mx-auto max-w-[1200px] px-6 pb-16 md:pb-24">
          <Reveal className="flex flex-wrap items-center gap-10 rounded-[32px] bg-primary p-8 text-white md:p-14">
            <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-4">
              <h2 className="text-[32px] font-extrabold leading-[1.1] md:text-[40px]">Teach. We handle the rest.</h2>
              <p className="text-[17px] leading-relaxed text-[#EFE6FA]">
                Get home and online tuitions matched to your subjects and area. We take care of finding students and
                billing, and pay you within a week of each month ending.
              </p>
              <a href="/signup?role=teacher" className="self-start rounded-full bg-white px-6 py-4 font-bold text-night transition hover:scale-[1.03]">Register as a tutor</a>
            </div>
            <ul className="flex min-w-0 flex-[1_1_300px] flex-col gap-3">
              {["Tuitions matched to your subjects and location", "Fees collected from parents for you", "Paid by bank transfer, Google Pay, Paytm or PhonePe"].map((t) => (
                <li key={t} className="rounded-2xl bg-white/10 px-[18px] py-3.5">{t}</li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section id="faq" className="bg-lavender">
          <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-6 py-16 md:py-24">
            <Reveal><h2 className={`${h2} text-center`}>Questions parents ask</h2></Reveal>
            <div className="flex flex-col gap-3">
              {faqs.map((f) => (
                <details key={f.q} className="group rounded-2xl bg-white px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                    {f.q}
                    <span aria-hidden="true" className="text-2xl text-primary transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="request" className={`${section} flex flex-wrap gap-14`}>
          <Reveal className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
            <h2 className={h2}>Request a tutor</h2>
            <p className="text-[17px] leading-relaxed text-muted">Tell us what your child needs. We&apos;ll call you back and set up a free demo class.</p>
            <p><strong>Phone:</strong> <a href={`tel:${site.phone}`} className="text-primary">{site.phoneDisplay}</a></p>
            <p><strong>WhatsApp:</strong> <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="text-primary">Chat with us</a></p>
            <p className="break-all"><strong>Email:</strong> <a href={`mailto:${site.email}`} className="text-primary">{site.email}</a></p>
            <p><strong>Office:</strong> {site.office}</p>
          </Reveal>
          <RequestForm />
        </section>
      </main>

      <footer className="bg-night text-on-night">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-6 px-6 py-12 text-[15px]">
          <div className="flex flex-col gap-1.5">
            <span className="font-display text-lg font-extrabold text-white">HOMETUTORSWORLD</span>
            <span>{site.tagline} · Delhi NCR</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-6">
            <a href="/terms/tutors" className="hover:text-white">Tutor terms and conditions</a>
            <a href="/privacy" className="hover:text-white">Privacy policy</a>
            <a href="#request" className="hover:text-white">Contact</a>
          </nav>
          <span className="basis-full text-[13px] text-[#A893C6]">hometutorsworld.in</span>
        </div>
      </footer>

      <a
        href={site.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with HomeTutorsWorld on WhatsApp"
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-105"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" />
          <path d="M9 9.5c.3 1.6 1.9 3.6 4 4.4l1.2-1.1 1.8.9c-.2 1-1.1 1.7-2.1 1.6C10.6 15 8.5 12.6 8.3 10c0-1 .6-1.8 1.5-2l.9 1.8z" />
        </svg>
      </a>
    </>
  );
}
