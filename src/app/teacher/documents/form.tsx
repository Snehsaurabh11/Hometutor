"use client";

import { uploadDocument } from "@/app/teacher/actions";
import { btn, label } from "@/components/admin/ui";
import { maxBytes, SHRINK, type DocType } from "@/lib/files";

// Makes a picture smaller on the tutor's own device, so the big original is never sent or stored.
async function shrink(file: File, { px, quality }: { px: number; quality: number }): Promise<Blob> {
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, px / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // see-through PNGs would turn black as JPG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const small = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", quality));
    return small && small.size < file.size ? small : file;
  } catch {
    return file; // the server still checks its type and size
  }
}

export function DocumentForm({ type, more }: { type: DocType; more: boolean }) {
  const small = SHRINK[type];
  const willShrink = (f: File) => Boolean(small) && f.type.startsWith("image/");

  async function upload(fd: FormData) {
    const file = fd.get("file");
    if (small && file instanceof File && willShrink(file)) fd.set("file", await shrink(file, small), "file");
    const ready = fd.get("file");
    // A picture this browser can't open keeps its size; don't send one the server will refuse.
    if (ready instanceof File && ready.size > maxBytes(type)) return alert("This picture is too big and couldn't be made smaller. Please choose a JPG or take a new photo.");
    await uploadDocument(fd);
  }

  return (
    <form action={upload} className="mt-auto flex flex-col gap-3">
      <input type="hidden" name="doc_type" value={type} />
      <label className={label}>{more ? "Add another file" : "Choose a file or take a photo"}
        <input
          type="file"
          name="file"
          required
          accept={`${type === "photo" ? "" : "application/pdf,"}image/jpeg,image/png,image/webp`}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.setCustomValidity(f && !willShrink(f) && f.size > maxBytes(type) ? `This file is too big. Please choose one of up to ${maxBytes(type) / 1024 / 1024} MB.` : "");
            e.target.reportValidity();
          }}
          className="w-full rounded-xl border-2 border-dashed border-line-strong p-3 text-base font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2.5 file:font-bold file:text-night"
        />
      </label>
      <button type="submit" className={`${btn} sm:self-start`}>Upload</button>
    </form>
  );
}
