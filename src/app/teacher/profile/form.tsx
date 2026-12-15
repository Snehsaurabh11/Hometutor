"use client";

import { useActionState } from "react";
import { saveProfile, type TutorProfileState, type TutorProfileValues } from "@/app/teacher/actions";
import { Choice, field, FormSection, hint, label, SubmitBar } from "@/components/FormSection";

export function TutorProfileForm({ initial }: { initial: TutorProfileValues }) {
  const [state, action, pending] = useActionState<TutorProfileState, FormData>(saveProfile, { status: "idle", message: "" });
  const v = state.values ?? initial;

  return (
    // The key re-creates the form after each save, so it keeps what the tutor typed.
    <form key={JSON.stringify(v)} action={action} className="flex flex-col gap-6">
      <FormSection icon="user" title="About you" text="Parents see your name, qualification and experience.">
        <label className={label}>Full name
          <input name="full_name" required minLength={2} maxLength={80} defaultValue={v.full_name ?? ""} autoComplete="name" className={field} />
        </label>
        <label className={label}>Mobile number
          <input name="phone" type="tel" inputMode="tel" maxLength={30} defaultValue={v.phone ?? ""} autoComplete="tel-national" placeholder="e.g. 98765 43210" className={field} />
          <span className={hint}>We may send updates about your tuitions to this number on WhatsApp.</span>
        </label>
        <label className={label}>Highest qualification
          <input name="qualification" maxLength={200} defaultValue={v.qualification ?? ""} placeholder="e.g. M.Sc. Physics, Delhi University" className={field} />
        </label>
        <label className={label}>Years of teaching experience
          <input name="experience_years" type="number" min={0} max={60} defaultValue={v.experience_years ?? ""} placeholder="e.g. 4" className={field} />
        </label>
        <label className={label}>Gender
          <select name="gender" defaultValue={v.gender ?? ""} className={field}>
            <option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
          </select>
          <span className={hint}>Some parents ask for a female or male tutor.</span>
        </label>
      </FormSection>

      <FormSection icon="book" title="What and where you teach" text="We use this to match you with the right students.">
        <label className={`${label} sm:col-span-2`}>Subjects
          <input name="subjects" maxLength={300} defaultValue={v.subjects ?? ""} placeholder="e.g. Maths, Physics, Chemistry" className={field} />
        </label>
        <label className={label}>Classes / exams
          <input name="classes" maxLength={200} defaultValue={v.classes ?? ""} placeholder="e.g. Class 9–12, IIT-JEE" className={field} />
        </label>
        <label className={label}>Areas you can travel to
          <input name="areas" maxLength={300} defaultValue={v.areas ?? ""} placeholder="e.g. Dwarka, Janakpuri, Uttam Nagar" className={field} />
        </label>
        <fieldset className="min-w-0 sm:col-span-2">
          <legend className="mb-2 text-sm font-semibold">I can teach</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Choice type="checkbox" name="teaches_home" defaultChecked={v.teaches_home ?? true} title="At the student's home" text="You travel to the areas above" />
            <Choice type="checkbox" name="teaches_online" defaultChecked={v.teaches_online ?? false} title="Online" text="Live classes from anywhere" />
          </div>
        </fieldset>
        <label className={label}>Availability
          <input name="availability" maxLength={200} defaultValue={v.availability ?? ""} placeholder="e.g. Weekdays after 4 pm, weekends" className={field} />
        </label>
        <label className={label}>Expected fee (₹ per month)
          <input name="expected_fee" type="number" min={0} max={1000000} defaultValue={v.expected_fee ?? ""} placeholder="e.g. 5000" className={field} />
        </label>
      </FormSection>

      <FormSection icon="phone" title="Reference" text="One friend or family member we can call, as the terms ask.">
        <label className={label}>Name
          <input name="reference_name" maxLength={80} defaultValue={v.reference_name ?? ""} className={field} />
        </label>
        <label className={label}>Mobile number
          <input name="reference_phone" type="tel" inputMode="tel" maxLength={30} defaultValue={v.reference_phone ?? ""} className={field} />
        </label>
      </FormSection>

      <FormSection icon="wallet" title="Payout details" text="Where we send your fees. Only you and our admins can see these. Fill in UPI, bank, or both.">
        <label className={`${label} sm:col-span-2`}>UPI ID (Google Pay, PhonePe, Paytm)
          <input name="upi_id" maxLength={320} defaultValue={v.upi_id ?? ""} placeholder="name@okaxis" autoComplete="off" className={field} />
        </label>
        <label className={`${label} sm:col-span-2`}>Account holder name
          <input name="bank_account_name" maxLength={100} defaultValue={v.bank_account_name ?? ""} autoComplete="off" className={field} />
        </label>
        <label className={label}>Account number
          <input name="bank_account_number" inputMode="numeric" maxLength={30} defaultValue={v.bank_account_number ?? ""} autoComplete="off" className={field} />
        </label>
        <label className={label}>IFSC
          <input name="bank_ifsc" maxLength={20} defaultValue={v.bank_ifsc ?? ""} placeholder="e.g. SBIN0001234" autoComplete="off" className={`${field} uppercase placeholder:normal-case`} />
        </label>
      </FormSection>

      <SubmitBar message={state.message} ok={state.status === "ok"} pending={pending} idle="Save profile" busy="Saving…" />
    </form>
  );
}
