"use client";

import { useState } from "react";

/** Opens the phone's share sheet, or copies the link on a computer. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [said, setSaid] = useState("Share");
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      // Closing the sheet counts as an error, and needs no message.
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    const copied = await navigator.clipboard.writeText(url).then(() => true, () => false);
    setSaid(copied ? "Link copied" : "Couldn’t copy");
    setTimeout(setSaid, 2000, "Share");
  };
  return <button type="button" className="btn quiet" onClick={share} aria-live="polite">{said}</button>;
}
