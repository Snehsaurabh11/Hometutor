import assert from "node:assert/strict";
import { test } from "node:test";
import { checkTutorProfile, timeRange } from "./tutorProfile.ts";

test("wrong minor details don't stop the rest from saving", () => {
  const { save, errors } = checkTutorProfile({ full_name: "Asha Verma", subjects: "Maths", upi_id: "9876543210", bank_ifsc: "abc", reference_phone: "12" });
  assert.equal(save.full_name, "Asha Verma");
  assert.equal(save.subjects, "Maths");
  assert.deepEqual(Object.keys(errors).sort(), ["bank_ifsc", "reference_phone", "upi_id"]);
  // Left out, not emptied: the value saved earlier must survive.
  for (const k of ["upi_id", "bank_ifsc", "reference_phone"]) assert.ok(!(k in save));
});

test("an empty name is refused but doesn't erase the saved one", () => {
  const { save, errors } = checkTutorProfile({});
  assert.ok(errors.full_name && !("full_name" in save));
  assert.equal(Object.keys(errors).length, 1);
});

test("tidies the way people type", () => {
  const { save, errors } = checkTutorProfile({
    full_name: "Asha Verma", phone: "+91 98765 43210", experience_years: "4 years", hourly_fee: "₹1,500/hr", upi_phone: "098765-43210",
    upi_id: " asha @okaxis", bank_ifsc: "sbin 0001234", bank_account_number: "1234 5678 9012",
  });
  assert.deepEqual(errors, {});
  assert.deepEqual(
    [save.phone, save.experience_years, save.hourly_fee, save.upi_phone, save.upi_id, save.bank_ifsc, save.bank_account_number],
    ["9876543210", 4, 1500, "9876543210", "asha@okaxis", "SBIN0001234", "123456789012"],
  );
});

test("a fee range or a monthly amount is not guessed at", () => {
  for (const hourly_fee of ["300-500", "15000", "0", "free"]) assert.ok(checkTutorProfile({ hourly_fee }).errors.hourly_fee, hourly_fee);
});

test("weekday and weekend times are checked as pairs", () => {
  const { save, errors } = checkTutorProfile({ weekday_from: "16:00", weekday_to: "20:30", weekend_from: "10:00" });
  assert.equal(save.weekday_to, "20:30");
  assert.ok(errors.weekend_from && !("weekend_from" in save));
  assert.ok(checkTutorProfile({ weekday_from: "18:00", weekday_to: "16:00" }).errors.weekday_from);
  assert.equal(checkTutorProfile({}).save.weekend_from, null);
  assert.equal(timeRange("16:30:00", "20:00:00"), "4:30 pm to 8 pm");
  assert.equal(timeRange("00:00", "12:00"), "12 am to 12 pm");
});
