// Run: npm test. The code maths of the attendance Edge Function (the full flow is tested against Postgres, see docs/attendance.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { codeHash, newCode, open, seal } from "../../supabase/functions/attendance/handler.ts";

const secret = "s".repeat(48);

test("codes are 6 digits", () => {
  for (let i = 0; i < 200; i++) assert.match(newCode(), /^\d{6}$/);
});

test("hash depends on the class and the secret, never shows the code", async () => {
  const h = await codeHash(secret, 1, "123456");
  assert.equal(h, await codeHash(secret, 1, "123456"));
  assert.notEqual(h, await codeHash(secret, 2, "123456"));
  assert.notEqual(h, await codeHash("t".repeat(48), 1, "123456"));
  assert.ok(!h.includes("123456"));
});

test("sealed code opens only for its own class", async () => {
  const box = await seal(secret, 7, "654321");
  assert.ok(!box.includes("654321"));
  assert.equal(await open(secret, 7, box), "654321");
  await assert.rejects(open(secret, 8, box));
});
