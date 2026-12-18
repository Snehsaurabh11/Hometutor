// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { classFee, computeBill, feeText, inr, monthlyFromHourly } from "./billing.ts";

const homeLong = { first_month_pct: 40, later_month_pct: 8 };
const homeShort = { first_month_pct: 25, later_month_pct: null };
const onlineOne = { first_month_pct: 50, later_month_pct: 15 };
const unset = { first_month_pct: null, later_month_pct: null };

test("home tuition, long term: 40% then 8%", () => {
  assert.deepEqual(computeBill(5000, 1, homeLong), { pct: 40, serviceCharge: 2000, fine: 0, tutorPayout: 3000 });
  assert.deepEqual(computeBill(5000, 2, homeLong), { pct: 8, serviceCharge: 400, fine: 0, tutorPayout: 4600 });
});

test("short course: 25% once, no second bill", () => {
  assert.equal(computeBill(8000, 1, homeShort)?.tutorPayout, 6000);
  assert.equal(computeBill(8000, 2, homeShort), null);
});

test("online one to one: 50% then 15%", () => {
  assert.equal(computeBill(3000, 1, onlineOne)?.serviceCharge, 1500);
  assert.equal(computeBill(3000, 3, onlineOne)?.serviceCharge, 450);
});

test("rate not set → no bill", () => {
  assert.equal(computeBill(3000, 1, unset), null);
});

test("40% notice fine is deducted but never below zero", () => {
  assert.equal(computeBill(5000, 2, homeLong, 2000)?.tutorPayout, 2600);
  assert.equal(computeBill(5000, 1, homeLong, 99999)?.tutorPayout, 0);
});

test("rounding and bad input", () => {
  assert.equal(computeBill(3333, 2, homeLong)?.serviceCharge, 267);
  assert.equal(computeBill(0, 1, homeLong), null);
  assert.equal(computeBill(5000, 0, homeLong), null);
});

test("hourly fee: one class and a month", () => {
  assert.equal(classFee(500, 1.5), 750);
  assert.equal(classFee(333, 1.5), 500); // 499.5 rounds up, like round() in Postgres
  assert.equal(monthlyFromHourly(500, 1.5, 3), 9750);
  assert.equal(monthlyFromHourly(400, 1, 5), 8667);
});

test("fee text prefers the hourly fee", () => {
  assert.equal(feeText(400, 6000), `${inr(400)} per hour`);
  assert.equal(feeText(null, 6000), `${inr(6000)} per month`);
  assert.equal(feeText(null, 6000, true), `${inr(6000)} in total`);
  assert.equal(feeText(null, null), null);
});
