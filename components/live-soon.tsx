"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const LiveBoard = dynamic(() => import("./live-board").then((m) => m.LiveBoard), { ssr: false, loading: () => <section className="board skeleton" role="status" aria-label="Loading live numbers" /> });

/** The live numbers, started only when someone scrolls near them, so they cost nothing before that. */
export function LiveSoon() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watch.disconnect(); } }, { rootMargin: "600px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return <div className="live-soon" ref={box}>{near ? <LiveBoard initial={{}} /> : <section className="board skeleton" aria-hidden="true" />}</div>;
}
