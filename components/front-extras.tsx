"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Asks the server for newer numbers every minute while the page is in view. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) router.refresh(); }, 60_000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

export function Surprise({ slugs }: { slugs: string[] }) {
  const router = useRouter();
  return <button type="button" className="surprise" onClick={() => router.push(`/${slugs[Math.floor(Math.random() * slugs.length)]}`)}>Surprise me</button>;
}
