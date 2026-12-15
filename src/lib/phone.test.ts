import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanMobile } from "./phone.ts";

test("accepts the ways people write a mobile number", () => {
  for (const v of ["9876543210", "+91 98765 43210", "+91-9876543210", "09876543210", "919876543210", "(987) 654-3210", "‪+91 98765 43210‬"]) {
    assert.equal(cleanMobile(v), "9876543210", JSON.stringify(v));
  }
  assert.equal(cleanMobile("9198765432"), "9198765432"); // a real number that starts with 91
});

test("refuses anything else", () => {
  for (const v of ["", "1234567890", "987654321", "98765432101", "+1 9876543210", "phone"]) assert.equal(cleanMobile(v), null, v);
});
