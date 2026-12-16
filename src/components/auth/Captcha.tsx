"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Turnstile = {
  render: (box: HTMLElement, options: Record<string, string>) => string | undefined;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
const turnstile = () => (window as { turnstile?: Turnstile }).turnstile;

// Cloudflare Turnstile. It adds a hidden "cf-turnstile-response" field to the form around it, and Supabase checks
// that answer. Shows nothing until the site key is set. Each answer works once, so a new `attempt` asks for another.
export function Captcha({ action, attempt }: { action: string; attempt: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | undefined>(undefined);

  function draw() {
    if (siteKey && box.current && !id.current) {
      id.current = turnstile()?.render(box.current, { sitekey: siteKey, action, theme: "light", size: "flexible" });
    }
  }
  useEffect(() => {
    draw(); // the script may already be loaded from another form
    return () => {
      if (id.current) turnstile()?.remove(id.current);
      id.current = undefined;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per form
  }, []);
  useEffect(() => {
    if (id.current) turnstile()?.reset(id.current);
  }, [attempt]);

  if (!siteKey) return null;
  return (
    <>
      <div ref={box} className="min-h-[65px]" />
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={draw} />
    </>
  );
}
