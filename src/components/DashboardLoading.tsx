// What a dashboard shows while its page loads: the menu stays, the content area shows placeholders.
export function DashboardLoading() {
  const bar = "animate-pulse rounded-[20px] bg-lavender motion-reduce:animate-none";
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-5">
      <span className="sr-only">Loading…</span>
      <div className={`${bar} h-12 w-2/3 max-w-[420px]`} />
      <div className={`${bar} h-32`} />
      <div className="grid gap-5 md:grid-cols-2">
        <div className={`${bar} h-40`} />
        <div className={`${bar} h-40`} />
      </div>
    </div>
  );
}
