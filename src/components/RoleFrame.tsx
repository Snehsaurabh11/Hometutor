import { signOut } from "@/app/(auth)/actions";
import { Logo, SmallFooter } from "@/components/Brand";
import { SideNav, type NavItem } from "@/components/SideNav";
import { InstallApp } from "@/components/InstallApp";
import { QuickTour } from "@/components/QuickTour";
import { SiteMenu } from "@/components/SiteMenu";
import type { TourStep } from "@/lib/tour";

// Header, menu, content area and footer shared by the dashboards.
export function RoleFrame({
  badge,
  who,
  items,
  tour,
  children,
}: {
  badge: string;
  who: string;
  items: NavItem[];
  tour?: TourStep[]; // shown once, on the first visit
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-paper print:bg-white">
      <header className="sticky top-0 z-50 bg-mint print:hidden">
        <div className="mx-auto flex h-[58px] max-w-[1400px] items-center justify-between gap-3 pl-2 pr-4 sm:h-[68px] sm:px-8 lg:h-[76px]">
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <SiteMenu items={[...items, { href: "/", label: "Go to the website" }]} />
            <Logo />
            <span className="rounded-lg bg-primary px-2.5 py-1 text-[15px] font-bold text-white max-[400px]:hidden">{badge}</span>
          </div>
          <div className="flex min-w-0 items-center gap-5 text-[17px]">
            <span className="hidden truncate font-bold md:block">{who}</span>
            <form action={signOut}>
              <button type="submit" className="whitespace-nowrap py-2.5 text-base font-bold text-night underline underline-offset-4 transition hover:text-primary md:text-[17px]">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 items-start gap-8 px-4 pb-14 pt-6 sm:px-8 sm:pt-9 print:p-0">
        <aside className="sticky top-[108px] w-56 shrink-0 max-lg:hidden print:hidden"><SideNav items={items} label={`${badge} menu`} /></aside>
        <main className="flex min-w-0 flex-1 flex-col gap-5 md:gap-7"><InstallApp variant="banner" />{children}</main>
      </div>
      <SmallFooter />
      {tour && <QuickTour steps={tour} />}
    </div>
  );
}
