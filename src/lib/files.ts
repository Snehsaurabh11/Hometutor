// Uploaded documents are checked by their first bytes, not by the name or the browser's claim.

export const MAX_UPLOAD_BYTES = 1024 * 1024; // pictures end up far below this; it mainly limits PDFs, which are not made smaller

export const DOC_TYPES = {
  id_proof: "ID proof",
  address_current: "Address proof",
  marksheets: "Marksheet or certificate",
  photo: "Photograph",
} as const;
export type DocType = keyof typeof DOC_TYPES;

// Pictures are made smaller before upload, to save storage: longest side in pixels and JPG quality.
export const shrinkTo = (type: DocType) =>
  type === "photo" ? { px: 600, quality: 0.7 } : { px: 1400, quality: 0.6 }; // small print must stay readable

// No longer asked for, but files uploaded earlier still need a name.
const OLD_DOC_TYPES: Record<string, string> = { address_permanent: "Address proof (permanent)" };

// "id_proof-1712345678901.pdf" → "id_proof"
export const docType = (fileName: string) => fileName.replace(/-\d+\.\w+$/, "");
export const docLabel = (fileName: string) => ({ ...OLD_DOC_TYPES, ...DOC_TYPES })[docType(fileName)] ?? "File";
export const hasAllDocs = (fileNames: string[]) => Object.keys(DOC_TYPES).every((t) => fileNames.some((f) => docType(f) === t));

type Kind = { mime: string; ext: string };

export function sniffFileType(bytes: Uint8Array): Kind | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return { mime: "application/pdf", ext: "pdf" }; // %PDF-
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", ext: "jpg" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { mime: "image/png", ext: "png" };
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
    return { mime: "image/webp", ext: "webp" }; // RIFF....WEBP
  return null;
}
