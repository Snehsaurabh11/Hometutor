// Checks the tutor profile form one field at a time, so one wrong detail never stops the others from saving.
import { cleanMobile } from "./phone.ts";

const MOBILE_HELP = "a 10-digit Indian mobile number that starts with 6, 7, 8 or 9";

const text = (max: number) => (v: string) => {
  if (v.length > max) throw new Error(`Please keep this under ${max} characters.`);
  return v || null;
};
const mobile = (v: string) => {
  if (!v) return null;
  const n = cleanMobile(v);
  if (!n) throw new Error(`This should be ${MOBILE_HELP}.`);
  return n;
};
// Takes the number out of answers like "₹500/hr" or "4 years", but not out of ranges like "300-500".
const number = (min: number, max: number, help: string) => (v: string) => {
  if (!v) return null;
  const found = v.replace(/,/g, "").match(/\d+(\.\d+)?/g);
  const n = found?.length === 1 ? Math.floor(Number(found[0])) : NaN;
  if (!(n >= min && n <= max)) throw new Error(help);
  return n;
};
const match = (re: RegExp, help: string, tidy: (v: string) => string) => (v: string) => {
  const t = tidy(v);
  if (t && !re.test(t)) throw new Error(help);
  return t || null;
};

const rules = {
  full_name: (v: string) => {
    if (v.length < 2) throw new Error("Please enter your full name.");
    return text(80)(v);
  },
  phone: mobile,
  gender: (v: string) => (["female", "male", "other"].includes(v) ? v : null),
  qualification: text(200),
  experience_years: number(0, 60, "Please enter one number from 0 to 60, like 4."),
  subjects: text(300),
  classes: text(200),
  areas: text(300),
  hourly_fee: number(1, 10000, "Please enter the fee for one hour as one number, like 400."),
  reference_name: text(80),
  reference_phone: mobile,
  upi_id: match(/^[A-Za-z0-9._-]{2,255}@[A-Za-z]{2,64}$/, "This should look like name@okaxis. Put a mobile number in the UPI mobile number box.", (v) => v.replace(/\s/g, "")),
  upi_phone: mobile,
  bank_account_name: text(100),
  bank_account_number: match(/^\d{9,18}$/, "This should be 9 to 18 digits.", (v) => v.replace(/[\s-]/g, "")),
  bank_ifsc: match(/^[A-Z]{4}0[A-Z0-9]{6}$/, "This should be 11 characters, like SBIN0001234 (the fifth is a zero).", (v) => v.replace(/\s/g, "").toUpperCase()),
};

const TIMES = ["weekday", "weekend"] as const;
export const PROFILE_FIELDS = [...(Object.keys(rules) as (keyof typeof rules)[]), "weekday_from", "weekday_to", "weekend_from", "weekend_to"] as const;
export type ProfileField = (typeof PROFILE_FIELDS)[number];
export type ProfileErrors = Partial<Record<ProfileField, string>>;

// `save` holds only the valid fields; a field with an error is left out, so its saved value stays.
export function checkTutorProfile(values: Partial<Record<ProfileField, string>>) {
  const save: Partial<Record<ProfileField, string | number | null>> = {};
  const errors: ProfileErrors = {};
  for (const [k, rule] of Object.entries(rules) as [keyof typeof rules, (v: string) => string | number | null][]) {
    try {
      save[k] = rule((values[k] ?? "").trim());
    } catch (e) {
      errors[k] = (e as Error).message;
    }
  }
  for (const day of TIMES) {
    const [from, to] = [values[`${day}_from`] ?? "", values[`${day}_to`] ?? ""].map((t) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : ""));
    if (Boolean(from) !== Boolean(to)) errors[`${day}_from`] = "Please choose both a start and an end time.";
    else if (from && from >= to) errors[`${day}_from`] = "The end time should be later than the start time.";
    else Object.assign(save, { [`${day}_from`]: from || null, [`${day}_to`]: to || null });
  }
  return { save, errors };
}

// "16:30" or "16:30:00" → "4:30 pm"
export function timeLabel(t: string) {
  const [h, m] = t.split(":");
  return `${Number(h) % 12 || 12}${m === "00" ? "" : `:${m}`} ${Number(h) < 12 ? "am" : "pm"}`;
}
export const timeRange = (from?: string | null, to?: string | null) => (from && to ? `${timeLabel(from)} to ${timeLabel(to)}` : null);
