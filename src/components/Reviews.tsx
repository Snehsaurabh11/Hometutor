import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { google, googleReviews, initials, reviewDate, type Review } from "@/lib/reviews";

const avatar = ["bg-accent", "bg-cream", "bg-coral", "bg-lilac"];

export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <p role="img" aria-label={`${rating} out of 5 stars`} className={`tracking-[2px] text-[#c98a00] ${className}`}>
      {"★".repeat(rating)}<span className="text-lilac">{"★".repeat(5 - rating)}</span>
    </p>
  );
}

export function ReviewCard({ r, i }: { r: Review; i: number }) {
  return (
    <article className="flex min-w-0 flex-col gap-3.5 rounded-[20px] border-2 border-line bg-white p-5 md:p-[26px]">
      <Stars rating={r.rating} className="text-xl" />
      {r.text && <p className="text-[17px] leading-[1.55] md:text-lg">{r.text}</p>}
      <div className="mt-auto flex items-center gap-3">
        <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-extrabold ${avatar[i % avatar.length]}`}>{initials(r.name)}</span>
        <div className="min-w-0">
          <p className="text-[17px] font-extrabold">{r.name}</p>
          <p className="text-[15px] text-muted">{r.from === "google" ? "Google review" : "Parent on our website"} · {reviewDate(r.date)}</p>
        </div>
      </div>
    </article>
  );
}

// The rating box: Google's score and count.
// strip: a wide band (score, stars and link side by side) below 1280px, the tall box on big screens.
export function RatingBox({ strip, children }: { strip?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-3.5 rounded-[22px] bg-primary p-7 text-white md:p-9 ${strip ? "md:max-xl:flex-row md:max-xl:flex-wrap md:max-xl:items-center md:max-xl:gap-x-8" : ""}`}>
      <p className="font-display text-[72px] font-extrabold leading-[0.9] tracking-[-0.03em] md:text-[96px]">{google.rating}</p>
      <p role="img" aria-label={`${google.rating} out of 5 stars`} className="text-[26px] tracking-[4px] text-[#ffd36b] md:text-[30px]">★★★★★</p>
      <p className="text-[17px] leading-snug text-on-night md:text-[19px]">out of 5, from <strong className="text-white">{google.count}</strong> reviews on Google</p>
      {children}
      <a href={google.url} target="_blank" rel="noopener noreferrer" className={`mt-auto flex items-center gap-2.5 self-start ${strip ? "md:max-xl:ml-auto md:max-xl:mt-0 md:max-xl:self-center" : ""} rounded-xl bg-primary-hover px-3.5 py-2.5 text-base font-semibold text-white transition hover:bg-night`}>
        <span aria-hidden="true" className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white font-extrabold text-primary">G</span>
        See them on Google
      </a>
    </div>
  );
}

// Home page section (design option A): the rating box and the 3 newest reviews.
export function ReviewsSection({ wrap, h2 }: { wrap: string; h2: string }) {
  return (
    <section id="reviews" className="bg-paper">
      <div className={`${wrap} flex flex-col gap-8 md:gap-11`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <Reveal><h2 className={h2}>What parents say about us</h2></Reveal>
          <Link href="/reviews" className="pop inline-flex min-h-[50px] items-center rounded-xl border-2 border-night bg-white px-6 text-[17px] font-bold text-night hover:bg-primary hover:text-white">View all reviews</Link>
        </div>
        <div className="grid items-stretch gap-5 md:gap-7 xl:grid-cols-[300px_minmax(0,1fr)]">
          <RatingBox strip />
          <div className="grid gap-5 md:grid-cols-3">
            {googleReviews.slice(0, 3).map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
