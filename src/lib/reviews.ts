import { site } from "@/lib/site";

// HomeTutorsWorld on Google Maps, copied by hand from the business page (no API key needed).
// shortcut: typed in, not live from Google; update the numbers and add reviews here when they change, or switch to the Google Places API for live data.
export const google = {
  url: site.googleReviews,
  rating: 4.9,
  count: 152,
  stars: { 5: 137, 4: 15, 3: 0, 2: 0, 1: 0 } as Record<1 | 2 | 3 | 4 | 5, number>,
  checked: "18 Dec 2026",
};

export type Review = { id: string; name: string; rating: number; text: string; date: string; from: "google" | "site" };

// Newest first. The name is shortened to first name + initial, like reviews from parents on the website.
export const googleReviews: Review[] = [
  { id: "g-arjun", name: "Arjun T.", rating: 5, date: "2026-12-14", from: "google", text: "Nisha Sahu Ma’am is a wonderful Hindi teacher. She explains concepts clearly and has helped me improve in Hindi. I truly appreciate her guidance, patience and support. Highly recommended!" },
  { id: "g-aditya", name: "Aditya M.", rating: 5, date: "2026-12-12", from: "google", text: "I've had a really good experience learning from Mr. Aman Singh. He explains things clearly, is always helpful with doubts, and makes even difficult topics easier to understand. Really appreciate his teaching style!" },
  { id: "g-yogyata", name: "Yogyata C.", rating: 5, date: "2026-12-12", from: "google", text: "Had a really good learning experience. The explanations are clear, and even difficult topics become easier to understand" },
];

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const reviewDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
