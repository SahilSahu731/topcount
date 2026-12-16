"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { toolPath } from "@/lib/compare";
import type { Price } from "@/lib/tools";
import { Score } from "./score";
import { ToolLogo } from "./tool-bits";

export type Replace = { slug: string; name: string; site: string; count: number; free: string; best: { name: string; site: string; note: string; price: Price; score: number }[] };

/** Long enough that a mouse passing over a logo does not change the answer. */
const REST = 90;

/** Pick the tool you want to leave on the left, see what to use in its place on the right. */
export function Instead({ swaps, alone = false }: { swaps: Replace[]; /** On the page of alternatives, which has its own title and link list. */ alone?: boolean }) {
  const [slug, setSlug] = useState(swaps[0].slug);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const swap = swaps.find((s) => s.slug === slug) ?? swaps[0];
  return (
    <section className={alone ? "instead alone" : "instead"}>
      <div className="instead-pick">
        {!alone && <><h2>Looking for an alternative?</h2><p>Pick the app you want to replace.</p></>}
        <ul>
          {swaps.map((s) => (
            <li key={s.slug}>
              <button type="button" aria-pressed={s === swap}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") timer.current = setTimeout(setSlug, REST, s.slug); }}
                onPointerLeave={() => clearTimeout(timer.current)}
                onClick={() => { clearTimeout(timer.current); setSlug(s.slug); }}>
                <ToolLogo site={s.site} />{s.name}
              </button>
            </li>
          ))}
        </ul>
        {!alone && <Link className="btn quiet" href="/alternatives" prefetch={false}>See all alternatives</Link>}
      </div>
      <div className="instead-best">
        <p className="instead-of" key={swap.slug}><ToolLogo site={swap.site} /><span><small>Instead of</small><strong>{swap.name}</strong></span></p>
        <ol key={`${swap.slug}-best`}>
          {swap.best.map((t, i) => (
            <li key={t.name} style={{ "--i": i } as CSSProperties}>
              <Link href={toolPath(t.name)} prefetch={false}><ToolLogo site={t.site} /><span><strong>{t.name}</strong><small>{t.note}</small></span><em>{t.price}</em><Score value={t.score} /></Link>
            </li>
          ))}
        </ol>
        <Link className="btn" href={`/alternatives/${swap.slug}`} prefetch={false}>{`See all ${swap.count}, ${swap.free}`}</Link>
      </div>
    </section>
  );
}
