import type { Metadata } from "next";
import { RoleFrame } from "@/components/RoleFrame";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Tutor dashboard | HomeTutorsWorld", robots: { index: false } };

const items = [
  { href: "/teacher", label: "Home" },
  { href: "/teacher/profile", label: "My profile" },
  { href: "/teacher/documents", label: "Documents" },
  { href: "/teacher/tuitions", label: "My tuitions" },
  { href: "/teacher/earnings", label: "Earnings" },
  { href: "/teacher/messages", label: "Messages" },
];

export default async function TeacherLayout({ children }: LayoutProps<"/teacher">) {
  const user = await requireRole("teacher");
  return <RoleFrame badge="Tutor" who={user.name ?? user.email} items={items}>{children}</RoleFrame>;
}
