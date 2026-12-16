"use client";

import Link from "@/components/SectionLink";
import { useState } from "react";
import { site } from "@/lib/site";

const frame = "absolute inset-0 h-full w-full";

// The tutor at the door. CSS opens the door on page load; the bell closes it and opens it again.
export function FrontDoor() {
  const [rings, setRings] = useState(0);
  return (
    <div className="relative mx-auto aspect-[520/600] w-full max-w-[352px] md:max-w-[520px]">
      <svg role="img" aria-label="A front door opens to show a tutor with a book, and a child at a study table" viewBox="0 0 520 600" className={frame}>
        <path d="M92 70h306v490H92z" fill="#FFFFFF" /><path d="M108 86h274v474H108z" fill="#EFE4FA" /><path d="M108 470h274v90H108z" fill="#D8C2EE" />
        <rect x="246" y="126" width="104" height="84" rx="4" fill="#BFE3F5" /><path d="M298 126v84M246 168h104" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M134 250h62v8h-62zM134 232h14v18h-14zM152 226h10v24h-10zM166 236h22v14h-22z" fill="#5B2391" />
        <circle cx="318" cy="346" r="27" fill="#8A4B2A" /><path d="M290 342c0-38 56-38 56 0-12-11-40-15-56 0z" fill="#1E1230" /><path d="M280 448c0-92 76-92 76 0z" fill="#FFB31A" />
        <path d="M218 444h160v14H218zM232 458h10v72h-10zM354 458h10v72h-10z" fill="#5B2391" /><path d="M256 440l34-8 34 8v5l-34-8-34 8z" fill="#FFFFFF" stroke="#2B0F47" strokeWidth="2" />
        <circle cx="176" cy="306" r="33" fill="#A9683F" /><path d="M142 306c-4-50 72-50 68 0 2 24-4 46-10 52 4-28-2-50-10-58-16 8-34 8-48 6z" fill="#1E1230" />
        <path d="M122 560V420c0-84 108-84 108 0v140z" fill="#1F7A4D" /><path d="M150 372l26 34 26-34" fill="none" stroke="#FFFFFF" strokeWidth="6" />
        <g transform="rotate(-8 219 469)"><rect x="196" y="440" width="46" height="58" rx="3" fill="#E5432D" /><path d="M204 448h28v7h-28z" fill="#FFFFFF" /></g>
        <path d="M84 62h322v16H84z" fill="#2B0F47" /><path d="M0 560h520v40H0z" fill="#E08E00" /><path d="M122 566h246l22 26H100z" fill="#E5432D" />
        <path d="M412 560c0-12 18-12 26-2l14 4c8 2 8 12 0 12h-40z" fill="#2B0F47" /><path d="M448 576c0-12 18-12 26-2l14 4c6 2 6 8 0 8h-40z" fill="#5B2391" />
      </svg>

      <div aria-hidden="true" className="absolute left-[20.77%] top-[14.33%] h-[79%] w-[52.69%] [perspective:1400px]">
        <div key={rings} className={`relative h-full w-full htw-door ${rings ? "htw-door-again" : ""}`}>
          <svg viewBox="0 0 274 474" className="block h-full w-full">
            <path d="M0 0h274v474H0z" fill="#5B2391" /><path d="M26 34h98v176H26zM150 34h98v176h-98zM26 244h98v196H26zM150 244h98v196h-98z" fill="none" stroke="#7F46B8" strokeWidth="7" /><circle cx="246" cy="250" r="11" fill="#FFB31A" />
          </svg>
          <span className="absolute left-[26%] top-[19.5%] w-[48%] rounded bg-accent py-[4%] text-center font-display text-[clamp(13px,1.6vw,20px)] font-extrabold leading-none text-night [backface-visibility:hidden]">Flat 302</span>
        </div>
      </div>

      <svg aria-hidden="true" viewBox="0 0 520 600" className={`${frame} pointer-events-none`}>
        <path d="M84 78q80 44 161 0q80 44 161 0" fill="none" stroke="#1F7A4D" strokeWidth="5" />
        {["M104 86", "M186 94", "M245 78", "M304 94", "M386 86"].map((m) => <path key={m} className="htw-sway" d={`${m}q-13 24 0 46q13-22 0-46z`} fill="#1F7A4D" />)}
        {[[126, 98], [165, 101], [325, 101], [364, 98]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" fill="#E5432D" />)}
        {[[145, 102], [215, 90], [275, 90], [345, 102]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" fill="#FFD84D" />)}
      </svg>

      <div className="absolute right-[1%] top-[44%] flex w-[19%] flex-col items-center gap-3">
        <div className="relative aspect-square w-full min-w-12 max-w-[72px]">
          <span key={rings} aria-hidden="true" className="htw-ring absolute inset-0 rounded-full border-4 border-night" />
          <button type="button" aria-label="Ring the doorbell" onClick={() => setRings(rings + 1)} className="pop relative h-full w-full rounded-full border-[clamp(5px,1.1vw,8px)] border-white bg-[#E5432D]" />
        </div>
        <span aria-hidden="true" className="text-center text-[clamp(14px,1.4vw,17px)] font-extrabold leading-[1.15]">Ring the bell</span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="overflow-hidden bg-accent text-night">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-end gap-x-14 gap-y-3.5 px-5 pt-3.5 sm:px-8 md:gap-y-8 md:pt-10">
        <div className="min-w-0 flex-[1_1_440px] md:pb-4 lg:pb-20">
          <h1 className="text-[clamp(33px,10.7vw,42px)] font-extrabold leading-[0.98] tracking-[-0.045em] md:text-[clamp(54px,8.4vw,112px)] md:leading-[0.92] md:tracking-[-0.035em]">Ting tong.<br />The tutor is here.</h1>
          <p className="mt-3 max-w-[450px] text-[17px] leading-[1.4] md:mt-7 md:text-[21px] md:leading-[1.45]">A checked tutor for your child&apos;s class, at your door<span className="max-md:hidden">, at the time you choose</span>. The first class is free.</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 md:mt-8 md:flex md:flex-wrap md:items-center md:gap-3.5">
            <Link href="#request" className="pop rounded-[10px] border-[3px] border-primary bg-primary px-1 py-3 text-center text-[clamp(15px,4.4vw,17px)] md:px-7 md:py-4 md:text-xl font-extrabold text-white hover:border-primary-hover hover:bg-primary-hover">Find a tutor</Link>
            <Link href="/signup?role=teacher" className="pop rounded-[10px] border-[3px] border-night bg-white px-1 py-3 text-center text-[clamp(15px,4.4vw,17px)] md:px-7 md:py-4 md:text-xl font-extrabold text-night hover:bg-night hover:text-white">Become a tutor</Link>
          </div>
          <a href={`tel:${site.phone}`} className="mt-5 inline-block py-2 text-lg max-md:hidden font-semibold underline underline-offset-[6px] transition hover:text-primary">or call {site.phoneDisplay}</a>
        </div>
        <div className="min-w-0 flex-[1_1_460px]"><FrontDoor /></div>
      </div>
    </section>
  );
}
