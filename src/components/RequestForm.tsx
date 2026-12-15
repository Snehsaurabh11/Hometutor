"use client";

import { useActionState } from "react";
import { requestTutor, type RequestState } from "@/app/actions";

const initial: RequestState = { status: "idle", message: "" };

const fieldClass =
  "h-12 rounded-xl border border-line-strong bg-white px-3.5 text-base font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-w-0 flex-[1_1_220px] flex-col gap-1.5 text-sm font-semibold">
      {label}
      <input required className={fieldClass} {...props} />
    </label>
  );
}

export function RequestForm() {
  const [state, action, pending] = useActionState(requestTutor, initial);

  if (state.status === "ok") {
    return (
      <div role="status" className="flex flex-[1_1_520px] items-center rounded-3xl border border-line bg-white p-8 text-lg font-semibold text-success">
        {state.message}
      </div>
    );
  }

  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} className="flex min-w-0 flex-[1_1_520px] flex-wrap gap-[18px] rounded-3xl border border-line bg-white p-6 sm:p-8">
      <Field label="Parent's name" name="name" defaultValue={state.values?.name} autoComplete="name" minLength={2} maxLength={80} />
      <Field label="Phone number" name="phone" defaultValue={state.values?.phone} type="tel" autoComplete="tel" inputMode="tel" minLength={10} maxLength={16} />
      <Field label="Class and subject" name="need" defaultValue={state.values?.need} placeholder="e.g. Class 8, Maths" minLength={2} maxLength={160} />
      <Field label="Area / locality" name="area" defaultValue={state.values?.area} placeholder="e.g. Dwarka, Delhi" minLength={2} maxLength={120} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p className="basis-full text-sm text-muted">We may call you or send updates about this request on WhatsApp.</p>
      {state.status === "error" && (
        <p role="alert" className="basis-full text-sm font-semibold text-[#B42318]">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-[54px] basis-full rounded-full bg-primary text-[17px] font-bold text-white transition hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Sending…" : "Request a free demo"}
      </button>
    </form>
  );
}
