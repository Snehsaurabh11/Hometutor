import { setTicketStatus } from "@/app/admin/actions";
import { Badge, btnGhost, card, Empty, name, Notice, PageTitle, TabLink, Tabs } from "@/components/admin/ui";
import { adminDb, formatDate, one } from "@/lib/admin";
import { ticketKind } from "@/lib/labels";
import { SubmitButton } from "@/components/SubmitButton";

export default async function AdminSupport({ searchParams }: PageProps<"/admin/support">) {
  const sp = await searchParams;
  const show = sp.show === "resolved" ? "resolved" : "open";
  const db = await adminDb();
  const { data: tickets } = await db
    .from("support_tickets")
    .select("id, created_at, kind, message, status, resolved_at, parent:profiles!support_tickets_parent_id_fkey(full_name, email, phone), tuition:tuitions(student_label, start_date)")
    .eq("status", show)
    .order("created_at", { ascending: show === "open" });

  return (
    <>
      <PageTitle title="Support" />
      <Notice sp={sp} />
      <Tabs>
        <TabLink href="/admin/support" active={show === "open"}>Open</TabLink>
        <TabLink href="/admin/support?show=resolved" active={show === "resolved"}>Resolved</TabLink>
      </Tabs>
      {!tickets?.length ? (
        <Empty>{show === "open" ? "No open messages from parents." : "Nothing resolved yet."}</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {tickets.map((t) => {
            const parent = one(t.parent as { full_name: string | null; email: string | null; phone: string | null }[] | null);
            const tuition = one(t.tuition as { student_label: string; start_date: string }[] | null);
            const inFirstWeek = tuition && Date.parse(t.created_at) - Date.parse(tuition.start_date) <= 7 * 86400000;
            return (
              <li key={t.id} className={`${card} flex flex-col gap-3`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={name}>{ticketKind[t.kind as keyof typeof ticketKind]}</p>
                    <p className="text-[17px] text-muted">
                      {parent?.full_name ?? parent?.email} {parent?.phone && <>· <a href={`tel:${parent.phone}`} className="text-primary">{parent.phone}</a></>} · {formatDate(t.created_at)}
                      {tuition && ` · ${tuition.student_label}`}
                    </p>
                  </div>
                  {t.kind === "replacement" && tuition && (
                    <Badge tone={inFirstWeek ? "green" : "amber"}>{inFirstWeek ? "Within the free first week" : "After the first week"}</Badge>
                  )}
                </div>
                <p className="text-[17px]">{t.message}</p>
                <form action={setTicketStatus}>
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="status" value={show === "open" ? "resolved" : "open"} />
                  <SubmitButton className={btnGhost} busy="Working…">{show === "open" ? "Mark resolved" : `Reopen (resolved ${formatDate(t.resolved_at)})`}</SubmitButton>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
