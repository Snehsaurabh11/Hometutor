import { MAX_UPLOAD_BYTES, type DocType } from "@/lib/files";
import { jpgPdf, type Jpg } from "@/lib/jpgPdf";

// Longest side in pixels and JPG quality, best first. The last step still leaves small print readable.
const steps = (type: DocType) => (type === "photo" ? [[600, 0.7]] : [[1400, 0.6], [1200, 0.45], [1000, 0.4]]) as [number, number][];

const toJpg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", quality));

async function shrinkPicture(file: File, type: DocType) {
  const picture = await createImageBitmap(file);
  for (const [px, quality] of steps(type)) {
    const scale = Math.min(1, px / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // see-through PNGs would turn black as JPG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const small = await toJpg(canvas, quality);
    if (small.size <= MAX_UPLOAD_BYTES) return small;
  }
}

// Redraws each page as a picture and puts the pictures in a new PDF.
async function shrinkPdf(file: File, type: DocType) {
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = getDocument({ data: await file.arrayBuffer() });
  try {
    const pdf = await task.promise;
    for (const [px, quality] of steps(type)) {
      const pages: Jpg[] = [];
      let total = 0;
      for (let n = 1; n <= pdf.numPages && total <= MAX_UPLOAD_BYTES; n++) {
        const page = await pdf.getPage(n);
        const full = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: px / Math.max(full.width, full.height) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const bytes = new Uint8Array(await (await toJpg(canvas, quality)).arrayBuffer());
        pages.push({ bytes, width: canvas.width, height: canvas.height });
        total += bytes.length;
      }
      const small = new Blob([jpgPdf(pages)], { type: "application/pdf" });
      if (pages.length === pdf.numPages && small.size <= MAX_UPLOAD_BYTES) return small;
    }
  } finally {
    await task.destroy();
  }
}

// Makes a file small on the tutor's own device, so the big original is never sent or stored.
// Returns null when it can't be brought under the limit (a locked or broken file, or far too many pages).
export async function shrink(file: File, type: DocType): Promise<Blob | null> {
  const fits = file.size <= MAX_UPLOAD_BYTES;
  const isPdf = file.type === "application/pdf";
  if (isPdf && fits) return file; // already small, and its text stays sharp
  try {
    const small = await (isPdf ? shrinkPdf : shrinkPicture)(file, type);
    if (small && small.size < file.size) return small;
  } catch (e) {
    console.warn("could not shrink the file:", e);
  }
  return fits ? file : null;
}
