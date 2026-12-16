"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { toolPath } from "@/lib/compare";
import { evenRows } from "@/lib/even-rows";
import { glide } from "@/lib/glide";
import { LENS } from "@/lib/lens";
import type { RankedTool, View } from "@/lib/tool-stats";
import { ANYTHING, fits, NeedsMenus } from "./needs";
import { Score, Star } from "./score";
import { Segments } from "./segments";
import { ToolLogo } from "./tool-bits";

export type LeagueTool = Pick<RankedTool, "name" | "site" | "note" | "price" | "platforms" | "rating" | "score"> & { /** Missing when the ranking has no number for it. */ display?: string };
type LeagueView = Omit<View, "tools"> & { tools: LeagueTool[] };

const ACROSS = 3;

/** Every tool of one job in order, the leader on a black bar across the top. Each opens that tool's page. */
export function Ranking({ title, views, all = [] }: { title: string; views: LeagueView[]; /** Also show these when a ranking has no number for them, after the ranked ones and without a place. */ all?: LeagueTool[] }) {
  const box = useRef<HTMLOListElement>(null);
  const [lens, setLens] = useState(views[0].lens);
  const [needs, setNeeds] = useState(ANYTHING);
  const view = views.find((v) => v.lens === lens) ?? views[0];
  const words = LENS[view.lens];
  const rows = [
    ...view.tools.map((tool, i) => ({ tool, rank: i + 1 })),
    ...all.filter((t) => view.missing.includes(t.name)).map((tool) => ({ tool, rank: undefined })),
  ].filter(({ tool }) => fits(tool, needs));
  const spans = evenRows(rows.length - 1, ACROSS);
  const change = (n: typeof needs) => void glide(box.current, () => setNeeds(n));
  return (
    <section className="league-box" aria-label={title}>
      <div className="board-bar">
        {views.length > 1 && <Segments label="Rank by" options={views.map((v) => [v.lens, LENS[v.lens].tab])} value={lens} onChange={(l) => void glide(box.current, () => setLens(l))} />}
        <NeedsMenus needs={needs} onChange={change} />
      </div>
      {rows.length ? (
        <ol className="league" ref={box} aria-label={`${title}, by ${words.unit}`}>
          {rows.map(({ tool: t, rank }, i) => (
            <li key={t.name} style={{ "--c": i ? spans[i - 1] : 12, "--i": i, "--vt": `card-${t.name.replace(/[^a-zA-Z0-9]+/g, "-")}` } as CSSProperties}>
              <Link href={toolPath(t.name)} prefetch={false}>
                <i>{rank ?? "–"}</i>
                <ToolLogo site={t.site} />
                <span><strong>{t.name}</strong><small className="league-note">{t.note}</small><small className="league-facts">{t.rating && <span><Star />{t.rating.toFixed(1)}</span>}<span>{t.price}</span>{!i && <span className="league-on">{t.platforms.join(", ")}</span>}</small></span>
                {!rank ? <small>Not counted</small> : view.lens === "best" ? <Score value={t.score ?? 0} /> : <b>{t.display}</b>}
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div className="card empty"><p>No ranked tool here fits what you picked.</p><button type="button" className="btn" onClick={() => change(ANYTHING)}>Show all {view.tools.length} tools</button></div>
      )}
      <p className="fine">{words.about} <Link href="/how-we-rank" prefetch={false}>How we rank</Link></p>
    </section>
  );
}
