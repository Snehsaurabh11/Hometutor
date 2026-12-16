"use client";

import { useState } from "react";
import { fillRequest } from "@/components/fillRequest";

const doors = [
  { name: "KG to 5", color: "#B5E5CD", subjects: ["All subjects", "Reading", "Handwriting", "Maths basics", "EVS", "Homework help"] },
  { name: "Class 6 to 8", color: "#BFDAF6", subjects: ["Maths", "Science", "Social Science", "English", "Hindi", "Sanskrit"] },
  { name: "Class 9, 10", color: "#D8C7F3", subjects: ["Maths", "Physics", "Chemistry", "Biology", "Social Science", "Board practice"] },
  { name: "Class 11, 12", color: "#FFD9BE", subjects: ["Physics", "Chemistry", "Maths", "Biology", "Accountancy", "Economics"] },
  { name: "JEE, NEET", color: "#F5C9DE", subjects: ["JEE Main", "JEE Advanced", "NEET UG", "CUET UG", "Olympiads"] },
  { name: "Hobby", color: "#FFE6A6", subjects: ["Guitar", "Singing", "Painting", "French", "Spoken English", "Vedic maths"] },
];

// Phones show four larger doors, so every subject fits inside its own door.
const phoneDoors = [
  doors[0],
  doors[1],
  { name: "Class 9 to 12", color: "#D8C7F3", subjects: ["Maths", "Physics", "Chemistry", "Biology", "Social Science", "Accountancy", "Economics", "Board practice"] },
  { name: "Exams and hobbies", color: "#F5C9DE", subjects: ["JEE, NEET, CUET", "Olympiads", "Guitar, singing", "Painting", "French", "Spoken English", "Vedic maths"] },
];

const panel = "border-2 border-night/20 md:border-4";

// Each door opens under the cursor (globals.css, .class-door). A tap opens or closes it and notes the class on the request form.
function Door({ door: d, open, onToggle }: { door: (typeof doors)[number]; open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`${d.name}: ${d.subjects.join(", ")}`}
      onClick={() => {
        onToggle();
        fillRequest("need", d.name);
      }}
      className={`class-door relative h-[268px] rounded-[24px_24px_9px_9px] border-[6px] border-white bg-primary text-left text-white md:h-[350px] md:rounded-[26px_26px_10px_10px] md:border-[9px] ${open ? "is-open" : ""}`}
    >
      <span className="absolute inset-0 flex flex-col gap-[5px] py-[15px] pl-3.5 pr-1.5 text-[15px] font-semibold leading-[1.3] md:gap-2 md:py-6 md:pl-4 md:text-[17px]">
        <span className="mb-[3px] text-base font-extrabold leading-[1.15] text-accent md:hidden">{d.name}</span>
        {d.subjects.map((s) => <span key={s}>{s}</span>)}
      </span>
      <span className="class-door-leaf pointer-events-none absolute inset-0 flex flex-col text-night gap-2.5 rounded-[16px_16px_2px_2px] p-[11px] md:gap-3 md:p-3" style={{ background: d.color }}>
        <span className={`${panel} flex-[1.15] rounded-[10px_10px_3px_3px] px-2.5 py-3 font-display text-lg font-extrabold leading-[1.2] md:leading-[1.05] tracking-[-0.02em] md:py-4 md:text-[clamp(22px,2.15vw,27px)]`}>{d.name}</span>
        <span className={`${panel} flex-1 rounded-[3px]`} />
        <span className="absolute right-2 top-[54%] -mt-2.5 h-3.5 w-3.5 rounded-full bg-primary shadow-[0_2px_4px_rgb(43_15_71/0.5)] md:h-5 md:w-5" />
      </span>
    </button>
  );
}

export function ClassDoors() {
  // One phone door starts open, to show that they open.
  const [open, setOpen] = useState<Record<string, boolean>>({ "Class 9 to 12": true });
  const row = (list: typeof doors) => list.map((d) => <Door key={d.name} door={d} open={Boolean(open[d.name])} onToggle={() => setOpen((o) => ({ ...o, [d.name]: !o[d.name] }))} />);
  return (
    <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:hidden">{row(phoneDoors)}</div>
      <div className="grid gap-x-6 gap-y-8 max-md:hidden md:grid-cols-3 lg:grid-cols-6">{row(doors)}</div>
    </>
  );
}
