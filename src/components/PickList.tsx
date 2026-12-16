"use client";

import { useState } from "react";
import { field, hint, label } from "@/components/FormSection";

const parts = (v: string) => v.split(",").map((p) => p.trim()).filter(Boolean);

// A text box with common answers below it: tapping one adds it to the box or takes it out.
export function PickList({ name, title, options, defaultValue, maxLength, placeholder }: {
  name: string;
  title: string;
  options: readonly string[];
  defaultValue: string;
  maxLength: number;
  placeholder: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const chosen = parts(value);
  const has = (o: string) => chosen.some((c) => c.toLowerCase() === o.toLowerCase());
  return (
    <div className="flex min-w-0 flex-col gap-2.5 sm:col-span-2">
      <label className={label}>{title}
        <input name={name} value={value} onChange={(e) => setValue(e.target.value)} maxLength={maxLength} placeholder={placeholder} className={field} />
      </label>
      <p className={hint}>Tap to add, or type your own with commas between them.</p>
      <div role="group" aria-label={`${title}: common answers`} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={has(o)}
            onClick={() => setValue((has(o) ? chosen.filter((c) => c.toLowerCase() !== o.toLowerCase()) : [...chosen, o]).join(", "))}
            className={`min-h-11 rounded-[10px] px-3.5 text-base font-bold transition ${has(o) ? "bg-primary text-white" : "bg-lavender text-night hover:bg-lilac"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
