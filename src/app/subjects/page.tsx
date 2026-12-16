import type { Metadata } from "next";
import { Chips, DetailPage, Intro, wrap, type Faq } from "@/components/DetailPage";
import { BookStack, GradCap, StudentFigure } from "@/components/illustrations";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Home Tutors for All Subjects: CBSE, ICSE, JEE, NEET, CUET",
  description:
    "Find a home tutor for Maths, Science, English, Commerce, coding and more. Class-wise home tuition for CBSE, ICSE and State boards, plus IIT-JEE, NEET, CUET and Olympiad coaching at home.",
  alternates: { canonical: "/subjects" },
};

const stages = [
  { id: "primary", range: "KG–5", title: "Early and primary classes", text: "Reading, writing and number sense, taught gently. One patient tutor can usually cover every subject and help with homework.", items: ["All subjects", "Phonics and reading", "Handwriting", "Maths basics", "EVS", "Hindi and English"] },
  { id: "middle", range: "6–8", title: "Middle school", text: "The gaps that hurt in Class 9 often start here. Tutors strengthen the basics and build a regular study habit.", items: ["Maths", "Science", "Social Science", "English", "Hindi", "Sanskrit", "Computer Science"] },
  { id: "secondary", range: "9–10", title: "Board foundation", text: "Chapter-wise teaching, sample papers and answer-writing practice for the Class 10 board exam.", items: ["Maths (Standard and Basic)", "Physics", "Chemistry", "Biology", "Social Science", "English", "Hindi"] },
  { id: "senior", range: "11–12", title: "Senior secondary", text: "Subject specialists for Science, Commerce and Humanities, with board and entrance preparation planned together.", items: ["Physics", "Chemistry", "Maths", "Biology", "Accountancy", "Economics", "Business Studies", "Computer Science", "History", "Political Science", "Geography"] },
];

const boards = [
  { title: "CBSE", text: "NCERT-based teaching with plenty of practice on competency-based questions, now a large part of the board paper. Class 10 students can also use the optional second board exam to improve their score." },
  { title: "ICSE and ISC", text: "Detailed syllabus coverage, separate Physics, Chemistry and Biology papers, and strong attention to English language and literature." },
  { title: "State boards", text: "Tutors follow your child's own textbook and exam pattern, in English or Hindi medium." },
];

const exams = [
  { title: "IIT-JEE (Main and Advanced)", text: "Physics, Chemistry and Maths with concept-first teaching, numericals and timed practice." },
  { title: "NEET UG", text: "Biology, Physics and Chemistry, with close NCERT reading and daily question practice." },
  { title: "CUET UG", text: "Domain subjects, language and general test preparation alongside Class 12." },
  { title: "Olympiads", text: "Maths, Science and English Olympiad training for students who want a challenge." },
  { title: "SSC, CAT and UPSC", text: "Quantitative aptitude, reasoning, English and general studies support." },
];

const more = [
  { title: "Languages", items: ["English speaking", "French", "Japanese", "Korean", "Sanskrit"] },
  { title: "Coding and technical", items: ["Python basics", "Computer Science", "Technical courses"] },
  { title: "Hobby classes", items: ["Singing", "Guitar", "Piano", "Flute", "Dance", "Acting", "Painting"] },
  { title: "Mind skills", items: ["Vedic maths", "Abacus", "Reasoning", "Creative writing"] },
];

const faqs: Faq[] = [
  { q: "Can one home tutor teach all subjects?", a: "Up to about Class 8, one tutor can often teach every subject. From Class 9, separate tutors for Maths, Science and other subjects usually work better." },
  { q: "Can a tutor prepare my child for boards and JEE or NEET together?", a: "Tell us both goals in your request and we look for a subject tutor who can prepare your child for the board exam and the entrance exam together." },
  { q: "Can my child take a short crash course?", a: "Yes. Short-term classes of up to a month work well for revision before unit tests, half-yearly or board exams." },
  { q: "My subject isn't listed. What should I do?", a: "Ask us. Write the subject in the request form or send it on WhatsApp, and we will tell you if we have a suitable tutor." },
  { q: "Are these subjects also available online?", a: "Most are. Online tuition is a good choice if you live outside Delhi NCR or need a specialist who isn't nearby." },
];

