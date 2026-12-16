// Uploaded documents are checked by their first bytes, not by the name or the browser's claim.

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // keep in step with the tutor-docs bucket limit

export const DOC_TYPES = {
  id_proof: "ID proof",
  marksheets: "Marksheet or certificate",
} as const;
export type DocType = keyof typeof DOC_TYPES;

// No longer asked for, but files uploaded earlier still need a name.
const OLD_DOC_TYPES: Record<string, string> = { address_current: "Address proof (current)", address_permanent: "Address proof (permanent)", photo: "Photograph" };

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
