"use client";

import Link from "@/components/SectionLink";
import { useEffect, useState } from "react";

// Hamburger menu for phones and tablets: every menu option except the logo, sign in and booking buttons.
// The last item is shown as a button.
export function SiteMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const bar = "block h-[3px] w-[22px] rounded-full bg-primary transition duration-300";
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(!open)}
        className="pop flex h-[46px] w-[46px] flex-col items-center justify-center gap-[5px] rounded-xl"
      >
        <span className={`${bar} ${open ? "translate-y-2 rotate-45" : ""}`} />
        <span className={`${bar} ${open ? "opacity-0" : ""}`} />
        <span className={`${bar} ${open ? "-translate-y-2 -rotate-45" : ""}`} />
      </button>
      <nav
        id="site-menu"
        aria-label="Menu"
        inert={!open}
        className={`absolute inset-x-0 top-full bg-mint px-6 pb-6 pt-0.5 shadow-xl shadow-night/20 transition duration-300 sm:px-8 ${open ? "translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"}`}
      >
        <ul className="sm:mx-auto sm:max-w-[560px]">
          {items.map((i, n) => (
            <li key={i.href}>
              {n < items.length - 1 ? (
                <Link href={i.href} onClick={() => setOpen(false)} className="flex min-h-[52px] items-center justify-between border-t-2 max-md:border-t border-night/15 text-xl max-md:text-lg font-extrabold tracking-[-0.015em] text-night transition hover:pl-2 hover:text-primary">
                  {i.label}
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
                </Link>
              ) : (
                <Link href={i.href} onClick={() => setOpen(false)} className="pop mt-2.5 flex min-h-[52px] items-center justify-center rounded-xl bg-primary text-lg max-md:text-base font-extrabold text-white hover:bg-primary-hover">{i.label}</Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
