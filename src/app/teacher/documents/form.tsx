"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { uploadDocument } from "@/app/teacher/actions";
import { btn, label } from "@/components/admin/ui";
import type { DocType } from "@/lib/files";
import { shrink } from "@/lib/shrink";

function UploadButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={`${btn} disabled:opacity-70 sm:self-start`}>{pending ? "Uploading, please wait…" : "Upload"}</button>;
}

export function DocumentForm({ type, more }: { type: DocType; more: boolean }) {
  const [error, setError] = useState("");

  async function upload(fd: FormData) {
    setError("");
    const file = fd.get("file");
    if (!(file instanceof File)) return;
    const small = await shrink(file, type);
    if (!small) return setError("We couldn't make this file small enough. If it has a password or many pages, please take a photo of the main page and upload that.");
    fd.set("file", small, "file");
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
          className="w-full rounded-xl border-2 border-dashed border-line-strong p-3 text-base font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2.5 file:font-bold file:text-night"
        />
      </label>
      {error && <p role="alert" className="text-base font-bold text-[#A32015]">{error}</p>}
      <UploadButton />
    </form>
  );
}
