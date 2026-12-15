import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { notify } from "./notify.ts";

const KEYS = ["RESEND_API_KEY", "EMAIL_FROM", "WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_TEMPLATE"];
const realFetch = globalThis.fetch;
const realError = console.error;
let calls: { url: string; body: Record<string, unknown> }[];

beforeEach(() => {
  calls = [];
  for (const k of KEYS) process.env[k] = "test";
  globalThis.fetch = (async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    return new Response("{}");
  }) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
  for (const k of KEYS) delete process.env[k];
});

const to = { name: "Asha", email: "asha@example.com", phone: "9000000000" };
const msg = { subject: "New\r\nBcc: x@example.com", text: "Line one\n\nline two", path: "/parent" };

test("sends both channels, with line breaks removed from user text", async () => {
  await notify(to, msg);
  const email = calls.find((c) => c.url.includes("resend"))!;
  const wa = calls.find((c) => c.url.includes("graph.facebook"))!;
  assert.equal(email.body.subject, "New Bcc: x@example.com");
  assert.equal(wa.body.to, "919000000000");
  const { components } = wa.body.template as { components: { parameters: { text: string }[] }[] };
  assert.deepEqual(components[0].parameters.map((p) => p.text), ["Asha", "Line one line two"]);
});

test("skips a channel with no keys or no address", async () => {
  delete process.env.RESEND_API_KEY;
  await notify(to, msg);
  await notify({ ...to, phone: null }, msg);
  await notify(null, msg);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /graph\.facebook/);
});

test("a failed send never throws, and the log has no personal details", async () => {
  const logs: unknown[] = [];
  console.error = (...a) => logs.push(...a);
  globalThis.fetch = (async (url) => {
    if (String(url).includes("resend")) throw new Error("asha@example.com");
    return Response.json({ error: { code: 131030, message: "9000000000" } }, { status: 400 });
  }) as typeof fetch;
  await notify(to, msg);
  assert.ok(logs.includes(131030));
  assert.doesNotMatch(logs.join(" "), /asha@|9000000000/);
});
