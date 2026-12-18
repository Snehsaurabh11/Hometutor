"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { signInWithGoogle, signInWithGoogleToken } from "@/app/(auth)/actions";
import { site } from "@/lib/site";

type Gis = {
  accounts: {
    id: {
      initialize: (o: { client_id: string; nonce: string; callback: (r: { credential: string }) => void; ux_mode: "popup"; itp_support: boolean }) => void;
      renderButton: (el: HTMLElement, o: Record<string, string | number>) => void;
    };
  };
};

const GIS_SRC = "https://accounts.google.com/gsi/client";

// Google's own sign-in window on this page, so Google shows "Sign in to hometutorsworld.in"
// (not the Supabase address). If Google's script can't load, the old button below still works.
export function GoogleButton({ next = "/dashboard" }: { next?: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    let cancelled = false;
    // The nonce ties Google's token to this page visit: Google gets its hash, Supabase gets the original.
    const raw = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/[+/=]/g, "");
    const setup = async () => {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
      const hashed = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
      const google = (window as unknown as { google?: Gis }).google;
      if (cancelled || !google || !slot.current) return;
      google.accounts.id.initialize({
        client_id: site.googleClientId,
        nonce: hashed,
        ux_mode: "popup",
        itp_support: true,
        callback: ({ credential }) =>
          start(async () => {
            setError("");
            const r = await signInWithGoogleToken(credential, raw, next);
            if (r?.error) setError(r.error);
          }),
      });
      google.accounts.id.renderButton(slot.current, {
        type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "rectangular", logo_alignment: "center",
        // Measured on the wrapper: the slot itself is hidden until the button is drawn.
        width: Math.min(400, Math.max(200, slot.current.parentElement?.offsetWidth ?? 0)),
      });
      setReady(true);
    };
    let script = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
    if (script && (window as unknown as { google?: Gis }).google) {
      setup();
    } else {
      script ??= Object.assign(document.createElement("script"), { src: GIS_SRC, async: true });
      script.addEventListener("load", setup);
      if (!script.isConnected) document.head.appendChild(script);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener("load", setup);
    };
  }, [next]);

  return (
    <div className="flex flex-col gap-2">
      <div ref={slot} aria-busy={pending} className={`flex min-h-[44px] w-full justify-center ${ready ? "" : "hidden"} ${pending ? "pointer-events-none opacity-60" : ""}`} />
      {!ready && (
        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            className="pop flex h-[54px] w-full items-center justify-center gap-3 rounded-xl border-2 max-md:border-[1.5px] border-night bg-white text-lg font-bold hover:bg-lavender"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
              <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
              <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
              <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
            </svg>
            Continue with Google
          </button>
        </form>
      )}
      {pending && <p role="status" className="text-center text-base text-muted">Signing you in…</p>}
      {error && <p role="alert" className="rounded-xl bg-[#FDE7E4] px-4 py-3 text-base font-semibold text-[#A32015]">{error}</p>}
    </div>
  );
}
