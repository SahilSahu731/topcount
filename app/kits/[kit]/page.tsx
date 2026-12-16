import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { JsonLd, Trail } from "@/components/json-ld";
import { KitBoard } from "@/components/kit-board";
import { KitCards } from "@/components/kit-cards";
import { Page } from "@/components/page";
import { toolPath } from "@/lib/compare";
import { day } from "@/lib/day";
import { jobCards } from "@/lib/job-cards";
import { findKit, kitTools } from "@/lib/kits";
import { pageMeta, SITE_URL } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";
import { CHECKED } from "@/lib/tools";

// Built on the first visit and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ kit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const kit = findKit((await params).kit);
  if (!kit) return { title: "Page not found" };
  return pageMeta({ title: kit.title, description: kit.description, path: `/kits/${kit.slug}`, share: true });
}

export default async function KitPage({ params }: Props) {
  const kit = findKit((await params).kit);
  if (!kit) notFound();
  const jobs = jobCards(await toolStats());
  const parts = kit.parts.flatMap(([slug, why]) => { const job = jobs.find((j) => j.slug === slug); return job?.tools.length ? [{ why, job }] : []; });
  return (
    <Page>
      <Trail steps={[["Kits", "/kits"], [kit.name, `/kits/${kit.slug}`]]} />
      <JsonLd data={{ "@type": "ItemList", name: kit.title, itemListElement: kitTools(kit, jobs).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE_URL}${toolPath(t.name)}` })) }} />
      <Banner title={kit.title} facts={[[parts.length, "apps"]]}><p>The highest scored app for each job that is free or has a free plan. Change the device or price and the kit changes with it. Prices checked {day(CHECKED)}.</p></Banner>
      {parts.length > 0 ? <KitBoard slug={kit.slug} name={kit.name} start={kit.place} parts={parts} /> : <p className="card empty">The numbers aren&apos;t available right now. Try again in a minute.</p>}
      <section><div className="head-row"><h2>More kits</h2></div><KitCards jobs={jobs} except={kit.slug} /></section>
    </Page>
  );
}
