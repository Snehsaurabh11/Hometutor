"use client";

import { useActionState } from "react";
import { createRequest, type ParentRequestState } from "@/app/parent/actions";
import { Choice, field, FormSection, hint, label, SubmitBar } from "@/components/FormSection";

export function ParentRequestForm({ name, phone }: { name: string; phone: string }) {
  const [state, action, pending] = useActionState<ParentRequestState, FormData>(createRequest, { message: "" });
  const v = state.values ?? { parent_name: name, phone };

  return (
    // The key re-creates the form after an error, so it keeps what the parent typed.
    <form key={JSON.stringify(v)} action={action} className="flex flex-col gap-6">
      <FormSection icon="user" title="Your contact details" text="Free for parents. We'll call you to set up a free demo class.">
        <label className={label}>Your name
          <input name="parent_name" required minLength={2} maxLength={80} defaultValue={v.parent_name} autoComplete="name" className={field} />
        </label>
        <label className={label}>Mobile number
          <input name="phone" type="tel" required inputMode="tel" maxLength={30} defaultValue={v.phone} autoComplete="tel" placeholder="e.g. 98765 43210" className={field} />
          <span className={hint}>We may send updates about your tuition to this number on WhatsApp.</span>
        </label>
      </FormSection>

      <FormSection icon="book" title="What your child needs" text="The more exact you are, the better we can match a tutor.">
        <label className={`${label} sm:col-span-2`}>Class and subjects
          <input name="need" required minLength={2} maxLength={160} defaultValue={v.need} placeholder="e.g. Class 8, Maths and Science" className={field} />
        </label>
        <label className={label}>Area / locality
          <input name="area" required minLength={2} maxLength={120} defaultValue={v.area} placeholder="e.g. Dwarka Sector 10, Delhi" className={field} />
        </label>
        <label className={label}>Preferred days and time
          <input name="timings" maxLength={120} defaultValue={v.timings} placeholder="e.g. Weekdays 5–6 pm" className={field} />
        </label>
      </FormSection>

      <FormSection icon="clock" title="Type of classes" text="You can change this later when we call you.">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[17px] font-semibold">Where</legend>
          <div className="flex flex-col gap-3">
            <Choice type="radio" name="mode" value="home" defaultChecked={v.mode !== "online"} title="At our home" text="The tutor comes to you" />
            <Choice type="radio" name="mode" value="online" defaultChecked={v.mode === "online"} title="Online" text="Live classes on a phone or laptop" />
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[17px] font-semibold">For how long</legend>
          <div className="flex flex-col gap-3">
            <Choice type="radio" name="term" value="long" defaultChecked={v.term !== "short"} title="More than a month" text="Regular classes" />
            <Choice type="radio" name="term" value="short" defaultChecked={v.term === "short"} title="Up to a month" text="Crash course, for example before exams" />
          </div>
        </fieldset>
      </FormSection>

      <SubmitBar message={state.message} pending={pending} idle="Send request" busy="Sending…" />
    </form>
  );
}
