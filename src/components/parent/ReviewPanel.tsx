"use client";

import { useState } from "react";
import { giveSiteReview } from "@/app/parent/actions";

const WORDS = ["", "Poor", "Not great", "Good", "Very good", "Excellent"];

// "Rate HomeTutorsWorld" on the parent home. Shown until the parent sends one review.
export function ReviewPanel({ child, shownAs }: { child: string | null; shownAs: string }) {
  const [rating, setRating] = useState(0);
  return (
    <form id="review" action={giveSiteReview} className="flex scroll-mt-28 flex-col gap-3.5 rounded-[20px] bg-primary p-5 text-white sm:p-7">
      <h2 className="text-[22px] font-extrabold leading-tight">Rate HomeTutorsWorld</h2>
      <p className="text-base leading-normal text-[#e3d5f5]">How is {child ? `${child}'s` : "the"} tuition going? Your review helps other parents choose a tutor.</p>
      <div role="group" aria-label="Your rating out of 5" className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n} onClick={() => setRating(n)}
            className={`pop h-[52px] flex-1 rounded-xl bg-white text-[28px] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent ${n <= rating ? "text-[#e8a100]" : "text-[#d9cdea]"}`}>
            ★
          </button>
        ))}
      </div>
      <input type="hidden" name="rating" value={rating || ""} />
      <p className="min-h-6 font-bold" aria-live="polite">{rating ? `${rating} out of 5: ${WORDS[rating]}` : "Tap a star to rate"}</p>
      <label className="flex flex-col gap-1.5 font-bold">Tell other parents why (optional)
        <textarea name="comment" rows={3} maxLength={600} className="rounded-[10px] px-3 py-2.5 text-[17px] font-normal text-night outline-none focus:ring-4 focus:ring-accent" />
      </label>
      <button type="submit" disabled={!rating} className="pop min-h-[50px] rounded-xl bg-accent text-[17px] font-extrabold text-night disabled:cursor-not-allowed disabled:opacity-60">Send review</button>
      <p className="text-sm text-[#e3d5f5]">Shown on our website as &ldquo;{shownAs}&rdquo; after our team checks it.</p>
    </form>
  );
}
