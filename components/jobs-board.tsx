"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { toolPath } from "@/lib/compare";
import type { Platform, Price } from "@/lib/tools";
import { ANYTHING, fits, NeedsMenus } from "./needs";
import { Score, Star } from "./score";
import { Segments } from "./segments";
import { ToolLogo } from "./tool-bits";

export type BoardTool = { name: string; site: string; note: string; price: Price; platforms: Platform[]; score: number; rating?: number; /** "A" for an Android app, "I" for an iPhone one. */ phones: string };
export type JobCard = { slug: string; title: string; tools: BoardTool[] };

/** Fills whole rows of two, three and four. */
const POPULAR = 12;
/** Logos shown for the tools after the top three. */
const MORE = 4;

/** Every category as a card: its winner as a button, the next two below, and a peek at the rest. */
export function JobsBoard({ jobs, groups }: { jobs: JobCard[]; groups: { id: string; title: string; slugs: string[] }[] }) {
  const [needs, setNeeds] = useState(ANYTHING);
  const [area, setArea] = useState("popular");
  const slugs = groups.find((g) => g.id === area)?.slugs;
  const shown = (slugs ? slugs.flatMap((s) => jobs.find((j) => j.slug === s) ?? []) : area === "popular" ? jobs.slice(0, POPULAR) : jobs)
    .map((job) => ({ ...job, fitting: job.tools.filter((t) => fits(t, needs)) }));
  // Categories with nothing that fits step aside while a filter is on.
  const full = shown.filter((j) => j.fitting.length);
  const picky = needs.device !== "any" || needs.budget !== "any";
  return (
    <section className="board-jobs">
      <h2>Browse every category</h2>
      <div className="board-bar">
        <Segments label="Area" options={[["popular", "Popular"], ...groups.map((g) => [g.id, g.title] as const), ["all", `All ${jobs.length}`]]} value={area} onChange={setArea} />
        <NeedsMenus needs={needs} onChange={setNeeds} />
      </div>
      {full.length > 0 && (
        <ul className="cats" key={area}>
          {full.map(({ slug, title, fitting: [first, ...rest] }, i) => (
            <li className="card" key={slug} style={{ "--i": i % 12 } as CSSProperties}>
              <h3><Link href={`/best/${slug}`} prefetch={false}>{title}<svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></h3>
              <ol key={`${needs.device}-${needs.budget}`}>
                <li className="cat-first">
                  <Link href={toolPath(first.name)} prefetch={false}>
                    <ToolLogo site={first.site} />
                    <span><strong>{first.name}</strong><small>{first.rating && <span><Star />{first.rating.toFixed(1)}</span>}<span>{first.price}</span></small></span>
                    <Score value={first.score} />
                  </Link>
                </li>
                {rest.slice(0, 2).map((t) => (
                  <li key={t.name}>
                    <Link href={toolPath(t.name)} prefetch={false}><ToolLogo site={t.site} /><span><strong>{t.name}</strong><small>{t.price}</small></span><b aria-label={`Score ${t.score} out of 100`}>{t.score}</b></Link>
                  </li>
                ))}
              </ol>
              <Link className="cat-all" href={`/best/${slug}`} prefetch={false} aria-label={`See all in ${title}`}>
                <span className="cat-more">{rest.slice(2, 2 + MORE).map((t) => <ToolLogo key={t.name} site={t.site} />)}</span>
                {picky ? `${rest.length + 1} that fit` : `See all ${rest.length + 1}`}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!full.length && <div className="card empty"><p>Nothing here fits what you picked.</p><button type="button" className="btn" onClick={() => setNeeds(ANYTHING)}>Clear the filters</button></div>}
      {area === "popular" && <button type="button" className="btn board-all" onClick={() => setArea("all")}>Show all {jobs.length} categories</button>}
    </section>
  );
}
