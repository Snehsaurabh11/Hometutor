// Writes a PDF with one JPG per page, each as wide as an A4 sheet.
export type Jpg = { bytes: Uint8Array; width: number; height: number };

export function jpgPdf(pages: Jpg[]): Uint8Array<ArrayBuffer> {
  const parts: Uint8Array[] = [];
  const starts: number[] = [];
  let size = 0;
  const add = (x: string | Uint8Array) => {
    const bytes = typeof x === "string" ? new TextEncoder().encode(x) : x;
    parts.push(bytes);
    size += bytes.length;
  };
  const object = (dict: string, stream?: Uint8Array) => {
    starts.push(size);
    add(`${starts.length} 0 obj\n${dict}\n`);
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
  };

  add("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  // Each page takes three objects, starting at number 3: the page, what to draw, the picture.
  object(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  pages.forEach(({ bytes, width, height }, i) => {
    const n = 3 + i * 3;
    const h = Math.round((595 * height) / width);
    const draw = new TextEncoder().encode(`595 0 0 ${h} 0 0 cm /P Do`);
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 ${h}] /Contents ${n + 1} 0 R /Resources << /XObject << /P ${n + 2} 0 R >> >> >>`);
    object(`<< /Length ${draw.length} >>`, draw);
    object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes);
  });
  const table = size;
  add(`xref\n0 ${starts.length + 1}\n0000000000 65535 f \n${starts.map((s) => `${String(s).padStart(10, "0")} 00000 n \n`).join("")}`);
  add(`trailer\n<< /Size ${starts.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);

  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
