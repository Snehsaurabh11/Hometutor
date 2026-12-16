import type { Metadata } from "next";
import { Chips, DetailPage, Intro, wrap, type Faq } from "@/components/DetailPage";
import { OnlineScene } from "@/components/illustrations";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Home Tutors Near You in Delhi, Noida, Gurugram and NCR",
  description:
    "Looking for a home tutor near you? HomeTutorsWorld offers home tuition in Delhi, Noida, Greater Noida, Gurugram, Ghaziabad and Faridabad, and online classes everywhere else.",
  alternates: { canonical: "/locations" },
};

// x and y place each city on the map.
const cities = [
  { id: "delhi", name: "Delhi", x: 190, y: 165, text: "Home tuition across West, South, North and East Delhi, for CBSE, ICSE and entrance exams.", areas: ["Dwarka", "Janakpuri", "Uttam Nagar", "Rohini", "Pitampura", "Paschim Vihar", "Rajouri Garden", "Saket", "Malviya Nagar", "Vasant Kunj", "Lajpat Nagar", "Laxmi Nagar", "Mayur Vihar", "Preet Vihar"] },
  { id: "noida", name: "Noida", x: 280, y: 218, text: "Tutors for the numbered sectors and high-rise societies, on weekdays or at weekends.", areas: ["Sector 15", "Sector 18", "Sector 50", "Sector 61", "Sector 62", "Sector 75", "Sector 76", "Sector 78", "Sector 93", "Sector 137"] },
  { id: "greater-noida", name: "Greater Noida", x: 335, y: 292, text: "Home tutors in the Greek-letter sectors and in Greater Noida West (Noida Extension).", areas: ["Alpha", "Beta", "Gamma", "Delta", "Knowledge Park", "Pari Chowk", "Gaur City", "Noida Extension"] },
  { id: "gurugram", name: "Gurugram (Gurgaon)", x: 105, y: 270, text: "One-to-one home tuition in Gurugram's sectors and gated communities, for school and competitive exams.", areas: ["DLF Phase 1–5", "Sushant Lok", "South City", "Sohna Road", "Golf Course Road", "Sector 14", "Sector 56", "Palam Vihar"] },
  { id: "ghaziabad", name: "Ghaziabad", x: 320, y: 130, text: "Tutors for families in Indirapuram, Vaishali and across the city, from primary classes to Class 12.", areas: ["Indirapuram", "Vaishali", "Vasundhara", "Kaushambi", "Raj Nagar Extension", "Crossings Republik", "Kavi Nagar"] },
  { id: "faridabad", name: "Faridabad", x: 215, y: 325, text: "Home tuition in Old and New Faridabad and Greater Faridabad, for all boards and classes.", areas: ["Sector 14", "Sector 15", "Sector 21", "Sector 37", "NIT Faridabad", "Ballabhgarh", "Greater Faridabad"] },
];

const steps = [
  { title: "Share your locality", text: "Give us your sector, colony or nearest landmark with the class and subject." },
  { title: "We look nearby first", text: "We check which tutors can travel to you at the time you want." },
  { title: "Free demo at your home", text: "Meet the tutor and watch a class before you decide." },
];

const faqs: Faq[] = [
  { q: "How do I find a home tutor near me?", a: "Send us your locality, class and subject through the request form or on WhatsApp. We look for a tutor who can travel to your address and arrange a free demo class." },
  { q: "My area isn't in the list. Can you still help?", a: "Please ask. The localities here are examples, not the full list. If we don't have a tutor who can reach you, we will tell you and offer online classes." },
  { q: "Do I pay extra for the tutor's travel?", a: "Tell us your exact locality and we confirm the full monthly fee with you before classes start." },
  { q: "Do you offer home tuition outside Delhi NCR?", a: "Home visits are only in Delhi NCR for now. Students anywhere else can take live online tuition." },
];

export default function LocationsPage() {
  return (
    <DetailPage
      path="/locations"
      title="Looking for a home tutor near you?"
      highlight="We cover Delhi NCR"
      lead="Home tuition works best when the tutor can reach you easily and on time. Pick your city to see some of the localities we match tutors in."
      art={
        <svg viewBox="20 60 400 310" className="mx-auto h-auto w-full max-w-[460px]" role="group" aria-label="Simple map of Delhi NCR. Choose a city.">
          <path d="M150 78c40-14 92-8 118 14 40-6 92-2 108 36 16 40 2 66 12 104 12 44 6 92-36 104-34 10-62-2-88 18-34 24-78 16-98-12-34 6-86 0-104-36-18-38 10-70 6-104-6-46 30-108 82-124z" fill="#42205F" />
          {cities.slice(1).map((c) => <path key={c.id} d={`M190 165L${c.x} ${c.y}`} stroke="#A6E1C4" strokeWidth="2" strokeDasharray="5 7" className="htw-flow" />)}
          {cities.map((c) => (
            <a key={c.id} href={`#${c.id}`}>
              <circle cx={c.x} cy={c.y} r="26" fill="transparent" />
              <circle cx={c.x} cy={c.y} r={c.id === "delhi" ? 13 : 9} fill="#A6E1C4" stroke="#2B0F47" strokeWidth="3" />
              <text x={c.x} y={c.id === "delhi" ? c.y - 22 : c.y + 28} textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="700">{c.name.replace(" (Gurgaon)", "")}</text>
            </a>
          ))}
        </svg>
      }
      faqs={faqs}
    >
      <section className={`${wrap} flex flex-col gap-5 md:gap-8`}>
        <Intro title="Cities and localities we serve" text="These are some of the localities in each city. If yours isn't here, ask us, because we may still have a tutor nearby." />
        <nav aria-label="Cities" className="flex flex-wrap gap-2.5">
          {cities.map((c) => <a key={c.id} href={`#${c.id}`} className="pop rounded-[10px] bg-primary px-4 py-2.5 text-[15px] font-bold text-white hover:bg-primary-hover">{c.name}</a>)}
        </nav>
        <div className="grid gap-5 md:grid-cols-2">
          {cities.map((c) => (
            <section key={c.id} id={c.id} className="min-w-0">
              <Reveal className="lift flex h-full flex-col gap-4 rounded-[22px] border border-line bg-white p-4 md:p-8">
                <h3 className="flex items-center gap-3 text-[22px] font-bold leading-tight md:text-2xl">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-night">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                  </span>
                  Home tutors in {c.name}
                </h3>
                <p className="leading-relaxed text-muted">{c.text}</p>
                <Chips items={c.areas} />
              </Reveal>
            </section>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className={`${wrap} flex flex-col gap-5 md:gap-10`}>
          <Intro title="How we find a tutor near your home" />
          <ol className="grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4 md:flex-col">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lavender font-display text-xl font-extrabold text-primary">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${wrap} flex flex-wrap items-center gap-5 md:gap-10`}>
        <div className="w-full min-w-0 max-w-[460px] flex-[1_1_300px]"><OnlineScene /></div>
        <div className="min-w-0 flex-[1_1_300px]">
          <Intro title="Outside Delhi NCR? Learn online" text="Home visits are only in Delhi NCR for now, and we are working to reach more cities. Until then, students anywhere can take live online home tuition, one to one or in a small group, with the same tutor checks." />
        </div>
      </section>
    </DetailPage>
  );
}
