import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { h2, wrap } from "@/components/DetailPage";
import { RatingBox, ReviewCard } from "@/components/Reviews";
import { SiteFrame } from "@/components/SiteFrame";
import { google, googleReviews, type Review } from "@/lib/reviews";

export const metadata: Metadata = {
  title: "Reviews from Parents | HomeTutorsWorld",
  description: `HomeTutorsWorld is rated ${google.rating} out of 5 from ${google.count} Google reviews. Read what parents and students say about our home tutors.`,
  alternates: { canonical: "/reviews" },
};

// Approved reviews from parents' dashboards (public_reviews() shows nothing else). Read fresh on every visit.
async function siteReviews(): Promise<Review[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(`${url}/rest/v1/rpc/public_reviews`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: "{}", cache: "no-store" });
    if (!res.ok) return [];
    const rows = (await res.json()) as { id: number; created_at: string; rating: number; comment: string | null; name: string }[];
    return rows.map((r) => ({ id: `s-${r.id}`, name: r.name, rating: r.rating, text: r.comment ?? "", date: r.created_at, from: "site" }));
  } catch {
    return []; // the Google reviews still show
  }
}

const tabs = [
  { key: "all", label: "All" },
  { key: "google", label: "Google" },
  { key: "site", label: "Parents on our website" },
] as const;

export default async function ReviewsPage({ searchParams }: PageProps<"/reviews">) {
  await connection();
  const sp = await searchParams;
  const from = tabs.some((t) => t.key === sp.from) ? (sp.from as (typeof tabs)[number]["key"]) : "all";
  const all = [...(await siteReviews()), ...googleReviews].sort((a, b) => b.date.localeCompare(a.date));
  const shown = from === "all" ? all : all.filter((r) => r.from === from);

  return (
    <SiteFrame>
      <section className="bg-mint">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 pb-12 pt-5 sm:px-8 md:gap-6 md:pb-16 md:pt-12">
          <nav aria-label="Breadcrumb" className="text-base font-semibold">
            <Link href="/" className="underline-offset-4 hover:underline">Home</Link> <span aria-hidden="true">/</span> <span aria-current="page">Reviews</span>
          </nav>
          <h1 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.035em] md:text-[clamp(52px,6vw,76px)] md:leading-[1]">What parents <span className="text-primary">say about us</span></h1>
          <p className="max-w-[620px] text-base leading-[1.55] max-md:text-muted md:text-[21px] md:leading-[1.5]">Reviews from Google and from parents who use our website. Parents can write a review from their dashboard once their child has a tutor.</p>
        </div>
      </section>

      <section className="bg-paper">
        <div className={`${wrap} grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10`}>
          <div className="lg:sticky lg:top-28">
            <RatingBox>
              <ul aria-label="How many reviews gave each star rating" className="flex flex-col gap-1.5 text-[15px]">
                {([5, 4, 3, 2, 1] as const).map((s) => (
                  <li key={s} className="flex items-center gap-2.5">
                    <span className="w-7 shrink-0">{s} ★</span>
                    <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-primary-hover">
                      <span className="block h-full rounded-full bg-[#ffd36b]" style={{ width: `${(google.stars[s] / google.count) * 100}%` }} />
                    </span>
                    <span className="w-9 shrink-0 text-right">{google.stars[s]}<span className="sr-only"> reviews</span></span>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-on-night">Google numbers as of {google.checked}.</p>
            </RatingBox>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <h2 className={`${h2} sr-only`}>All reviews</h2>
            <nav aria-label="Show reviews from" className="flex flex-wrap gap-2">
              {tabs.map((t) => (
                <Link key={t.key} href={t.key === "all" ? "/reviews" : `/reviews?from=${t.key}`} aria-current={from === t.key ? "page" : undefined} scroll={false}
                  className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 text-base font-bold transition ${from === t.key ? "border-primary bg-primary text-white" : "border-line-strong bg-white text-night hover:border-primary"}`}>
                  {t.label}
                </Link>
              ))}
            </nav>
            {shown.length ? (
              <div className="grid gap-5 md:grid-cols-2">
                {shown.map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
              </div>
            ) : (
              <p className="rounded-[20px] bg-lavender p-7 text-center text-[17px] font-semibold text-muted">No reviews from parents on our website yet.</p>
            )}
            <a href={google.url} target="_blank" rel="noopener noreferrer" className="pop inline-flex min-h-[50px] items-center self-start rounded-xl bg-primary px-6 text-[17px] font-extrabold text-white hover:bg-primary-hover">
              Read all {google.count} reviews on Google
            </a>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
