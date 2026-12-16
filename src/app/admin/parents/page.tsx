import Link from "next/link";
import { btnGhost, Empty, PageTitle, Table, Td, textLink } from "@/components/admin/ui";
import { adminDb, formatDate } from "@/lib/admin";

export default async function ParentsPage() {
  const db = await adminDb();
  const { data: parents } = await db
    .from("profiles")
    .select("id, full_name, email, phone, created_at, requests:tutor_requests!tutor_requests_parent_id_fkey(need, area)")
    .eq("role", "parent")
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "requests", ascending: false });

  return (
    <>
      <PageTitle title="Parents and students" />
      <p className="text-[17px]">Families with an account. Requests sent without an account are under <Link href="/admin/requests" className={textLink}>Requests</Link>.</p>
      {!parents?.length ? (
        <Empty>No parent accounts yet.</Empty>
      ) : (
        <Table head={["Parent", "Student needs", "Area", "Phone", "Joined", "Details"]}>
          {parents.map((p) => (
            <tr key={p.id}>
              <Td head="Parent"><strong>{p.full_name ?? p.email}</strong></Td>
              <Td head="Student needs">{p.requests[0]?.need ?? "No request yet"}{p.requests.length > 1 && <span className="text-muted"> and {p.requests.length - 1} more</span>}</Td>
              <Td head="Area">{p.requests[0]?.area ?? "Not given"}</Td>
              <Td head="Phone">{p.phone ? <a href={`tel:${p.phone}`} className={textLink}>{p.phone}</a> : "Not given"}</Td>
              <Td head="Joined">{formatDate(p.created_at)}</Td>
              <Td head="Details"><Link href={`/admin/parents/${p.id}`} className={btnGhost}>View details</Link></Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
