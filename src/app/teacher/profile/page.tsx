import { saveProfile } from "@/app/teacher/actions";
import { btn, card, input, Notice, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const label = "flex flex-col gap-1.5 text-sm font-semibold";
const hint = "text-xs font-normal text-muted";

export default async function ProfilePage({ searchParams }: PageProps<"/teacher/profile">) {
  const sp = await searchParams;
  const user = await requireRole("teacher");
  const db = await createClient();
  const [{ data: me }, { data: p }] = await Promise.all([
    db.from("profiles").select("full_name, phone").eq("id", user.id).single(),
    db.from("tutor_profiles").select("*").eq("tutor_id", user.id).maybeSingle(),
  ]);

  return (
    <>
      <PageTitle title="My profile" />
      <Notice sp={sp} />
      <form action={saveProfile} className="flex flex-col gap-6">
        <section className={`${card} grid gap-4 sm:grid-cols-2`}>
          <h2 className="text-xl font-bold sm:col-span-2">About you</h2>
          <label className={label}>Full name
            <input name="full_name" required minLength={2} maxLength={80} defaultValue={me?.full_name ?? ""} autoComplete="name" className={input} />
          </label>
          <label className={label}>Mobile number
            <input name="phone" type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} defaultValue={me?.phone ?? ""} autoComplete="tel-national" className={input} />
            <span className={hint}>10 digits, without +91. We may send updates about your tuitions to this number on WhatsApp.</span>
          </label>
          <label className={label}>Gender
            <select name="gender" defaultValue={p?.gender ?? ""} className={input}>
              <option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
            </select>
            <span className={hint}>Some parents ask for a female or male tutor.</span>
          </label>
          <label className={label}>Highest qualification
            <input name="qualification" maxLength={200} defaultValue={p?.qualification ?? ""} placeholder="e.g. M.Sc. Physics, Delhi University" className={input} />
          </label>
          <label className={label}>Years of teaching experience
            <input name="experience_years" type="number" min={0} max={60} defaultValue={p?.experience_years ?? ""} className={input} />
          </label>
        </section>

        <section className={`${card} grid gap-4 sm:grid-cols-2`}>
          <h2 className="text-xl font-bold sm:col-span-2">What and where you teach</h2>
          <label className={`${label} sm:col-span-2`}>Subjects
            <input name="subjects" maxLength={300} defaultValue={p?.subjects ?? ""} placeholder="e.g. Maths, Physics, Chemistry" className={input} />
          </label>
          <label className={label}>Classes / exams
            <input name="classes" maxLength={200} defaultValue={p?.classes ?? ""} placeholder="e.g. Class 9–12, IIT-JEE" className={input} />
          </label>
          <label className={label}>Areas you can travel to
            <input name="areas" maxLength={300} defaultValue={p?.areas ?? ""} placeholder="e.g. Dwarka, Janakpuri, Uttam Nagar" className={input} />
          </label>
          <fieldset className="flex flex-wrap gap-5 text-sm font-semibold sm:col-span-2">
            <legend className="mb-2">I can teach</legend>
            <label className="flex items-center gap-2"><input type="checkbox" name="teaches_home" defaultChecked={p?.teaches_home ?? true} className="h-5 w-5 accent-primary" />At the student&apos;s home</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="teaches_online" defaultChecked={p?.teaches_online ?? false} className="h-5 w-5 accent-primary" />Online</label>
          </fieldset>
          <label className={label}>Availability
            <input name="availability" maxLength={200} defaultValue={p?.availability ?? ""} placeholder="e.g. Weekdays after 4 pm, weekends" className={input} />
          </label>
          <label className={label}>Expected fee (₹ per month)
            <input name="expected_fee" type="number" min={0} max={1000000} defaultValue={p?.expected_fee ?? ""} className={input} />
          </label>
        </section>

        <section className={`${card} grid gap-4 sm:grid-cols-2`}>
          <h2 className="text-xl font-bold sm:col-span-2">Reference</h2>
          <p className="text-sm text-muted sm:col-span-2">One friend or family member we can call, as the terms ask.</p>
          <label className={label}>Name
            <input name="reference_name" maxLength={80} defaultValue={p?.reference_name ?? ""} className={input} />
          </label>
          <label className={label}>Mobile number
            <input name="reference_phone" type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} defaultValue={p?.reference_phone ?? ""} className={input} />
          </label>
        </section>

        <section className={`${card} grid gap-4 sm:grid-cols-2`}>
          <div className="sm:col-span-2">
            <h2 className="text-xl font-bold">Payout details</h2>
            <p className="text-sm text-muted">Where we send your fees. Only you and HomeTutorsWorld admins can see these. Fill in UPI, bank, or both.</p>
          </div>
          <label className={`${label} sm:col-span-2`}>UPI ID (Google Pay, PhonePe, Paytm)
            <input name="upi_id" maxLength={320} defaultValue={p?.upi_id ?? ""} placeholder="name@okaxis" autoComplete="off" className={input} />
          </label>
          <label className={label}>Account holder name
            <input name="bank_account_name" maxLength={100} defaultValue={p?.bank_account_name ?? ""} autoComplete="off" className={input} />
          </label>
          <label className={label}>Account number
            <input name="bank_account_number" inputMode="numeric" pattern="[0-9]{9,18}" maxLength={18} defaultValue={p?.bank_account_number ?? ""} autoComplete="off" className={input} />
          </label>
          <label className={label}>IFSC
            <input name="bank_ifsc" maxLength={11} pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}" defaultValue={p?.bank_ifsc ?? ""} placeholder="e.g. SBIN0001234" autoComplete="off" className={`${input} uppercase`} />
          </label>
        </section>

        <div><button type="submit" className={btn}>Save profile</button></div>
      </form>
    </>
  );
}
