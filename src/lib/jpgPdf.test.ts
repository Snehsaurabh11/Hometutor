import { test } from "node:test";
import assert from "node:assert/strict";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { jpgPdf } from "./jpgPdf.ts";

test("a real PDF reader opens the file and finds every page", async () => {
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const data = jpgPdf([{ bytes, width: 1000, height: 1400 }, { bytes, width: 1400, height: 700 }]);
  const text = new TextDecoder("latin1").decode(data);
  for (const m of text.matchAll(/^(\d{10}) 00000 n /gm)) assert.match(text.slice(Number(m[1])), /^\d+ 0 obj/);
  const pdf = await getDocument({ data, stopAtErrors: true, verbosity: 0 }).promise;
  assert.equal(pdf.numPages, 2);
  assert.deepEqual((await pdf.getPage(1)).view, [0, 0, 595, 833]);
  assert.deepEqual((await pdf.getPage(2)).view, [0, 0, 595, 298]);
});
