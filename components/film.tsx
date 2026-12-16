"use client";

import { useEffect, useState } from "react";

/** A looping film that only loads after the page has, and only on larger screens where data isn't being saved. Otherwise the still picture behind it stays. */
export function Film({ src }: { src: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || !matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)").matches) return;
    const start = () => setReady(true);
    if (document.readyState === "complete") { const t = setTimeout(start, 300); return () => clearTimeout(t); }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);
  return ready ? <video src={src} autoPlay muted loop playsInline aria-hidden="true" /> : null;
}
