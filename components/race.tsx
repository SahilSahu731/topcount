"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { toolPath } from "@/lib/compare";
import { Segments } from "./segments";
import { ToolLogo } from "./tool-bits";

export type RaceRow = { name: string; site: string; job: string; display: string; /** Height from 0 to 1. */ level: number };
export type RaceChart = { id: string; tab: string; about: string; /** Follows the big number, before the tool's name. */ says: string; /** What the bottom stands for when that isn't zero. Such charts get markers, since a solid column would overstate the gaps. */ floor?: string; rows: RaceRow[] };

/** The ten leaders standing at the height of their number, with the one pointed at written out large. */
export function Race({ charts }: { charts: RaceChart[] }) {
  const [id, setId] = useState(charts[0].id);
  const [at, setAt] = useState(0);
  const chart = charts.find((c) => c.id === id) ?? charts[0];
  const row = chart.rows[at] ?? chart.rows[0];
  return (
    <>
      <div className="race-top">
        <h2>What the numbers say</h2>
        <Segments label="Measure" options={charts.map((c) => [c.id, c.tab] as const)} value={chart.id} onChange={(c) => { setId(c); setAt(0); }} />
      </div>
      <div className="race">
        <div className="race-says" key={`${chart.id}-${row.name}`}>
          <b>{row.display}</b>
          <p>{chart.says}</p>
          <Link href={toolPath(row.name)} prefetch={false}><ToolLogo site={row.site} /><span><strong>{row.name}</strong><small>{row.job}</small></span></Link>
        </div>
        <ol className={chart.floor ? "race-plot marks" : "race-plot"} key={chart.id}>
          {chart.rows.map((r, i) => (
            <li key={r.name} data-on={r === row || undefined} style={{ "--i": i, "--level": r.level.toFixed(4) } as CSSProperties}>
              <Link href={toolPath(r.name)} prefetch={false} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }} onFocus={() => setAt(i)}>
                <span className="race-col"><b>{r.display}</b><ToolLogo site={r.site} /><i aria-hidden="true" /></span>
                <strong>{r.name}</strong>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <p className="race-about">{chart.about}{chart.floor && ` The bottom of this chart is ${chart.floor}, not zero.`}</p>
    </>
  );
}
