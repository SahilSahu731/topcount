"use client";

import { useLayoutEffect, useRef } from "react";

/** Moves a highlight behind whichever child is marked data-on. */
export function useThumb<T extends HTMLElement>(value: unknown) {
  const box = useRef<T>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>("[data-on=true]");
      // Content that is still being revealed has no size yet.
      const ready = on !== null && on.offsetWidth > 0;
      el.style.setProperty("--thumb", ready ? "1" : "0");
      if (!ready) return;
      for (const [k, v] of Object.entries({ x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight })) el.style.setProperty(`--${k}`, `${v}px`);
      // The first placement is instant; later ones slide.
      setTimeout(() => { el.dataset.placed = ""; }, 50);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(el);
    return () => watch.disconnect();
  }, [value]);
  return box;
}

/** A row of choices with a highlight that slides to the chosen one. */
export function Segments<T extends string | number>({ label, options, value, onChange, show = false }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; /** Print the label in front. */ show?: boolean }) {
  const box = useThumb<HTMLDivElement>(`${value}|${options.length}`);
  return (
    <div className="seg-row">
      {show && <span aria-hidden="true">{label}</span>}
      <div className="seg" role="group" aria-label={label} ref={box}>
        {options.map(([v, text]) => <button key={v} type="button" data-on={v === value} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}
      </div>
    </div>
  );
}
