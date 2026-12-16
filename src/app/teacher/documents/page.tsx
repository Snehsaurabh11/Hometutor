import { deleteDocument, uploadDocument } from "@/app/teacher/actions";
import { Badge, btn, card, h2, label, Notice, PageTitle, textLink } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { DOC_TYPES, docLabel, docType } from "@/lib/files";
import { createClient } from "@/lib/supabase/server";

const help = {
  id_proof: "For example Aadhaar card, voter ID, driving licence or passport.",
  marksheets: "Your highest class or degree. Upload more than one if you like.",
} as const;

type File = { path: string; name: string; date: string; url?: string | null };

function Files({ files }: { files: File[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {files.map((f) => (
        <li key={f.path} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 rounded-xl bg-lavender px-4 py-2 text-[17px]">
          {f.url ? <a href={f.url} target="_blank" rel="noopener noreferrer" className={`${textLink} py-2`}>View {docLabel(f.name)}, {f.date}</a> : <span>{docLabel(f.name)}, {f.date}</span>}
          <form action={deleteDocument}>
            <input type="hidden" name="name" value={f.path} />
            <button type="submit" className="py-2 text-base font-bold text-[#A32015] underline underline-offset-4">Delete</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default async function DocumentsPage({ searchParams }: PageProps<"/teacher/documents">) {
  const sp = await searchParams;
  const user = await requireRole("teacher");
  const db = await createClient();
  const { data } = await db.storage.from("tutor-docs").list(user.id, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  const paths = (data ?? []).map((f) => `${user.id}/${f.name}`);
  // Short-lived links: the bucket is private.
  const { data: links } = paths.length ? await db.storage.from("tutor-docs").createSignedUrls(paths, 600) : { data: [] };
  const files: File[] = (data ?? []).map((f, i) => ({
    path: paths[i],
    name: f.name,
    date: f.created_at ? new Date(f.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "uploaded",
    url: links?.find((l) => l.path === paths[i])?.signedUrl,
  }));
  const older = files.filter((f) => !(docType(f.name) in DOC_TYPES));

  return (
    <>
      <PageTitle title="Documents" />
      <Notice sp={sp} />
      <p className="text-[17px] leading-relaxed">
        We need two documents to verify you. PDF, JPG, PNG or WebP, up to 5 MB each. Only you and HomeTutorsWorld admins can see them.
      </p>
      <div className="grid gap-5 xl:grid-cols-2">
        {Object.entries(DOC_TYPES).map(([type, title]) => {
          const mine = files.filter((f) => docType(f.name) === type);
          return (
            <section key={type} className={`${card} flex min-w-0 flex-col gap-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className={h2}>{title}</h2>
                <Badge tone={mine.length ? "green" : "amber"}>{mine.length ? "Uploaded" : "Needed"}</Badge>
              </div>
              <p className="text-[17px] text-muted">{help[type as keyof typeof help]}</p>
              {mine.length > 0 && <Files files={mine} />}
              <form action={uploadDocument} className="mt-auto flex flex-col gap-3">
                <input type="hidden" name="doc_type" value={type} />
                <label className={label}>{mine.length ? "Add another file" : "Choose a file or take a photo"}
                  <input type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className="w-full rounded-xl border-2 border-dashed border-line-strong p-3 text-base font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2.5 file:font-bold file:text-night" />
                </label>
                <button type="submit" className={`${btn} sm:self-start`}>Upload</button>
              </form>
            </section>
          );
        })}
      </div>
      {older.length > 0 && (
        <section className={`${card} flex flex-col gap-4`}>
          <div>
            <h2 className={h2}>Uploaded earlier</h2>
            <p className="text-[17px] text-muted">We don&apos;t need these any more. You can keep or delete them.</p>
          </div>
          <Files files={older} />
        </section>
      )}
    </>
  );
}
