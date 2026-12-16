import type { Metadata } from "next";
import { CityPicker } from "@/components/CityPicker";
import { ClassDoors } from "@/components/ClassDoors";
import { DetailBanner } from "@/components/DetailBanner";
import { Faqs, h2, wrap } from "@/components/DetailPage";
import { Hero } from "@/components/Hero";
import { RequestForm } from "@/components/RequestForm";
import { Reveal } from "@/components/Reveal";
import { SiteFrame } from "@/components/SiteFrame";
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

const steps = [
  { title: "Tell us about your child", text: "Class, subject, area and the timings that suit you.", short: "Class, subject, area and timings.", style: "bg-lavender lg:min-h-[240px]" },
  { title: "We find the tutor", text: "Someone we have checked, who teaches that class and can reach you.", short: "Checked, and able to reach you.", style: "max-lg:ml-3.5 bg-accent lg:min-h-[305px]" },
  { title: "Try a class, free", text: "The demo is arranged within 24 hours of the match. You decide after it.", short: "Within 24 hours of the match.", style: "max-lg:ml-7 bg-cream lg:min-h-[370px]" },
];

const why = [
  { title: "Who are you?", text: "ID proof, seen by our team." },
  { title: "Do you know your subject?", text: "A marksheet or certificate, checked by us." },
  { title: "Who can vouch for you?", text: "A reference contact we can call." },
  { title: "And if it doesn't work out?", text: "Tell us in the first week. We send another tutor free." },
];

const faqs = [
  { q: "Is the demo class really free?", a: "Yes. There is no charge for the demo class and no registration fee for parents." },
  { q: "How soon can a tutor start?", a: "Once we match a tutor, the demo class is arranged within 24 hours." },
  { q: "What if the tutor is not a good fit?", a: "Tell us within the first week and we will arrange a replacement tutor for free." },
  { q: "How do I pay the fees?", a: "You pay HomeTutorsWorld directly. The first month is due after 3 classes, then on the 1st or 2nd of each month." },
];

// On phones the picture sits beside the text, so both rooms fit on one screen.
const room = "lift flex min-w-0 items-center gap-4 rounded-[20px] px-[18px] py-6 md:flex-col md:items-stretch md:justify-between md:gap-6 md:rounded-[22px] md:p-[34px]";
const art = "h-auto w-[132px] shrink-0 md:w-full";
const short = "md:hidden";
const long = "max-md:hidden";

function TableArt() {
  return (
    <svg aria-hidden="true" viewBox="40 0 440 190" className={art}>
      <path d="M60 120h400v14H60zM96 134h14v56H96zM410 134h14v56h-14z" fill="#2B0F47" />
      <circle cx="190" cy="52" r="26" fill="#8A4B2A" /><path d="M164 52c-2-44 54-44 52 0-12-12-38-14-52 0z" fill="#1E1230" /><path d="M146 120c0-58 88-58 88 0z" fill="#3F9A70" />
      <circle cx="336" cy="70" r="21" fill="#A9683F" /><path d="M315 70c-2-36 44-36 42 0-10-10-30-11-42 0z" fill="#1E1230" /><path d="M302 120c0-44 68-44 68 0z" fill="#EE735F" />
      <path d="M238 118l30-8 30 8" fill="none" stroke="#FFFFFF" strokeWidth="8" /><path d="M60 20h44v60H60zM82 20v60M60 50h44" fill="#BFE3F5" stroke="#FFFFFF" strokeWidth="5" />
    </svg>
  );
}

