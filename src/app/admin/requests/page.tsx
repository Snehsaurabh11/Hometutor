import Link from "next/link";
import { Badge, btnGhost, Empty, PageTitle, Table, TabLink, Tabs, Td, textLink } from "@/components/admin/ui";
import { adminDb, formatDate, one } from "@/lib/admin";
import { requestStatus } from "@/lib/labels";

export default async function RequestsPage({ searchParams }: PageProps<"/admin/requests">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in requestStatus ? sp.status : "open";
  const db = await adminDb();

  let q = db
    .from("tutor_requests")
    .select("id, created_at, parent_name, phone, need, area, status, assigned_tutor:profiles!tutor_requests_assigned_tutor_id_fkey(full_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  q = status === "open" ? q.not("status", "in", "(closed,cancelled)") : q.eq("status", status);
  const { data: rows } = await q;

  return (
    <>
      <PageTitle title="Requests" />
      <Tabs>
        <TabLink href="/admin/requests" active={status === "open"}>Open</TabLink>
        {Object.entries(requestStatus).map(([k, v]) => (
          <TabLink key={k} href={`/admin/requests?status=${k}`} active={status === k}>{v.label}</TabLink>
        ))}
      </Tabs>
      {!rows?.length ? (
        <Empty>No requests here yet. Requests from the website form appear here.</Empty>
      ) : (
        <Table head={["No.", "Details", "Parent", "Needs", "Area", "Tutor", "Status", "Received"]}>
          {rows.map((r) => {
            const s = requestStatus[r.status as keyof typeof requestStatus];
            const tutor = one(r.assigned_tutor as { full_name: string | null }[] | null)?.full_name;
            return (
              <tr key={r.id}>
                <Td head="No."><strong>{r.id}</strong></Td>
                <Td head="Details"><Link href={`/admin/requests/${r.id}`} aria-label={`View request ${r.id}`} className={btnGhost}>View</Link></Td>
                <Td head="Parent"><strong>{r.parent_name}</strong><br /><a href={`tel:${r.phone}`} className={textLink}>{r.phone}</a></Td>
                <Td head="Needs">{r.need}</Td>
                <Td head="Area">{r.area}</Td>
                <Td head="Tutor">{tutor ?? <span className="text-muted">Not assigned</span>}</Td>
                <Td head="Status"><Badge tone={s.tone}>{s.label}</Badge></Td>
                <Td head="Received">{formatDate(r.created_at)}</Td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
