import { test } from "node:test";
import assert from "node:assert/strict";
import { hasAllDocs, sniffFileType } from "./files.ts";

const b = (...xs: number[]) => new Uint8Array([...xs, ...new Array(16).fill(0)]);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

test("recognises allowed document types", () => {
  assert.equal(sniffFileType(b(...ascii("%PDF-1.7")))?.mime, "application/pdf");
  assert.equal(sniffFileType(b(0xff, 0xd8, 0xff, 0xe0))?.ext, "jpg");
  assert.equal(sniffFileType(b(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))?.ext, "png");
  assert.equal(sniffFileType(b(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")))?.ext, "webp");
});

test("rejects anything else, whatever it is called", () => {
  assert.equal(sniffFileType(b(...ascii("<html>"))), null);
  assert.equal(sniffFileType(b(...ascii("MZ"))), null); // Windows program
  assert.equal(sniffFileType(b(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WAVE"))), null);
  assert.equal(sniffFileType(new Uint8Array(0)), null);
});

test("a tutor is complete only with all four documents, and earlier uploads count", () => {
  const four = ["id_proof-1.pdf", "address_current-1.jpg", "marksheets-1.pdf", "photo-1.jpg"];
  assert.equal(hasAllDocs(four), true);
  for (const missing of four) assert.equal(hasAllDocs(four.filter((f) => f !== missing)), false);
});
