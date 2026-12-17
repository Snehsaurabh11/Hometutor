"use client";

import { useEffect, useState } from "react";
import { myCodes } from "@/app/parent/actions";
import type { ParentCode } from "@/lib/attendance";

// Shows the code when the tutor presses I've Arrived. Checks every 10 seconds while the page is open.
export function ArrivalCodes({ first }: { first: ParentCode[] }) {
  const [codes, setCodes] = useState(first);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let busy = false;
    const poll = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        setCodes(await myCodes());
      } catch {
        // offline or signed out: keep what's shown, try again next time
      } finally {
        busy = false;
      }
    };
    const a = setInterval(poll, 10_000);
    const b = setInterval(() => setNow(Date.now()), 1_000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(a);
      clearInterval(b);
      document.removeEventListener("visibilitychange", poll);
    };
  }, []);

  const live = codes.filter((c) => Date.parse(c.expires_at) > now);
  return (
    <div aria-live="polite" className="contents">
      {live.map((c) => {
        const left = Math.max(0, Math.round((Date.parse(c.expires_at) - now) / 1000));
        return (
          <section key={c.session_id} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[24px] border-[3px] border-primary bg-cream p-5 sm:p-7">
            <div className="min-w-0 flex-[1_1_320px]">
              <h2 className="text-[22px] font-extrabold leading-tight md:text-[26px]">{c.tutor_name ?? "Your tutor"} has arrived</h2>
              <p className="mt-1 text-[17px]">For {c.student_label}. Tell the tutor this code so the class counts. Share it only when the tutor is at your home.</p>
            </div>
            <div className="text-center">
              <p className="font-display text-[44px] font-extrabold leading-none tracking-[0.18em] tabular-nums md:text-[56px]" aria-label={`Code ${c.code.split("").join(" ")}`}>{c.code}</p>
              <p className="mt-2 text-base font-bold text-muted tabular-nums">Works for {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} more</p>
            </div>
          </section>
        );
      })}
    </div>
  );
}
