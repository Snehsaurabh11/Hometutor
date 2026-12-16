import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy | HomeTutorsWorld",
  description: "What personal information HomeTutorsWorld collects from parents and tutors, why, and who can see it.",
  alternates: { canonical: "/privacy" },
};

// Describes what the app actually does. Update it whenever the data collected or the services used change.
const sections = [
  {
    title: "What we collect",
    items: [
      "Parents and students: name, phone number, email, area, the class and subjects needed, preferred timings, demo class feedback, and messages you send to support.",
      "Tutors: name, phone number, email, gender, qualifications, experience, subjects, areas, available times, expected fee, a reference contact, messages with our team, bank or UPI details for payouts, and the documents you upload (ID proof and a marksheet or certificate; some tutors also uploaded address proof and a photograph earlier).",
      "Accounts: your password is stored only in a scrambled (hashed) form that we can't read. We count failed logins to protect accounts.",
      "Fees: amounts, dates and payment status. We don't collect card details on this website.",
    ],
  },
  {
    title: "How we use it",
    items: [
      "To match students with tutors and arrange demo classes.",
      "To verify tutors, manage tuitions, collect fees and pay tutors.",
      "To call you, or send you email and WhatsApp updates about your request or tuition.",
      "To answer support messages and keep accounts safe.",
    ],
  },
  {
    title: "Who can see it",
    items: [
      "Our admin team can see the information needed to run the service.",
      "A tutor offered your request sees your name, area and what you need. They see your phone number only after accepting.",
      "Parents see the assigned tutor's name, qualification, experience and whether the tutor is verified. Tutor documents and payout details are visible only to that tutor and our admin team.",
      "We use service providers to run the website and send messages: Supabase (database, login and file storage), Cloudflare (hosting, and checking sign-in forms for bots), Resend (email), Meta (WhatsApp) and Google (if you choose Google sign-in). They may process data outside India.",
      "We don't sell your personal information.",
    ],
  },
  {
    title: "Cookies",
    items: ["We use only the cookies needed to keep you logged in. We don't use advertising or tracking cookies."],
  },
  {
    title: "Your choices",
    items: [
      "You can ask us for a copy of your information, or ask us to correct or delete it. We may need to keep some records, such as payments, where the law requires it.",
      "You can ask us to stop WhatsApp or email updates at any time.",
      "Please give us a child's details only if you are their parent or guardian.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <SiteFrame>
      <div className="bg-accent text-night"><h1 className="mx-auto max-w-[824px] px-5 pb-7 pt-4 text-[34px] sm:px-6 font-extrabold leading-none md:pb-14 md:pt-12 md:text-[60px]">Privacy Policy</h1></div>
      <div className="mx-auto flex max-w-[824px] flex-col gap-5 px-5 py-8 text-base leading-relaxed sm:px-6 md:gap-6 md:py-12 md:text-lg">
      <p className="text-muted">Last updated: 15 December 2026. This explains what personal information HomeTutorsWorld collects and what we do with it.</p>
      {sections.map((s) => (
        <section key={s.title} className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">{s.title}</h2>
          <ul className="list-disc space-y-2 pl-6">{s.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      ))}
      <p>
        Questions or requests: <a href={`mailto:${site.email}`} className="break-all font-semibold text-primary">{site.email}</a> or{" "}
        <a href={`tel:${site.phone}`} className="font-semibold text-primary">{site.phoneDisplay}</a>.
      </p>
      </div>
    </SiteFrame>
  );
}
