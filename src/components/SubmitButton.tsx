"use client";

import { useFormStatus } from "react-dom";

// A form's submit button that shows it's working and can't be pressed twice while the form is sending.
export function SubmitButton({ busy, className = "", children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button {...rest} type="submit" disabled={pending} aria-busy={pending} className={`${className} disabled:cursor-wait disabled:opacity-70`}>
      {pending ? busy : children}
    </button>
  );
}
