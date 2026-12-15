"use client";

import { useActionState } from "react";
import { createRequest, type ParentRequestState } from "@/app/parent/actions";
import { btn, card, input } from "@/components/admin/ui";

const label = "flex flex-col gap-1.5 text-sm font-semibold";
const radio = "h-4 w-4 accent-primary";

export function ParentRequestForm({ name, phone }: { name: string; phone: string }) {
  const [state, action, pending] = useActionState<ParentRequestState, FormData>(createRequest, { message: "" });
  const v = state.values ?? { parent_name: name, phone };

  return (
    // The key re-creates the form after an error, so it keeps what the parent typed.
    <form key={JSON.stringify(v)} action={action} className={`${card} grid gap-4 sm:grid-cols-2`}>
      <p className="text-sm text-muted sm:col-span-2">Free for parents. We&apos;ll call you, then the tutor arranges a free demo class within 24 hours.</p>
      <label className={label}>Your name
        <input name="parent_name" required minLength={2} maxLength={80} defaultValue={v.parent_name} autoComplete="name" className={input} />
      </label>
      <label className={label}>Mobile number
        <input name="phone" type="tel" required inputMode="tel" maxLength={30} defaultValue={v.phone} autoComplete="tel" className={input} />
        <span className="text-xs font-normal text-muted">We may send updates about your tuition to this number on WhatsApp.</span>
      </label>
      <label className={`${label} sm:col-span-2`}>Class and subjects
        <input name="need" required minLength={2} maxLength={160} defaultValue={v.need} placeholder="e.g. Class 8, Maths and Science" className={input} />
      </label>
      <label className={label}>Area / locality
        <input name="area" required minLength={2} maxLength={120} defaultValue={v.area} placeholder="e.g. Dwarka Sector 10, Delhi" className={input} />
      </label>
      <label className={label}>Preferred days and time
        <input name="timings" maxLength={120} defaultValue={v.timings} placeholder="e.g. Weekdays 5–6 pm" className={input} />
      </label>
      <fieldset className="flex flex-col gap-2 text-sm">
        <legend className="mb-1 font-semibold">Where</legend>
        <label className="flex items-center gap-2"><input type="radio" name="mode" value="home" defaultChecked={v.mode !== "online"} className={radio} />At our home</label>
        <label className="flex items-center gap-2"><input type="radio" name="mode" value="online" defaultChecked={v.mode === "online"} className={radio} />Online</label>
      </fieldset>
      <fieldset className="flex flex-col gap-2 text-sm">
        <legend className="mb-1 font-semibold">For how long</legend>
        <label className="flex items-center gap-2"><input type="radio" name="term" value="long" defaultChecked={v.term !== "short"} className={radio} />More than a month</label>
        <label className="flex items-center gap-2"><input type="radio" name="term" value="short" defaultChecked={v.term === "short"} className={radio} />Up to a month (crash course)</label>
      </fieldset>
      {state.message && (
        <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm font-semibold text-[#B42318] sm:col-span-2">{state.message}</p>
      )}
      <div className="sm:col-span-2"><button type="submit" disabled={pending} className={btn}>{pending ? "Sending…" : "Send request"}</button></div>
    </form>
  );
}
