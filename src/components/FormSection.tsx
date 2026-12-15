import { btn, card } from "@/components/admin/ui";

// Shared look for the parent and tutor forms.
export const label = "flex min-w-0 flex-col gap-2 text-sm font-semibold";
export const hint = "text-xs font-normal leading-relaxed text-muted";
export const field =
  "h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-[15px] font-normal outline-none transition placeholder:text-muted/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/10";

// Line icons, 24 × 24.
const icons = {
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0",
  book: "M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14",
  phone: "M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4 5.5a2 2 0 0 1 2-2z",
  wallet: "M4 7.5h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2H17M16.5 13.5h.01",
  clock: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2",
};

export function FormSection({ icon, title, text, children }: { icon: keyof typeof icons; title: string; text: string; children: React.ReactNode }) {
  return (
    <section className={`${card} flex flex-col gap-6 sm:p-8`}>
      <div className="flex items-center gap-4 border-b border-line pb-5">
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lavender text-primary">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icons[icon]} /></svg>
        </span>
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-sm text-muted">{text}</p>
        </div>
      </div>
      <div className="grid items-start gap-x-5 gap-y-6 sm:grid-cols-2">{children}</div>
    </section>
  );
}

// A radio button or checkbox shown as a card that lights up when chosen.
export function Choice({ title, text, ...props }: { title: string; text: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-2xl border border-line-strong p-4 transition hover:border-primary/40 has-checked:border-primary has-checked:bg-lavender has-focus-visible:ring-4 has-focus-visible:ring-primary/20">
      <input {...props} className="mt-0.5 h-5 w-5 shrink-0 accent-primary outline-none" />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted">{text}</span>
      </span>
    </label>
  );
}

// Stays at the bottom of the screen, so the button and any message are always in view.
export function SubmitBar({ message, ok, pending, idle, busy }: { message: string; ok?: boolean; pending: boolean; idle: string; busy: string }) {
  return (
    <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 p-3 shadow-lg sm:pl-5 shadow-night/10 backdrop-blur">
      <p role={message && !ok ? "alert" : "status"} className={`min-w-0 flex-[1_1_240px] text-sm font-semibold ${message ? (ok ? "text-success" : "text-[#B42318]") : "hidden text-muted sm:block"}`}>
        {message || "Check your details, then press the button."}
      </p>
      <button type="submit" disabled={pending} className={`${btn} h-12 w-full px-7 disabled:opacity-60 sm:w-auto`}>{pending ? busy : idle}</button>
    </div>
  );
}
