"use client";

import { useEffect, useState } from "react";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const DISMISSED = "htw-install-dismissed";

// "Install the app" for browsers that support it (Chrome, Edge, Android), and the Share → Add to Home
// Screen hint for iPhone Safari. Hidden once installed, when opened as the app, or after "Not now".
export function InstallApp({ variant }: { variant: "banner" | "footer" }) {
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    if (standalone || (variant === "banner" && localStorage.getItem(DISMISSED))) return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios|edgios/i.test(navigator.userAgent);
    // Event subscriptions: the browser tells us later whether the site can be installed.
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (isIos) {
      setIos(true); // eslint-disable-line react-hooks/set-state-in-effect -- read from the browser, known only after mount
      setHidden(false);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [variant]);

  if (hidden) return null;

  const install = async () => {
    if (ios || !prompt) return setHelp(true);
    await prompt.prompt();
    if ((await prompt.userChoice).outcome === "accepted") setHidden(true);
    setPrompt(null);
  };
  const notNow = () => {
    localStorage.setItem(DISMISSED, "1");
    setHidden(true);
  };
  const iosHelp = (
    <p role="status" className="basis-full text-base">
      In Safari, tap the <strong>Share</strong> button (the square with an arrow), then <strong>Add to Home Screen</strong>.
    </p>
  );

  if (variant === "footer") {
    return (
      <div className="flex flex-col items-start gap-2">
        <button type="button" onClick={install} className="py-2.5 text-left text-base font-bold underline underline-offset-4 transition hover:text-accent md:py-1.5 md:text-lg">
          Install the HomeTutorsWorld app
        </button>
        {help && <div className="text-on-night">{iosHelp}</div>}
      </div>
    );
  }

  return (
    <section aria-label="Install the app" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[20px] border-2 border-line bg-white p-4 sm:px-6">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 48px app icon */}
      <img src="/icons/icon-192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl" />
      <p className="min-w-0 flex-[1_1_220px] text-base leading-snug">
        <strong>Add HomeTutorsWorld to your home screen</strong>
        <br />
        <span className="text-muted">Open your dashboard in one tap, like an app.</span>
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={install} className="pop inline-flex min-h-11 items-center rounded-xl bg-primary px-4 font-extrabold text-white hover:bg-primary-hover">Install</button>
        <button type="button" onClick={notNow} className="min-h-11 px-2 text-base font-bold text-muted underline underline-offset-4 hover:text-night">Not now</button>
      </div>
      {help && iosHelp}
    </section>
  );
}
