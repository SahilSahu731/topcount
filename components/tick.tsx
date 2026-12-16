"use client";

import { useState } from "react";

/** A value that flashes when a refresh changes it, with an arrow when `value` tells it which way. */
export function Tick({ children, value }: { children: string; value?: number }) {
  const [seen, setSeen] = useState({ text: children, value, changes: 0, way: "" });
  if (seen.text !== children) {
    const way = value === undefined || seen.value === undefined || value === seen.value ? "" : value > seen.value ? " up" : " down";
    setSeen({ text: children, value, changes: seen.changes + 1, way });
  }
  return <b key={seen.changes} className={seen.changes ? `tick${seen.way}` : undefined}>{children}</b>;
}
