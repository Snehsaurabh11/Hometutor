// Indian mobile number as 10 digits, or null. Keeps only the digits, because numbers pasted from
// WhatsApp or contacts bring spaces, brackets and invisible characters, then drops +91, 91 or 0.
export function cleanMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
