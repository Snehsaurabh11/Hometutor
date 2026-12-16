import { btn, card, h2, input } from "@/components/admin/ui";

// Shared look for the parent and tutor forms.
export { label } from "@/components/admin/ui";
export const hint = "text-[15px] font-normal leading-snug text-muted";
export const field = `${input} w-full placeholder:text-muted/80 aria-invalid:border-[#C22A17] aria-invalid:bg-[#FFF6F4]`;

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
    <section className={`${card} flex flex-col gap-5 sm:gap-7`}>
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-night sm:h-14 sm:w-14">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icons[icon]} /></svg>
        </span>
        <div className="min-w-0">
          <h2 className={h2}>{title}</h2>
          <p className="text-base leading-snug text-muted">{text}</p>
        </div>
      </div>
      <div className="grid items-start gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-y-6">{children}</div>
    </section>
  );
}

// A radio button or checkbox shown as a card that lights up when chosen.
export function Choice({ title, text, ...props }: { title: string; text: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-[14px] border-2 border-line-strong p-4 transition hover:border-primary has-checked:border-primary has-checked:bg-lavender has-focus-visible:ring-4 has-focus-visible:ring-primary/20">
      <input {...props} className="mt-0.5 h-6 w-6 shrink-0 accent-primary outline-none" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[17px] font-bold leading-snug">{title}</span>
        <span className="text-[15px] leading-snug text-muted">{text}</span>
      </span>
    </label>
  );
}

// Stays at the bottom of the screen, so the button and any message are always in view.
export function SubmitBar({ message, ok, pending, idle, busy }: { message: string; ok?: boolean; pending: boolean; idle: string; busy: string }) {
  return (
    <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border-2 border-night bg-white p-3 shadow-[0_12px_28px_rgb(43_15_71/0.22)] sm:pl-5">
      <p role={message && !ok ? "alert" : "status"} className={`min-w-0 flex-[1_1_260px] text-base font-bold leading-snug ${message ? (ok ? "text-success" : "text-[#A32015]") : "hidden text-muted sm:block"}`}>
        {message || "Check your details, then press the button."}
      </p>
      <button type="submit" disabled={pending} className={`${btn} w-full disabled:opacity-60 sm:w-auto`}>{pending ? busy : idle}</button>
    </div>
  );
}
