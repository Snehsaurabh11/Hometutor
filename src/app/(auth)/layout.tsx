import { Garland, Logo, SmallFooter } from "@/components/Brand";
import { FrontDoor } from "@/components/Hero";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-accent text-night">
      <Garland />
      <main className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-x-16 px-4 pb-10 pt-2 sm:px-8 lg:grid-cols-2 lg:items-end lg:pb-0">
        <div className="max-lg:hidden">
          <p className="mb-2 font-display text-[clamp(48px,5.4vw,68px)] font-extrabold leading-[0.95] tracking-[-0.045em]">Ting tong.<br />Come on in.</p>
          <div className="mx-auto max-w-[430px]"><FrontDoor /></div>
        </div>
        <div className="mx-auto flex w-full max-w-[488px] flex-col items-center gap-3 lg:self-center lg:pb-12">
          <Logo />
          <div className="w-full rounded-[22px] bg-white p-5 shadow-[0_20px_40px_rgb(43_15_71/0.22)] sm:p-9">{children}</div>
        </div>
      </main>
      <SmallFooter />
    </div>
  );
}
