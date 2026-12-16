import { toolPath } from "@/lib/compare";
import { format } from "@/lib/format";
import { JOB_GROUPS } from "@/lib/groups";
import { risingTools, viewsFor, numbersFor, type Stats } from "@/lib/tool-stats";
import { JOBS } from "@/lib/tools";
import Link from "next/link";
import { countPrice } from "./price-split";
import { Race, type RaceChart } from "./race";
import { ToolLogo } from "./tool-bits";

const TOP = 10;
/** Below this, a high rating says little. */
const MIN_VOTES = 100_000;

function chartsFrom(stats: Stats): RaceChart[] {
  const tools = JOBS.flatMap((job) => {
    const best = viewsFor(job, stats).find((v) => v.lens === "best")?.tools ?? [];
    return best.map((t) => {
      const n = numbersFor(t, stats);
      return { name: t.name, site: t.site, score: t.score ?? 0, rating: t.rating ?? 0, job: job.title, votes: (n.play?.votes ?? 0) + (n.ios?.votes ?? 0), mac: n.mac?.installs ?? 0 };
    });
  });
  type Row = (typeof tools)[number];
  /** `step` rounds the bottom of a chart whose numbers are too close together to start at zero. */
  const top = (value: (r: Row) => number, display: (r: Row) => string, from = tools, step = 0) => {
    const rows = from.filter((r) => value(r) > 0).sort((a, b) => value(b) - value(a) || b.votes - a.votes).slice(0, TOP);
    if (!rows.length) return { rows: [] };
    const high = value(rows[0]);
    const low = step && Math.floor(value(rows.at(-1)!) / step - 1) * step;
    return { ...(step ? { floor: String(Number(low.toFixed(2))) } : null), rows: rows.map((r) => ({ name: r.name, site: r.site, job: r.job, display: display(r), level: (value(r) - low) / (high - low) })) };
  };
  const rising = risingTools(stats).slice(0, TOP);
  return [
    { id: "reviewed", tab: "Most reviewed", says: "ratings left for", about: "Ratings on Google Play and the App Store together. The App Store part is US only.", ...top((r) => r.votes, (r) => format(r.votes, "count")) },
    { id: "score", tab: "Highest score", says: "out of 100 for", about: "Our score, from ratings, use, price and devices.", ...top((r) => r.score, (r) => String(r.score), tools, 5) },
    { id: "rated", tab: "Best rated", says: "out of 5 for", about: `Average of Google Play and the App Store, for apps with over ${MIN_VOTES.toLocaleString("en-US")} ratings.`, ...top((r) => r.rating, (r) => r.rating.toFixed(2), tools.filter((r) => r.votes >= MIN_VOTES), 0.05) },
    { id: "mac", tab: "Mac installs", says: "new Mac installs of", about: "Installs through Homebrew in the last 30 days, mostly by developers.", ...top((r) => r.mac, (r) => format(r.mac, "count")) },
    { id: "rising", tab: "Climbing fast", says: "growth for", about: "Growth in share of Mac installs over the last 30 days, against the two months before.", rows: rising.map(({ tool, job, change }) => ({ name: tool.name, site: tool.site, job: job.title, display: `+${Math.round(change * 100)}%`, level: change / rising[0].change })) },
  ].filter((c) => c.rows.length >= 3);
}

/** How many of an area's best free tools are shown. */
const PICKS = 4;

/** The leaders of each measure across all categories, then how much of each area costs nothing, with its best free tools. */
export function Numbers({ stats }: { stats: Stats }) {
  const charts = chartsFrom(stats);
  const all = JOBS.flatMap((j) => j.tools);
  return (
    <section className="numbers">
      {charts.length > 0 && <Race charts={charts} />}
      <div className="cost">
        <div>
          <h3><b>{countPrice(all, "Free")}</b> of {all.length} tools cost nothing</h3>
          <Link className="btn" href="/free" prefetch={false}>See the best free apps</Link>
        </div>
        <ul>
          {JOB_GROUPS.map((g) => {
            const tools = g.jobs.flatMap((j) => j.tools);
            const free = countPrice(tools, "Free");
            const picks = g.jobs.flatMap((j) => viewsFor(j, stats).find((v) => v.lens === "best")?.tools.find((t) => t.price === "Free") ?? []).sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, PICKS);
            return (
              <li key={g.id}>
                <span className="cost-area"><strong>{g.title}</strong><small>{free} of {tools.length} free</small></span>
                <span className="cost-bar" aria-hidden="true"><i style={{ width: `${(free / tools.length) * 100}%` }} /></span>
                <span className="cost-picks">{picks.map((t) => <Link key={t.name} href={toolPath(t.name)} prefetch={false} aria-label={t.name} title={t.name}><ToolLogo site={t.site} /></Link>)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
