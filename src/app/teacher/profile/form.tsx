"use client";

import { useActionState } from "react";
import { saveProfile, type TutorProfileState, type TutorProfileValues } from "@/app/teacher/actions";
import { Choice, field, FormSection, hint, label, SubmitBar } from "@/components/FormSection";
import { PickList } from "@/components/PickList";
import { site } from "@/lib/site";
import { timeLabel, type ProfileErrors, type ProfileField } from "@/lib/tutorProfile";

const SUBJECTS = ["All subjects", "Maths", "Science", "Physics", "Chemistry", "Biology", "English", "Hindi", "Sanskrit", "Social Science", "Accountancy", "Economics", "Computer Science"];
const CLASSES = ["KG to 5", "Class 6 to 8", "Class 9 and 10", "Class 11 and 12", "JEE", "NEET", "CUET"];
// Every half hour from 6 am to 10 pm.
const TIMES = Array.from({ length: 33 }, (_, i) => `${String(6 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <span id={id} className="text-[15px] font-bold leading-snug text-[#A32015]">{text}</span> : null;
}

export function TutorProfileForm({ initial, oldAvailability, oldFee }: { initial: TutorProfileValues; oldAvailability: string | null; oldFee: number | null }) {
  const [state, action, pending] = useActionState<TutorProfileState, FormData>(saveProfile, { status: "idle", message: "" });
  const v = state.values ?? initial;
  const errors: ProfileErrors = state.errors ?? {};
  const of = (name: ProfileField) => ({
    name,
    defaultValue: v[name] ?? "",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: field,
  });
  const error = (name: ProfileField) => <FieldError id={`${name}-error`} text={errors[name]} />;

  const times = (day: "weekday" | "weekend", title: string, days: string) => (
    <fieldset className="min-w-0 rounded-[14px] bg-lavender p-4">
      <legend className="float-left mb-3 w-full text-[17px] font-bold leading-snug">{title} <span className="block text-[15px] font-normal text-muted">{days}</span></legend>
      <div className="clear-both grid grid-cols-2 gap-3">
        {(["from", "to"] as const).map((end) => (
          <label key={end} className={label}>{end === "from" ? "From" : "To"}
            <select {...of(`${day}_${end}`)} aria-invalid={errors[`${day}_from`] ? true : undefined} aria-describedby={errors[`${day}_from`] ? `${day}_from-error` : undefined}>
              <option value="">Not free</option>
              {TIMES.map((t) => <option key={t} value={t}>{timeLabel(t)}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="mt-2">{error(`${day}_from`)}</div>
    </fieldset>
  );

  return (
    // noValidate: the browser must not block saving over one field; saveProfile checks each field and saves the good ones.
    // The key re-creates the form after each save, so it keeps what the tutor typed.
    <form key={JSON.stringify([v, errors])} action={action} noValidate className="flex flex-col gap-5 md:gap-7">
      <FormSection icon="user" title="About you" text="Parents see your name, qualification and experience.">
        <label className={label}>Full name
          <input {...of("full_name")} maxLength={80} autoComplete="name" />
          {error("full_name")}
        </label>
        <label className={label}>Mobile number
          <input {...of("phone")} type="tel" inputMode="tel" maxLength={30} autoComplete="tel-national" placeholder="e.g. 98765 43210" />
          {error("phone")}
          <span className={hint}>We may send updates about your tuitions to this number on WhatsApp.</span>
        </label>
        <label className={label}>Highest qualification
          <input {...of("qualification")} maxLength={200} placeholder="e.g. M.Sc. Physics, Delhi University" />
        </label>
        <label className={label}>Years of teaching experience
          <input {...of("experience_years")} inputMode="numeric" maxLength={30} placeholder="e.g. 4" />
          {error("experience_years")}
        </label>
        <label className={label}>Gender
          <select {...of("gender")}>
            <option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
          </select>
          <span className={hint}>Some parents ask for a female or male tutor.</span>
        </label>
      </FormSection>

      <FormSection icon="book" title="What and where you teach" text="We use this to match you with the right students.">
        <PickList name="subjects" title="Subjects" options={SUBJECTS} defaultValue={String(v.subjects ?? "")} maxLength={300} placeholder="e.g. Maths, Physics" />
        <PickList name="classes" title="Classes and exams" options={CLASSES} defaultValue={String(v.classes ?? "")} maxLength={200} placeholder="e.g. Class 9 and 10, JEE" />
        <PickList name="areas" title="Areas you can travel to" options={site.cities} defaultValue={String(v.areas ?? "")} maxLength={300} placeholder="e.g. Dwarka, Janakpuri" />
        <fieldset className="min-w-0 sm:col-span-2">
          <legend className="mb-2 text-base font-semibold">I can teach</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Choice type="checkbox" name="teaches_home" defaultChecked={v.teaches_home ?? true} title="At the student's home" text="You travel to the areas above" />
            <Choice type="checkbox" name="teaches_online" defaultChecked={v.teaches_online ?? false} title="Online" text="Live classes from anywhere" />
          </div>
        </fieldset>
      </FormSection>

      <FormSection icon="clock" title="When you are free, and your fee" text="Choose your usual hours. We agree the exact time with each family.">
        {times("weekday", "Weekdays", "Monday to Friday")}
        {times("weekend", "Weekends", "Saturday and Sunday")}
        {oldAvailability && !v.weekday_from && !v.weekend_from && <p className={`${hint} sm:col-span-2`}>You wrote earlier: “{oldAvailability}”. Please choose the times above instead.</p>}
        <label className={label}>Expected fee (₹ per hour)
          <input {...of("hourly_fee")} inputMode="numeric" maxLength={30} placeholder="e.g. 400" />
          {error("hourly_fee")}
          {oldFee && !v.hourly_fee ? <span className={hint}>You gave ₹{oldFee} per month earlier. We now ask for the fee for one hour.</span> : null}
        </label>
      </FormSection>

      <FormSection icon="phone" title="Reference" text="One friend or family member we can call, as the terms ask.">
        <label className={label}>Name
          <input {...of("reference_name")} maxLength={80} />
        </label>
        <label className={label}>Mobile number
          <input {...of("reference_phone")} type="tel" inputMode="tel" maxLength={30} />
          {error("reference_phone")}
        </label>
      </FormSection>

      <FormSection icon="wallet" title="Payment details" text="Where we send your fees. Only you and our admins can see these. Any one of them is enough.">
        <label className={label}>UPI ID
          <input {...of("upi_id")} maxLength={320} placeholder="name@okaxis" autoComplete="off" autoCapitalize="none" spellCheck={false} />
          {error("upi_id")}
        </label>
        <label className={label}>UPI mobile number
          <input {...of("upi_phone")} type="tel" inputMode="tel" maxLength={30} placeholder="e.g. 98765 43210" autoComplete="off" />
          {error("upi_phone")}
          <span className={hint}>The number you use on Google Pay, PhonePe or Paytm.</span>
        </label>
        <label className={`${label} sm:col-span-2`}>Bank account holder name
          <input {...of("bank_account_name")} maxLength={100} autoComplete="off" />
        </label>
        <label className={label}>Bank account number
          <input {...of("bank_account_number")} inputMode="numeric" maxLength={30} autoComplete="off" />
          {error("bank_account_number")}
        </label>
        <label className={label}>IFSC
          <input {...of("bank_ifsc")} maxLength={20} placeholder="e.g. SBIN0001234" autoComplete="off" className={`${field} uppercase placeholder:normal-case`} />
          {error("bank_ifsc")}
        </label>
      </FormSection>

      <SubmitBar message={state.message} ok={state.status === "ok"} pending={pending} idle="Save profile" busy="Saving…" />
    </form>
  );
}
