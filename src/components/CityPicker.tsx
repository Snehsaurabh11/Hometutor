"use client";

import { useState } from "react";
import { DetailBanner } from "@/components/DetailBanner";
import { fillRequest } from "@/components/fillRequest";

const banner = <DetailBanner href="/locations" title="Is there a tutor near you?" />;

// x and y place each city on the phone map, in percent. The map is a sketch, not to scale.
const cities = {
  "Greater Noida": { x: 48, y: 40, areas: "Alpha, Beta, Pari Chowk and Knowledge Park" },
  Delhi: { x: 20, y: 30, areas: "Dwarka, Rohini, Janakpuri, Saket, Mayur Vihar and many more" },
  Noida: { x: 78, y: 32, areas: "Sector 15 to Sector 137" },
  "Greater Noida West": { x: 54, y: 70, areas: "Gaur City, Ek Murti, Noida Extension and nearby societies" },
  Ghaziabad: { x: 75, y: 14, areas: "Indirapuram, Vaishali, Vasundhara and Raj Nagar Extension" },
  Gurugram: { x: 18, y: 63, areas: "DLF phases, Sushant Lok, South City and Sohna Road" },
  Faridabad: { x: 36, y: 88, areas: "NIT, Ballabhgarh and Greater Faridabad" },
};
type City = keyof typeof cities;
const names = Object.keys(cities) as City[];

export function CityPicker() {
  const [city, setCity] = useState<City>("Greater Noida");
  const pick = (c: City) => {
    setCity(c);
    fillRequest("area", c);
  };
  return (
    <>
      <div className="md:hidden">
        <div className="relative mx-auto h-[336px] max-w-[420px]">
          <svg aria-hidden="true" viewBox="0 0 350 326" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M96 34c44-30 92-16 120-6 50-18 112-2 122 46 8 40-8 62 0 104 8 44-4 98-56 112-36 10-58 0-86 18-40 18-82 6-98-18-46 2-86-22-92-66-4-36 22-54 22-88 0-44 26-76 68-102z" fill="#DACBF2" />
            {names.slice(1).map((c) => <path key={c} d={`M168 127L${cities[c].x * 3.5} ${cities[c].y * 3.26}`} stroke="#5B2391" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />)}
          </svg>
          {names.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === city}
              onClick={() => pick(c)}
              style={{ left: `${cities[c].x}%`, top: `${cities[c].y}%` }}
              className={`absolute flex min-h-[46px] -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-xl border-[1.5px] border-primary pl-2 pr-2.5 text-[clamp(14px,4vw,16px)] font-extrabold text-night transition-colors active:bg-accent ${c === city ? "z-10 bg-accent" : "bg-white"}`}
            >
              <svg aria-hidden="true" viewBox="0 0 20 24" className="h-[18px] w-[15px]"><path d="M10 23s8-8 8-14A8 8 0 0 0 2 9c0 6 8 14 8 14z" fill={c === city ? "#D9503B" : "#5B2391"} /><circle cx="10" cy="9" r="3" fill="#FFFFFF" /></svg>
              {c}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-5 min-h-[112px] rounded-[18px] bg-white p-5 text-night">
          <h3 className="text-lg leading-tight">{city}</h3>
          <p className="mt-1 text-base leading-[1.55] text-muted">{cities[city].areas}.</p>
        </div>
        <p className="mb-7 mt-5 text-base text-muted">Anywhere else, we teach live online.</p>
        {banner}
      </div>

      <div className="flex flex-col gap-10 max-md:hidden">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {names.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === city}
              onClick={() => pick(c)}
              className={`pop flex min-h-[86px] items-center gap-4 rounded-[14px] border-2 border-line-strong px-6 py-3 text-left font-display text-[26px] font-extrabold tracking-[-0.02em] text-night ${c === city ? "bg-accent" : "bg-white"}`}
            >
              <span aria-hidden="true" className={`h-[34px] w-[34px] shrink-0 rounded-full border-4 border-night transition ${c === city ? "bg-primary" : ""}`} />
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
          <p aria-live="polite" className="min-h-[61px] min-w-0 max-w-[700px] flex-[1_1_420px] text-xl leading-[1.45]">In {city} we teach in {cities[city].areas}. Anywhere else, we teach live online.</p>
          {banner}
        </div>
      </div>
    </>
  );
}
