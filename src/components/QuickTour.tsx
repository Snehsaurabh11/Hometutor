"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { finishTour } from "@/app/(auth)/actions";
import type { TourStep } from "@/lib/tour";

type Box = { top: number; left: number; width: number; height: number };

// Step-by-step tour over the dashboard menu. Shown once: Skip or Done saves that it was seen.
// Steps whose menu link isn't on screen (phones: the menu is folded away) show as a centred card.
export function QuickTour({ steps }: { steps: TourStep[] }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(true);
  const [box, setBox] = useState<Box | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const step = steps[i];
  const last = i === steps.length - 1;

  const close = () => {
    setOpen(false);
    finishTour().catch(() => {}); // if saving fails, the tour simply shows again next time
  };

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const el = step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null;
      const r = el?.getBoundingClientRect();
      setBox(r && r.width > 0 && r.height > 0 ? { top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, step]);

  useEffect(() => {
    if (!open) return;
    title.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, i]);

  if (!open) return null;
  // Card beside the highlighted link on wide screens; centred otherwise.
  const beside = box && typeof window !== "undefined" && window.innerWidth >= 1024;
  const cardTop = beside ? Math.min(Math.max(16, box.top - 8), window.innerHeight - 300) : undefined;

  return (
    <div className="fixed inset-0 z-[100] print:hidden" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      {box ? (
        <div aria-hidden="true" className="pointer-events-none fixed rounded-2xl ring-4 ring-accent transition-all duration-200 motion-reduce:transition-none"
          style={{ ...box, boxShadow: "0 0 0 9999px rgba(43, 15, 71, 0.55)" }} />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-night/55" />
      )}
      <div
        className={`fixed w-[min(400px,calc(100vw-32px))] rounded-[20px] bg-white p-5 text-night shadow-[0_12px_40px_rgba(43,15,71,0.3)] sm:p-6 ${beside ? "" : "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"}`}
        style={beside ? { top: cardTop, left: box.left + box.width + 20 } : undefined}
      >
        <p className="text-sm font-bold text-muted">Step {i + 1} of {steps.length}</p>
        <h2 id="tour-title" ref={title} tabIndex={-1} className="mt-1 text-[22px] font-extrabold leading-tight outline-none">{step.title}</h2>
        <p id="tour-text" className="mt-2 text-[17px] leading-normal">{step.text}</p>
        {step.target && !box && <p className="mt-2 text-base text-muted">You&apos;ll find it in the menu (☰ at the top left).</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={close} className="min-h-11 px-1 text-base font-bold text-muted underline underline-offset-4 hover:text-night">Skip tour</button>
          <div className="flex gap-2">
            {i > 0 && (
              <button type="button" onClick={() => setI(i - 1)} className="pop inline-flex min-h-11 items-center rounded-xl border-2 border-night bg-white px-4 font-bold hover:bg-lavender">Back</button>
            )}
            <button type="button" onClick={() => (last ? close() : setI(i + 1))} className="pop inline-flex min-h-11 items-center rounded-xl bg-primary px-5 font-extrabold text-white hover:bg-primary-hover">
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
