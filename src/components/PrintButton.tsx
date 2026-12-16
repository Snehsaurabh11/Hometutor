"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="pop min-h-[50px] rounded-xl bg-primary px-6 text-[17px] font-extrabold text-white hover:bg-primary-hover">
      Print or save as PDF
    </button>
  );
}
