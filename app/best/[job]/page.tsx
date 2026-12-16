import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { CompareBand } from "@/components/compare-band";
import { Page } from "@/components/page";
import { Leave } from "@/components/leave";
import { Method } from "@/components/method";
import { Logos } from "@/components/menu-bits";
import { Podium } from "@/components/podium";
import { Ranking } from "@/components/ranking";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { ALTERNATIVES } from "@/lib/alternatives";
import { pairsFor, toolPath } from "@/lib/compare";
import { heading } from "@/lib/headings";
import { toolStats, viewsFor } from "@/lib/tool-stats";
import { findJob, JOBS } from "@/lib/tools";

// Built on the first visit and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ job: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = findJob((await params).job);
  if (!job) return { title: "Page not found" };
  const stats = await toolStats();
  const names = (viewsFor(job, stats)[0]?.tools ?? job.tools).slice(0, 3).map((t) => t.name);
  return pageMeta({
    title: `${heading(job)}, ranked and scored`,
    description: `${names.join(", ")} and more, scored on ratings, real use, price and devices. Filter by free and by device.`,
    path: `/best/${job.slug}`,
  });
}

export default async function JobPage({ params }: Props) {
  const job = findJob((await params).job);
  if (!job) notFound();
  const stats = await toolStats();
  const views = viewsFor(job, stats);
  const tools = views[0]?.tools ?? [];
  const swaps = ALTERNATIVES.filter((s) => s.job === job);
  return (
    <Page>
      {views.length > 0 ? (
        <>
          <JsonLd data={{ "@type": "ItemList", name: heading(job), itemListElement: tools.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE_URL}${toolPath(t.name)}` })) }} />
          <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [[SITE_NAME, SITE_URL], [job.title, `${SITE_URL}/best/${job.slug}`]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
          <Podium heading={heading(job)} tools={tools} />
          <Ranking key={job.slug} title={job.title} views={views} all={job.tools} />
        </>
      ) : <div className="page-head"><h1>{heading(job)}</h1><p>The numbers aren&apos;t available right now. Try again in a few minutes.</p></div>}
      <CompareBand title="Compare any two" job={job} pairs={pairsFor(job)} />
      {swaps.length > 0 && (
        <section className="leave-box"><h2>Looking for an alternative?</h2><Leave swaps={swaps} /></section>
      )}
      <Method stats={stats} />
      <nav className="others" aria-label="Other jobs">
        {JOBS.filter((j) => j !== job).map((j) => <Link key={j.slug} href={`/best/${j.slug}`} prefetch={false}><Logos sites={j.tools.slice(0, 3).map((t) => t.site)} /><strong>{j.title}</strong></Link>)}
      </nav>
    </Page>
  );
}
