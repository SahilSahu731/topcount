import Link from "next/link";
import { choices, type Pair } from "@/lib/compare";
import type { Job } from "@/lib/tools";
import { ComparePicker } from "./compare-picker";
import { Logos } from "./menu-bits";

const MOST = 5;

/** Choose two tools on the left, or one of the well-known pairs on the right. */
export function CompareBand({ title, job, pairs, start }: { title: string; job: Job; pairs: Pair[]; start?: [string, string] }) {
  return (
    <section className="instead band">
      <div className="instead-pick"><h2>{title}</h2><p>Scores, price and devices side by side.</p><ComparePicker tools={choices(job)} start={start} /></div>
      <div className="instead-best">
        <ul>{pairs.slice(0, MOST).map((p) => <li key={p.slug}><Link href={`/compare/${p.slug}`} prefetch={false}><Logos sites={[p.a.site, p.b.site]} /><strong>{p.a.name} vs {p.b.name}</strong></Link></li>)}</ul>
        <Link className="btn" href={start ? `/best/${job.slug}` : "/compare"} prefetch={false}>{start ? `See all in ${job.title}` : "See all comparisons"}</Link>
      </div>
    </section>
  );
}