export default function SubjectsPage() {
  return (
    <DetailPage
      path="/subjects"
      title="A home tutor for every subject,"
      highlight="every class"
      lead="From a first reading book to JEE and NEET, we match your child with a tutor who teaches that subject, class and board."
      art={
        <div aria-hidden="true" className="mx-auto flex max-w-[380px] items-end justify-center gap-2">
          <div className="htw-float w-1/2"><BookStack /></div>
          <div className="htw-float w-1/2 pb-16 [animation-delay:-2s]"><GradCap /></div>
        </div>
      }
      faqs={faqs}
    >
      <section className={`${wrap} flex flex-col gap-5 md:gap-8`}>
        <Intro title="Class-wise home tuition" text="What a child needs changes every few years. Jump to your child's class." />
        <nav aria-label="Classes" className="grid grid-cols-4 gap-2 sm:gap-3">
          {stages.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-2xl border border-line-strong bg-white py-3 text-center font-display font-bold text-primary transition hover:border-primary hover:bg-lavender sm:text-lg">{s.range}</a>
          ))}
        </nav>
        <div className="flex flex-col gap-5">
          {stages.map((s) => (
            <section key={s.id} id={s.id}>
              <Reveal className="lift grid gap-5 rounded-[22px] border border-line bg-white p-4 md:grid-cols-[170px_1fr] md:gap-8 md:p-8">
                <div className="flex items-baseline gap-2 self-start rounded-2xl bg-lavender px-5 py-3 text-primary md:flex-col md:gap-0 md:py-6">
                  <span className="text-sm font-semibold">Class</span>
                  <span className="font-display text-3xl font-extrabold md:text-4xl">{s.range}</span>
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                  <h3 className="text-2xl font-bold">{s.title}</h3>
                  <p className="leading-relaxed text-muted">{s.text}</p>
                  <Chips items={s.items} />
                </div>
              </Reveal>
            </section>
          ))}
        </div>
      </section>

      <section className="bg-lavender">
        <div className={`${wrap} flex flex-col gap-5 md:gap-10`}>
          <Intro title="Tuition that follows your child's board" text="Each board teaches and marks the same chapter differently, so we look for a tutor who knows yours." />
          <div className="grid gap-5 md:grid-cols-3">
            {boards.map((b) => (
              <div key={b.title} className="lift rounded-[22px] bg-white p-6">
                <h3 className="text-2xl font-bold text-primary">{b.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary text-white">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div className="flex flex-col gap-4 self-start">
            <h2 className="text-[32px] font-extrabold leading-[1.04] tracking-[-0.03em] md:leading-none md:text-[clamp(44px,5vw,64px)]">Competitive exam coaching at home</h2>
            <p className="text-[17px] leading-relaxed text-on-night">A large batch moves on even when your child hasn&apos;t understood. A home tutor can slow down where it matters and practise weak topics again.</p>
          </div>
          <dl className="flex flex-col">
            {exams.map((e) => (
              <div key={e.title} className="border-b border-night-chip py-5 first:pt-0 last:border-0">
                <dt className="font-display text-xl font-bold text-accent">{e.title}</dt>
                <dd className="mt-1 leading-relaxed text-on-night">{e.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${wrap} flex flex-wrap items-center gap-5 md:gap-10`}>
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-8">
          <Intro title="Languages, coding and hobbies" text="These classes work well at weekends and in the school holidays." />
          <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {more.map((m) => (
              <div key={m.title} className="flex flex-col gap-3 border-t-[3px] border-accent pt-4">
                <h3 className="text-xl font-bold">{m.title}</h3>
                <Chips items={m.items} />
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto w-full max-w-[220px] flex-[0_1_220px] md:max-w-[320px] md:flex-[0_1_320px]"><StudentFigure /></div>
      </section>
    </DetailPage>
  );
}
