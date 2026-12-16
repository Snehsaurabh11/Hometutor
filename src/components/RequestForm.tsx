"use client";

import { useActionState } from "react";
import { requestTutor, type RequestState } from "@/app/actions";

const initial: RequestState = { status: "idle", message: "" };

const fieldClass =
  "h-[52px] rounded-xl md:h-[54px] md:rounded-lg border-2 max-md:border-[1.5px] border-[#8A63B0] bg-white px-4 text-base font-normal md:text-lg outline-none transition hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-w-0 basis-full flex-col gap-1.5 text-[15px] font-semibold max-md:gap-2 md:text-lg">
      {label}
      <input required className={fieldClass} {...props} />
    </label>
  );
}

export function RequestForm() {
  const [state, action, pending] = useActionState(requestTutor, initial);

  if (state.status === "ok") {
    return (
      <div role="status" className="flex min-h-[200px] items-center rounded-[18px] bg-white p-8 text-xl font-semibold text-success">
        {state.message}
      </div>
    );
  }

  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} className="glow flex min-w-0 flex-wrap gap-4 rounded-[18px] bg-white max-md:gap-[18px] max-md:rounded-[20px] px-[22px] py-[30px] sm:p-10">
      <h2 className="mb-2 basis-full text-[28px] font-extrabold leading-tight md:text-[42px]">Let&apos;s find your tutor</h2>
      <Field label="Parent's name" name="name" defaultValue={state.values?.name} autoComplete="name" minLength={2} maxLength={80} />
      <Field label="Phone number" name="phone" defaultValue={state.values?.phone} type="tel" autoComplete="tel" inputMode="tel" maxLength={30} />
      <Field label="Class and subject" name="need" defaultValue={state.values?.need} placeholder="e.g. Class 8, Maths" minLength={2} maxLength={160} />
      <Field label="Area / locality" name="area" defaultValue={state.values?.area} placeholder="e.g. Dwarka, Delhi" minLength={2} maxLength={120} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p className="basis-full text-[15px] max-md:leading-normal max-md:text-muted md:text-base">Free demo, no registration fee. We may call you or send updates about this request on WhatsApp.</p>
      {state.status === "error" && (
        <p role="alert" className="basis-full text-sm font-semibold text-[#B42318]">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="pop h-[54px] basis-full rounded-xl bg-primary text-base md:h-[60px] md:rounded-[10px] md:text-xl font-bold text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Sending…" : "Request a free demo"}
      </button>
    </form>
  );
}
