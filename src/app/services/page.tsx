import type { Metadata } from "next";
import Link from "next/link";
import { Chips, DetailPage, Intro, wrap, type Faq } from "@/components/DetailPage";
import { HomeScene, MatchScene, OnlineScene, StudentFigure, TeacherFigure } from "@/components/illustrations";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Home Tuition Services in Delhi NCR | One-to-One Home Tutors",
  description:
    "Home tuition in Delhi, Noida, Gurugram, Ghaziabad, Faridabad and Greater Noida, or online from anywhere. Verified one-to-one home tutors for school, JEE, NEET and skills. Free demo class.",
  alternates: { canonical: "/services" },
};

const modes = [
  {
    Scene: HomeScene,
    title: "Offline home tuition",
    text: "A tutor comes to your home and teaches your child one to one. Available in Delhi, Noida, Greater Noida, Gurugram, Ghaziabad and Faridabad.",
    points: ["Regular classes, or a crash course of up to a month before exams", "Lessons at your own study table, with a parent nearby", "No travel time for your child"],
  },
  {
    Scene: OnlineScene,
    title: "Online home tuition",
    text: "Not in Delhi NCR? Your child can learn live with our tutors from anywhere, on a phone, tablet or laptop.",
    points: ["One-to-one or small group live classes", "The same tutor checks as home tuition", "Useful for evening classes and for families who are moving"],
  },
];

const academic = ["Maths home tuition", "Science home tuition", "English home tuition", "Physics home tuition", "Chemistry home tuition", "JEE and NEET home tuition", "Reasoning home tuition", "SSC CGL home tuition", "Competitive exam tuition", "Technical course tuition"];

const skills = [
  { title: "Music", items: ["Singing", "Piano", "Guitar", "Flute"] },
  { title: "Stage and art", items: ["Acting", "Dance", "Painting", "Writing"] },
  { title: "Languages", items: ["English speaking", "French", "Japanese", "Korean"] },
  { title: "Mental maths", items: ["Vedic mathematics", "Abacus"] },
];

const reasons = [
  { title: "Qualified and experienced tutors", text: "We look for patient teachers who explain clearly and keep lessons interesting. Every child is different, so the tutor plans around your child's strong and weak areas." },
  { title: "Fair pricing, agreed before you start", text: "We look at what a tutor asks for and compare it with the class and subject, so you don't overpay. You know the monthly fee before classes begin." },
  { title: "A schedule that suits your family", text: "Choose the days and time that fit around school, sports and rest. The tutor spreads the syllabus evenly, so your child isn't rushed before exams." },
  { title: "You know how your child is doing", text: "Tutors share regular feedback on what is going well and what needs work. That makes it easier to plan for exams and the years ahead." },
  { title: "Doubts cleared as they come up", text: "In a one-to-one class, your child can stop and ask. The tutor listens, explains it another way and uses everyday examples that are easy to remember." },
];

const faqs: Faq[] = [
  { q: "How do I get a home tutor from HomeTutorsWorld?", a: "Fill in the short request form, or call or WhatsApp us, with the class, subject and area. Our team picks a suitable tutor and arranges a free demo class. You decide after the demo." },
  { q: "Will I get a tutor in my locality?", a: "We match tutors by area across Delhi, Noida, Greater Noida, Gurugram, Ghaziabad and Faridabad. If no home tutor is available near you, we can offer online classes." },
  { q: "How much does it cost to register?", a: "Nothing. Parents and students join for free, and the demo class is free too." },
  { q: "Will the tutor fit around our schedule?", a: "Tell us your preferred days and time in the request, and we look for a tutor who is free then." },
  { q: "What if we don't like the tutor?", a: "Tell us within the first week and we arrange a replacement tutor for free." },
];

export default function ServicesPage() {
  return (
    <DetailPage
      path="/services"
      title="Best tutors at your doorstep:"
      highlight="our home tuition service"
      lead="Make every subject simpler with one-to-one teaching at home. We find an experienced tutor for your child's class, subject and area, so lessons build confidence as well as marks."
      art={<MatchScene />}
      faqs={faqs}
    >
      <section className={`${wrap} flex flex-col gap-5 md:gap-10`}>
        <Intro title="Home tuition, offline and online" text="Choose the way of learning that suits your child." />
        <div className="grid gap-6 md:grid-cols-2">
          {modes.map(({ Scene, title, text, points }) => (
            <Reveal key={title} className="lift flex min-w-0 flex-col gap-4 rounded-[22px] border border-line bg-white p-4 md:p-8">
              <Scene />
              <h3 className="text-2xl font-bold">{title}</h3>
              <p className="leading-relaxed text-muted">{text}</p>
              <ul className="flex flex-col gap-2.5 border-t border-line pt-4">
                {points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden="true" className="font-bold text-success">✓</span>{p}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-lavender">
        <div className={`${wrap} flex flex-wrap items-center gap-5 md:gap-10`}>
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-6">
            <Intro title="Subject experts at your home" text="From KG to graduation, we look for tutors who know their subject well, including for JEE, NEET, UPSC, CAT, SSC and Olympiads." />
            <Chips items={academic} />
            <Link href="/subjects" className="self-start font-bold text-primary underline underline-offset-4">See all subjects and courses</Link>
          </div>
          <div className="mx-auto w-full max-w-[220px] flex-[0_1_220px] md:max-w-[320px] md:flex-[0_1_320px]"><TeacherFigure /></div>
        </div>
      </section>

      <section className={`${wrap} flex flex-col gap-5 md:gap-10`}>
        <Intro title="Skill development classes at home" text="Hobbies build confidence, and some become careers. Your child can learn a language, an instrument or an art alongside schoolwork." />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {skills.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06} className="lift rounded-[22px] bg-primary p-5 text-white sm:p-6">
              <h3 className="text-lg font-bold text-accent sm:text-xl">{s.title}</h3>
              <ul className="mt-4 flex flex-col gap-2 text-on-night">{s.items.map((t) => <li key={t}>{t}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[360px_1fr] lg:gap-16`}>
          <div className="flex flex-col gap-6 self-start lg:sticky lg:top-28">
            <Intro title="Why choose our home tuition?" />
            <div className="hidden max-w-[300px] lg:block"><StudentFigure /></div>
          </div>
          <div className="flex flex-col">
            {reasons.map((r) => (
              <Reveal key={r.title} className="flex flex-col gap-2 border-b border-line py-6 first:pt-0 last:border-0 last:pb-0">
                <h3 className="text-xl font-bold md:text-2xl">{r.title}</h3>
                <p className="leading-relaxed text-muted md:text-[17px]">{r.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </DetailPage>
  );
}
