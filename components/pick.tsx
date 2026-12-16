"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Platform } from "@/lib/tools";
import { DeviceIcon } from "./device-icon";
import { ToolLogo } from "./tool-bits";

export type Option<T extends string = string> = { value: T; label: string; /** Shows this website's logo. */ site?: string; /** Shows a drawing of this device. */ device?: Platform };

const ROOM = 340;
const GAP = 8;
const EDGE = 12;

/** A choice from a list, opened from a button. The list sits above everything else on the page and opens upwards when there is no room below. */
export function Pick<T extends string>({ label, options, value, onChange, set = false }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void; /** Marks the button as changed from its usual value. */ set?: boolean }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const typed = useRef({ text: "", when: -1e9 });
  const chosen = options.find((o) => o.value === value) ?? options[0];

  const place = () => {
    const from = button.current!.getBoundingClientRect(), el = list.current!;
    const below = innerHeight - from.bottom - GAP - EDGE, above = from.top - GAP - EDGE;
    const up = below < Math.min(ROOM, options.length * 50) && above > below;
    el.style.minWidth = `${from.width}px`;
    el.style.maxHeight = `${Math.min(ROOM, up ? above : below)}px`;
    el.style.top = up ? "auto" : `${from.bottom + GAP}px`;
    el.style.bottom = up ? `${innerHeight - from.top + GAP}px` : "auto";
    // Kept to whichever side of the screen has the room.
    const left = from.left + from.width / 2 < innerWidth / 2;
    el.style.left = left ? `${from.left}px` : "auto";
    el.style.right = left ? "auto" : `${document.documentElement.clientWidth - from.right}px`;
    el.dataset.up = String(up);
  };
  const show = (i: number) => { setAt(i); document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" }); };
  const choose = (o: Option<T>) => { list.current?.hidePopover(); button.current?.focus(); if (o.value !== value) onChange(o.value); };

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (e.target !== list.current) list.current?.hidePopover(); };
    window.addEventListener("scroll", away, { capture: true, passive: true });
    window.addEventListener("resize", away);
    return () => { window.removeEventListener("scroll", away, { capture: true }); window.removeEventListener("resize", away); };
  }, [open]);

  const keys = (e: KeyboardEvent) => {
    const to = { ArrowDown: Math.min(at + 1, options.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: options.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); show(to); }
    else if (e.key === "Enter" || (e.key === " " && e.timeStamp - typed.current.when > 700)) { e.preventDefault(); choose(options[at]); }
    else if (e.key === "Tab") list.current?.hidePopover();
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Typing jumps to the name that starts with it.
      e.preventDefault();
      typed.current = { text: (e.timeStamp - typed.current.when > 700 ? "" : typed.current.text) + e.key.toLowerCase(), when: e.timeStamp };
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) show(hit);
    }
  };

  return (
    <>
      <button type="button" className="pick" ref={button} popoverTarget={id} data-set={set || undefined} data-open={open || undefined} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${chosen.label}`}
        onKeyDown={(e) => { if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) { e.preventDefault(); list.current?.showPopover(); } }}>
        {chosen.device && <DeviceIcon of={chosen.device} />}{chosen.site && <ToolLogo site={chosen.site} />}<span>{chosen.label}</span>
        <svg className="line-icon" width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg>
      </button>
      <ul id={id} ref={list} popover="auto" className="pick-list" role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={open ? `${id}-${at}` : undefined} onKeyDown={keys}
        onBeforeToggle={(e) => { if (e.newState === "open") { place(); setAt(options.indexOf(chosen)); } }}
        onToggle={(e) => { const now = e.newState === "open"; setOpen(now); if (now) { list.current?.focus({ preventScroll: true }); show(options.indexOf(chosen)); } }}>
        {options.map((o, i) => (
          <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={o === chosen} data-at={i === at || undefined} onPointerMove={() => i !== at && setAt(i)} onClick={() => choose(o)}>
            {o.device && <DeviceIcon of={o.device} />}{o.site && <ToolLogo site={o.site} />}<span>{o.label}</span>
            {o === chosen && <svg className="line-icon tick-mark" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.5 3.5L13 4.5" /></svg>}
          </li>
        ))}
      </ul>
    </>
  );
}
