import Link from "next/link";
import { setReviewStatus } from "@/app/admin/actions";
import { Stars } from "@/components/Reviews";
import { Badge, btn, btnGhost, card, Empty, Notice, PageTitle, TabLink, Tabs, textLink } from "@/components/admin/ui";
import { adminDb, formatDate } from "@/lib/admin";
import { SubmitButton } from "@/components/SubmitButton";

const STATUS = {
  pending: { label: "Waiting", tone: "amber" },
  approved: { label: "On the website", tone: "green" },
  hidden: { label: "Hidden", tone: "grey" },
} as const;
type Status = keyof typeof STATUS;

export default async function ReviewsAdminPage({ searchParams }: PageProps<"/admin/reviews">) {
  const sp = await searchParams;
  const show: Status = sp.status === "approved" || sp.status === "hidden" ? sp.status : "pending";
  const db = await adminDb();
  const { data: rows } = await db
    .from("site_reviews")
    .select("id, created_at, rating, comment, status, parent_id, parent:profiles!site_reviews_parent_id_fkey(full_name, email)")
    .eq("status", show)
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <PageTitle title="Reviews" />
      <Notice sp={sp} />
      <p className="text-[17px]">
        Parents write these from their dashboard. A review shows on the <Link href="/reviews" className={textLink}>Reviews page</Link> only after you approve it, as their first name and initial.
      </p>
      <Tabs>
        {(Object.keys(STATUS) as Status[]).map((k) => (
          <TabLink key={k} href={k === "pending" ? "/admin/reviews" : `/admin/reviews?status=${k}`} active={show === k}>{STATUS[k].label}</TabLink>
        ))}
      </Tabs>
      {!rows?.length ? (
        <Empty>{show === "pending" ? "No reviews waiting. New ones from parents appear here." : "None here."}</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const parent = (Array.isArray(r.parent) ? r.parent[0] : r.parent) as { full_name: string | null; email: string | null } | null;
            return (
              <li key={r.id} className={`${card} flex flex-col gap-3`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Stars rating={r.rating} className="text-xl" />
                  <Badge tone={STATUS[r.status as Status].tone}>{STATUS[r.status as Status].label}</Badge>
                </div>
                <p className="text-[17px] leading-relaxed [overflow-wrap:anywhere]">{r.comment || <span className="text-muted">No words, stars only.</span>}</p>
                <p className="text-base text-muted">
                  <Link href={`/admin/parents/${r.parent_id}`} className={textLink}>{parent?.full_name ?? parent?.email ?? "Parent"}</Link> · {formatDate(r.created_at)}
                </p>
                <div className="flex flex-wrap gap-3">
                  {r.status !== "approved" && (
                    <form action={setReviewStatus}>
                      <input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="approved" />
                      <SubmitButton className={btn} busy="Working…">Approve and show</SubmitButton>
                    </form>
                  )}
                  {r.status !== "hidden" && (
                    <form action={setReviewStatus}>
                      <input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="hidden" />
                      <SubmitButton className={btnGhost} busy="Working…">{r.status === "approved" ? "Take it off the website" : "Hide"}</SubmitButton>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
