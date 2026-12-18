import type { Metadata } from "next";
import { RoleFrame } from "@/components/RoleFrame";
import { requireRole } from "@/lib/auth";
import { tours } from "@/lib/tour";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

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
  const db = await createClient();
  const { data: status } = await db.rpc("my_tutor_status").single<{ status: string }>();
  // A tutor the admin removed sees only this, on every tutor page.
  if (status?.status === "cancelled") {
    return (
      <RoleFrame badge="Tutor" who={user.name ?? user.email} items={[{ href: "/teacher", label: "Home" }]}>
        <h1 className="text-[30px] font-extrabold leading-tight md:text-[40px]">Your tutor registration has ended</h1>
        <p className="max-w-[640px] text-[17px] leading-relaxed">
          HomeTutorsWorld has removed you as a tutor, so you have no tuitions or offers here now. Any money due for classes you already took will still be paid.
          If you think this is a mistake, call or WhatsApp us on <a href={site.whatsapp} className="font-bold text-primary underline underline-offset-4">{site.phoneDisplay}</a>.
        </p>
      </RoleFrame>
    );
  }
  return <RoleFrame badge="Tutor" who={user.name ?? user.email} items={items} tour={user.tourDone ? undefined : tours.teacher}>{children}</RoleFrame>;
}
