import type { Metadata } from "next";
import { RoleFrame } from "@/components/RoleFrame";
import { requireRole } from "@/lib/auth";
import { tours } from "@/lib/tour";

export const metadata: Metadata = { title: "My dashboard | HomeTutorsWorld", robots: { index: false } };

const items = [
  { href: "/parent", label: "Home" },
  { href: "/parent/request", label: "Request a tutor" },
  { href: "/parent/tuitions", label: "Tuitions" },
  { href: "/parent/fees", label: "Fees" },
  { href: "/parent/support", label: "Help" },
  { href: "/parent/profile", label: "Profile" },
];

export default async function ParentLayout({ children }: LayoutProps<"/parent">) {
  const user = await requireRole("parent");
  return <RoleFrame badge="Parent" who={user.name ?? user.email} items={items} tour={user.tourDone ? undefined : tours.parent}>{children}</RoleFrame>;
}
