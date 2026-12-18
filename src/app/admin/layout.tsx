import type { Metadata } from "next";
import { RoleFrame } from "@/components/RoleFrame";
import { requireRole } from "@/lib/auth";
import { tours } from "@/lib/tour";

export const metadata: Metadata = { title: "Admin | HomeTutorsWorld", robots: { index: false } };

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/tutors", label: "Tutors" },
  { href: "/admin/parents", label: "Parents" },
  { href: "/admin/tuitions", label: "Tuitions" },
  { href: "/admin/attendance", label: "Attendance" },
  { href: "/admin/billing", label: "Billing" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/staff", label: "Staff" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireRole("admin");
  return <RoleFrame badge="Admin" who={user.name ?? user.email} items={items} tour={user.tourDone ? undefined : tours.admin}>{children}</RoleFrame>;
}
