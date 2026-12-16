"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TRIES = 4;

/** Wikimedia serves the same photo at set widths. Others have one size. */
function copiesOf(src: string) {
  const widths = src.includes("/500px-") ? [120, 250, 500] : src.includes("/960px-") ? [330, 500, 960] : [];
  return widths.length ? widths.map((w) => `${src.replace(/\/\d+px-/, `/${w}px-`)} ${w}w`).join(", ") : undefined;
}

/**
 * An image that asks again when its host turns it away. Photo hosts sometimes refuse a
 * few requests when a page asks for dozens at once, and succeed moments later.
 */
export function Pic({ src, className, lazy = false, sizes }: { src: string; className?: string; lazy?: boolean; /** Its width in pixels on the page, so the browser can pick a suitable copy. */ sizes?: string }) {
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const failed = useCallback((img: HTMLImageElement) => {
    img.style.visibility = "hidden"; // no broken-image icon while waiting; the next try is a new element
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAttempt((n) => Math.min(n + 1, TRIES)), 1000 + Math.random() * 2500);
  }, []);
  // The image may have failed before React was ready to hear about it.
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.src && !img.naturalWidth) failed(img);
  }, [failed]);

  const copies = sizes ? copiesOf(src) : undefined;
  if (attempt === TRIES) return null;
  return (
    // Images come from many hosts, so next/image would add cost without benefit.
    // eslint-disable-next-line @next/next/no-img-element
    <img key={attempt} ref={check} className={className} alt="" loading={lazy ? "lazy" : undefined} decoding="async" sizes={copies && `${lazy ? "auto, " : ""}${sizes}`} srcSet={copies} src={src} referrerPolicy="no-referrer" onError={(e) => failed(e.currentTarget)} />
  );
}
