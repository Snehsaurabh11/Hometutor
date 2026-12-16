import Link from "next/link";

// Short amber call-out inside a homepage section that leads to its detail page.
export function DetailBanner({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} className="group flex w-full pop items-center gap-4 rounded-xl max-md:min-h-[52px] max-md:py-2 max-md:pr-2 border-2 border-night/10 max-md:border-0 bg-accent px-5 py-4 text-night outline-offset-4 sm:w-auto sm:min-w-[340px]">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-display text-base font-extrabold leading-tight md:text-lg">{title}</span>
        <span className="text-sm font-semibold underline underline-offset-4 max-md:sr-only">View in detail</span>
      </span>
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 md:h-10 md:w-10 items-center justify-center rounded-full bg-primary text-white transition group-hover:translate-x-1">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </Link>
  );
}
