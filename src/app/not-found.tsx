import Link from "next/link";
import { SiteFrame } from "@/components/SiteFrame";

export default function NotFound() {
  return (
    <SiteFrame>
      <section className="bg-accent text-night">
        <div className="mx-auto flex min-h-[60vh] max-w-[1200px] flex-col items-start justify-center gap-5 px-5 py-16 sm:px-8">
          <h1 className="text-[42px] font-extrabold leading-[0.95] md:text-[88px]">Nobody lives at this address.</h1>
          <p className="max-w-[480px] text-xl">This page doesn&apos;t exist, or it has moved.</p>
          <Link href="/" className="pop rounded-[10px] bg-primary px-7 py-4 text-xl font-extrabold text-white hover:bg-primary-hover">Go to the home page</Link>
        </div>
      </section>
    </SiteFrame>
  );
}
