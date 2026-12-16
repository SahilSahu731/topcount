"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { toolPath } from "@/lib/compare";
import { Segments } from "./segments";
import { ToolLogo } from "./tool-bits";

export type ChartRow = { name: string; site: string; job: string; display: string; /** Share of the leader, from 0 to 1. Left out when the number isn't an amount. */ bar?: number; /** When the rows shown skip some places. */ place?: number };
export type Chart = { id: string; tab: string; about: string; rows: ChartRow[] };

/** Ranked bars, one measure at a time. With `mine`, that tool stands out and the rest step back. */
export function Charts({ charts, mine }: { charts: Chart[]; mine?: string }) {
  const [id, setId] = useState(charts[0].id);
  const chart = charts.find((c) => c.id === id) ?? charts[0];
  return (
    <div className={mine ? "card charts focus" : "card charts"}>
      {charts.length > 1 && <Segments label="Measure" options={charts.map((c) => [c.id, c.tab] as const)} value={chart.id} onChange={setId} />}
      <p>{chart.about}</p>
      <ol key={chart.id}>
        {chart.rows.map((r, i) => (
          <li key={r.name} data-mine={r.name === mine || undefined} style={{ "--i": i } as CSSProperties}>
            <Link href={toolPath(r.name)} prefetch={false} aria-current={r.name === mine ? "page" : undefined}>
              <i>{r.place ?? i + 1}</i><ToolLogo site={r.site} />
              <span><strong>{r.name}</strong>{r.bar === undefined ? <small>{r.job}</small> : <span className="meter" aria-hidden="true"><span style={{ width: `${Math.max(r.bar * 100, 1.5)}%` }} /></span>}</span>
              <b>{r.display}</b>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
