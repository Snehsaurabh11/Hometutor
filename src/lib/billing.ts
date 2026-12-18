// Service charge rules from the Tutor T&C. Rates live in the database (service_charge_rules)
// so the admin can change them; this file only does the arithmetic.

export const TUITION_TYPES = ["home_long", "home_short", "online_one", "online_group", "homework"] as const;
export type TuitionType = (typeof TUITION_TYPES)[number];

export const tuitionTypeLabel: Record<TuitionType, string> = {
  home_long: "Home tuition · long term",
  home_short: "Home tuition · short term / crash course",
  online_one: "Online · one to one",
  online_group: "Online · group",
  homework: "Homework help",
};

export type Rule = { first_month_pct: number | null; later_month_pct: number | null };

export type Bill = { pct: number; serviceCharge: number; fine: number; tutorPayout: number };

// Month 1 uses the first-month rate, later months the later rate. Returns null when the
// rate isn't set (e.g. group classes) or a short course is billed a second time.
// The fine can't take the tutor's payout below zero.
export function computeBill(fee: number, monthNumber: number, rule: Rule, fine = 0): Bill | null {
  if (!Number.isInteger(fee) || fee <= 0 || !Number.isInteger(monthNumber) || monthNumber < 1) return null;
  const pct = monthNumber === 1 ? rule.first_month_pct : rule.later_month_pct;
  if (pct === null || pct === undefined) return null;
  const serviceCharge = Math.round((fee * Number(pct)) / 100);
  const safeFine = Math.min(Math.max(0, Math.round(fine)), fee - serviceCharge);
  return { pct: Number(pct), serviceCharge, fine: safeFine, tutorPayout: fee - serviceCharge - safeFine };
}

// One fee as a parent sees it (from my_fees(): no service charge or tutor payout).
export type ParentFee = { id: number; tuition_id: number; student_label: string; period_label: string; month_number: number; fee: number; parent_paid_on: string | null };

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

// Hourly tuitions: one class costs rate × hours (same rounding as the database); a month is 52/12 weeks of classes.
export const classFee = (rate: number, hours: number) => Math.round(rate * hours);
export const monthlyFromHourly = (rate: number, hours: number, daysPerWeek: number) => Math.round((rate * hours * daysPerWeek * 52) / 12);

// A fee as the dashboards show it: per hour when set, otherwise an older monthly (or short-course) fee.
export const feeText = (hourly: number | null | undefined, monthly: number | null | undefined, shortCourse = false) =>
  hourly ? `${inr(hourly)} per hour` : monthly ? `${inr(monthly)} ${shortCourse ? "in total" : "per month"}` : null;
