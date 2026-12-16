import Link from "next/link";
import type { CSSProperties } from "react";
import { Banner } from "@/components/banner";
import { JsonLd } from "@/components/json-ld";
import { Page } from "@/components/page";
import { Score } from "@/components/score";
import { ToolLogo } from "@/components/tool-bits";
import { toolPath } from "@/lib/compare";
import { day } from "@/lib/day";
import { evenRows } from "@/lib/even-rows";
import { JOB_GROUPS } from "@/lib/groups";
import { pageMeta, SITE_URL } from "@/lib/site";
import { toolStats, viewsFor } from "@/lib/tool-stats";
import { CHECKED, JOBS } from "@/lib/tools";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const metadata = pageMeta({
  title: "Best free apps and software for every job", path: "/free", share: true,
  description: "The best apps that cost nothing to use, for video editing, design, notes, music, PDFs and more. Ranked by ratings and real use.",
});

const MOST = 4;
const ACROSS = 3;

export default async function FreeApps() {
  const stats = await toolStats();
  const groups = JOB_GROUPS.map((g) => ({
    ...g,
    jobs: g.jobs.map((job) => ({ job, tools: (viewsFor(job, stats).find((v) => v.lens === "best")?.tools ?? []).filter((t) => t.price === "Free") })).filter((j) => j.tools.length)
      // Full cards sit together, so short ones do not leave holes beside them.
      .sort((a, b) => Math.min(b.tools.length, MOST) - Math.min(a.tools.length, MOST)),
  })).filter((g) => g.jobs.length);
  const all = groups.flatMap((g) => g.jobs.flatMap((j) => j.tools.slice(0, MOST)));
  return (
    <Page>
      <JsonLd data={{ "@type": "ItemList", name: "Best free apps and software", itemListElement: all.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE_URL}${toolPath(t.name)}` })) }} />
      <Banner title="Best free apps for every job" facts={[[JOBS.flatMap((j) => j.tools).filter((t) => t.price === "Free").length, "free tools"], [groups.reduce((n, g) => n + g.jobs.length, 0), "categories"]]}>
        <p>The main tool costs nothing here. No trials, and no free plans with tight limits. If one sells optional extras, its page says which. Prices checked {day(CHECKED)}.</p>
      </Banner>
      {!groups.length && <p className="card empty">The numbers aren&apos;t available right now. Try again in a minute.</p>}
      {groups.map((g) => (
        <section key={g.id} className="free-area">
          <h2>{g.title}</h2>
          <ul className="cats spread">
            {g.jobs.map(({ job, tools: [first, ...rest] }, i, { length }) => (
              <li className="card" key={job.slug} style={{ "--c": evenRows(length, ACROSS)[i], "--i": i } as CSSProperties}>
                <h3><Link href={`/best/${job.slug}`} prefetch={false}>{job.title}<svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></h3>
                <ol>
                  <li className="cat-first"><Link href={toolPath(first.name)} prefetch={false}><ToolLogo site={first.site} /><span><strong>{first.name}</strong><small>{first.note}</small></span><Score value={first.score ?? 0} /></Link></li>
                  {rest.slice(0, MOST - 1).map((t) => (
                    <li key={t.name} className="cat-line"><Link href={toolPath(t.name)} prefetch={false}><ToolLogo site={t.site} /><span><strong>{t.name}</strong><small>{t.note}</small></span><b aria-label={`Score ${t.score} out of 100`}>{t.score}</b></Link></li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