function LaptopArt() {
  return (
    <svg aria-hidden="true" viewBox="14 0 292 190" className={art}>
      <rect x="50" y="10" width="220" height="140" rx="14" fill="#2B0F47" /><rect x="62" y="22" width="196" height="116" rx="6" fill="#FFFFFF" />
      <circle cx="130" cy="68" r="20" fill="#8A4B2A" /><path d="M110 68c-2-35 42-35 40 0-9-10-30-11-40 0z" fill="#1E1230" /><path d="M98 138c0-54 64-54 64 0z" fill="#5B2391" />
      <rect x="194" y="32" width="54" height="42" rx="6" fill="#A6E1C4" /><rect x="194" y="84" width="54" height="42" rx="6" fill="#BFE3F5" /><path d="M22 176l26-22h224l26 22z" fill="#2B0F47" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <SiteFrame>
        <Hero />

        <section id="services" className="bg-white">
          <div className={`${wrap} flex flex-col gap-7 md:gap-10`}>
            <Reveal><h2 className={h2}>Same tutor, two kinds of room</h2></Reveal>
            <div className="grid gap-4 md:grid-cols-[3fr_2fr] md:gap-6">
              <article className={`${room} bg-mint-2`}><TableArt /><div><h3 className="text-lg font-extrabold leading-tight md:text-4xl">Your room</h3><p className="mt-1 max-w-[480px] text-base leading-[1.55] max-md:text-muted md:mt-2 md:text-xl md:leading-normal">One-to-one home tuition across Delhi NCR.<span className={long}> Regular classes, or a month of revision before exams.</span></p></div></article>
              <article className={`${room} bg-lilac`}><LaptopArt /><div><h3 className="text-lg font-extrabold leading-tight md:text-4xl">Any room</h3><p className="mt-1 text-base leading-[1.55] max-md:text-muted md:mt-2 md:text-xl md:leading-normal"><span className={short}>Live online, alone or in a small group.</span><span className={long}>Live online classes, one to one or in a small group, from anywhere.</span></p></div></article>
            </div>
            <div className="flex justify-end"><DetailBanner href="/services" title="One tutor, full attention" /></div>
          </div>
        </section>

        <section id="how" className="overflow-hidden bg-primary text-white">
          <div className="mx-auto max-w-[1200px] px-6 py-16 sm:px-8 md:pb-16 md:pt-24 lg:pb-0">
            <h2 className={h2}>Three small steps</h2>
            <ol className="mt-7 grid gap-2.5 max-md:gap-3.5 md:mt-10 lg:grid-cols-3 lg:items-end lg:gap-[22px]">
              {steps.map((s, i) => (
                <li key={s.title} className={`flex items-center gap-4 rounded-2xl px-4 py-[15px] max-md:rounded-[18px] max-md:px-[18px] max-md:py-5 text-night transition duration-300 hover:scale-[1.03] hover:shadow-[0_0_40px_rgb(255_255_255/0.22)] lg:block lg:origin-bottom lg:rounded-[22px_22px_0_0] lg:p-7 ${s.style}`}>
                  <span className="w-[34px] shrink-0 font-display text-[46px] max-md:text-[28px] font-extrabold leading-none lg:text-[58px]">{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="text-[19px] max-md:text-lg font-extrabold leading-[1.15] lg:mb-1.5 lg:mt-2.5 lg:text-[28px]">{s.title}</h3>
                    <p className="mt-0.5 text-base leading-[1.42] max-md:mt-1 max-md:leading-[1.5] max-md:text-muted lg:text-xl lg:leading-normal"><span className={short}>{s.short}</span><span className={long}>{s.text}</span></p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="classes" className="bg-sky">
          <div className={`${wrap} flex flex-col gap-7 md:gap-12`}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="min-w-0 flex-[1_1_460px]">
                <h2 className={h2}>Knock on your child&apos;s class</h2>
                <p className="mt-2.5 max-w-[520px] text-base max-md:text-muted md:mt-4 md:text-xl"><span className={short}>Tap a door to look inside.</span><span className={long}>Point at a door, or tap it, to see what our tutors teach there, at home or online.</span></p>
              </div>
              <div className="max-md:hidden"><DetailBanner href="/subjects" title="From first ABCs to JEE and NEET" /></div>
            </div>
            <ClassDoors />
            <div className="md:hidden"><DetailBanner href="/subjects" title="All subjects and courses" /></div>
          </div>
        </section>

        <section id="areas" className="bg-lavender">
          <div className={`${wrap} flex flex-col gap-5 md:gap-10`}>
            <div>
              <h2 className={h2}><span className={short}>We ring bells all over Delhi NCR</span><span className={long}>Choose the correct city</span></h2>
              <p className="mt-2.5 text-base text-muted md:hidden">Tap your city on the map.</p>
            </div>
            <CityPicker />
          </div>
        </section>

        <section id="why" className="bg-white">
          <div className={`${wrap} flex flex-col gap-6 md:gap-11`}>
            <Reveal><h2 className={`${h2} max-w-[760px]`}>We ask tutors what you would ask</h2></Reveal>
            <div className="grid gap-x-14 md:grid-cols-2 md:gap-y-7">
              {why.map((w) => (
                <div key={w.title} className="flex gap-[13px] border-t-[1.5px] border-primary py-5 transition duration-300 hover:translate-x-1.5 hover:border-accent md:border-t-[5px] md:pb-0 md:pt-4">
                  <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0 md:hidden"><circle cx="14" cy="14" r="14" fill="#5B2391" /><path d="M8 14.5l4 4.5 8-9" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold leading-[1.2] md:leading-[1.15] md:text-[29px]">{w.title}</h3>
                    <p className="mt-1 text-base leading-[1.55] max-md:text-muted md:mt-2 md:text-xl md:leading-normal">{w.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 max-md:gap-y-4">
              <a href={site.googleReviews} target="_blank" rel="noopener noreferrer" className="py-2 text-base font-extrabold text-primary underline md:text-xl underline-offset-[5px] transition hover:text-night">Read what parents say on Google</a>
              <DetailBanner href="/trust" title="Trust on HomeTutorsWorld" />
            </div>
          </div>
        </section>

        <section id="questions" className="bg-mint">
          <div className={`${wrap} grid items-start gap-x-20 gap-y-10 md:gap-y-14 lg:grid-cols-2`}>
            <div className="flex flex-col gap-6 md:gap-7"><h2 className={h2}>Parents often ask</h2><Faqs items={faqs} /></div>
            <div id="request"><RequestForm /></div>
          </div>
        </section>
      </SiteFrame>
    </>
  );
}
