"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { BUDGETS, choose, placeName, PLACES, type Budget, type Place } from "@/lib/choose";
import { toolPath } from "@/lib/compare";
import type { JobCard } from "./jobs-board";
import { Pick } from "./pick";
import { Score } from "./score";
import { ShareButton } from "./share-button";
import { ToolLogo } from "./tool-bits";

/** A kit's apps, one for each part. Changing the device or price picks them again. */
export function KitBoard({ slug, name, parts, start = "any" }: { slug: string; name: string; start?: Place; parts: { why: string; job: JobCard }[] }) {
  const [place, setPlace] = useState<Place>(start);
  const [budget, setBudget] = useState<Budget>("plan");
  return (
    <section className="kit" aria-label={`${name} kit`}>
      <div className="filters">
        <Pick label="Device" options={PLACES.map(([value, label]) => ({ value, label: value === "any" ? "Any device" : label, device: value === "any" ? undefined : value === "android" || value === "iphone" ? "Phone" : value }))} value={place} set={place !== start} onChange={setPlace} />
        <Pick label="Price" options={BUDGETS.map(([value, label]) => ({ value, label: value === "any" ? "Any price" : label }))} value={budget} set={budget !== "plan"} onChange={setBudget} />
        <ShareButton title={`${name} kit`} path={`/kits/${slug}`} />
      </div>
      <ol>
        {parts.map(({ why, job }, i) => {
          const { tools: [best, next], gave } = choose(job.tools, place, budget);
          return (
            <li key={job.slug} style={{ "--i": i } as CSSProperties}>
              <div className="kit-why"><h2>{why}</h2><Link href={`/best/${job.slug}`} prefetch={false}>{`All ${job.tools.length} in ${job.title}`}</Link></div>
              <Link className="kit-pick" href={toolPath(best.name)} prefetch={false} key={best.name}><ToolLogo site={best.site} /><span><strong>{best.name}</strong><small>{gave === "price" ? `Nothing ${budget === "free" ? "completely free" : "free to start"} here, so this is the best paid one` : gave === "place" ? `We don't list one for ${placeName(place)} yet` : best.note}</small></span><em>{best.price}</em><Score value={best.score} /></Link>
              {next && <Link className="kit-or" href={toolPath(next.name)} prefetch={false}><small>or</small><ToolLogo site={next.site} /><strong>{next.name}</strong></Link>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
