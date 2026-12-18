"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

// Side menu for a dashboard on large screens (phones and tablets use SiteMenu); the first item is its home page.
export function SideNav({ items, label }: { items: NavItem[]; label: string }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="flex flex-col gap-1 rounded-[20px] bg-primary p-3">
      {items.map((i) => {
        const active = i.href === items[0].href ? path === i.href : path.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            data-tour={i.href}
            className={`rounded-xl px-4 py-3 text-[17px] font-bold transition ${active ? "bg-accent text-night" : "text-white hover:bg-primary-hover"}`}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
