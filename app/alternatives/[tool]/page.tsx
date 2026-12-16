import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Banner } from "@/components/banner";
import { Leave } from "@/components/leave";
import { Method } from "@/components/method";
import { Page } from "@/components/page";
import { Ranking } from "@/components/ranking";
import { ToolLogo } from "@/components/tool-bits";
import { ALTERNATIVES, findSwap, swapTitle, swapViews, type Swap } from "@/lib/alternatives";
import { compareSlug, toolPath } from "@/lib/compare";
import { day } from "@/lib/day";
import { heading } from "@/lib/headings";
import { LENS } from "@/lib/lens";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { toolStats, viewsFor, type RankedTool, type View } from "@/lib/tool-stats";
import { CHECKED, PLATFORMS, type Lens, type Platform } from "@/lib/tools";

// Built on the first visit and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ tool: string }> };

const join = (w: string[]) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w.at(-1)}`);
const ON: Record<Platform, string> = { Windows: "Windows", Mac: "Mac", Linux: "Linux", Web: "the web", Phone: "phones" };

/** The alternatives in ranked order, then any without a public number. */
const inOrder = (swap: Swap, view?: View) => {
  const ranked = view?.tools ?? [];
  return [...ranked, ...swap.others.filter((t) => !ranked.some((r) => r.name === t.name)).map((t) => ({ ...t, display: undefined }))];
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const swap = findSwap((await params).tool);
  if (!swap) return { title: "Page not found" };
  const names = inOrder(swap, swapViews(swap, viewsFor(swap.job, await toolStats()))[0]).slice(0, 4).map((t) => t.name);
  const free = swap.others.filter((t) => t.price === "Free").map((t) => t.name);
  return pageMeta({
    title: `${swapTitle(swap)}, ranked`,
    description: `Looking for a ${swap.tool.name} alternative? Compare ${join(names)} by price, platforms and popularity.${free.length ? ` Free options: ${join(free.slice(0, 3))}.` : ""}`,
    path: `/alternatives/${swap.slug}`,
  });
}

/** Questions people ask about leaving a tool, answered only from what we hold about each one. */
function answers(swap: Swap, order: ReturnType<typeof inOrder>, views: View[]) {
  const { tool, others } = swap;
  const free = order.filter((t) => t.price === "Free");
  const plans = order.filter((t) => t.price === "Free plan");
  const out: { q: string; a: string }[] = [];
  if (views.length) {
    const [first, second] = views[0].tools;
    if (views[0].lens === "best") out.push({ q: `What is the best alternative to ${tool.name}?`, a: `${first.name} scores highest at ${first.display} out of 100, ahead of ${second.name} at ${second.display}. The score combines store ratings, how many people use it, price and devices.` });
    const lead: Partial<Record<Lens, (t: RankedTool) => string>> = {
      phone: (t) => `On phones, ${t.name} leads with ${t.display} Android downloads.`,
      web: (t) => `On the web, ${t.name} leads with a website ranked ${t.display} in the world.`,
      mac: (t) => `On Mac, ${t.name} leads with ${t.display} new installs through Homebrew in the last 30 days.`,
    };
    const used = views.flatMap((v) => lead[v.lens]?.(v.tools[0]) ?? []);
    if (used.length) out.push({ q: `What is the most popular alternative to ${tool.name}?`, a: used.join(" ") });
  }
  out.push({
    q: `Is there a free alternative to ${tool.name}?`,
    a: free.length ? `Yes. ${join(free.map((t) => t.name))} ${free.length > 1 ? "are" : "is"} free.${plans.length ? ` ${join(plans.map((t) => t.name))} ${plans.length > 1 ? "have" : "has"} a free plan with paid upgrades.` : ""}`
      : plans.length ? `None of these are free, but ${join(plans.map((t) => t.name))} ${plans.length > 1 ? "have" : "has"} a free plan.` : "None of the alternatives we list are free.",
  });
  const gained = PLATFORMS.filter((p) => !tool.platforms.includes(p) && others.some((t) => t.platforms.includes(p)));
  for (const p of gained.length ? gained : (["Linux"] as const)) {
    const works = order.filter((t) => t.platforms.includes(p)).map((t) => t.name);
    if (works.length) out.push({ q: `Which ${tool.name} alternatives work on ${ON[p]}?`, a: `${join(works)}.${tool.platforms.includes(p) ? "" : ` ${tool.name} itself doesn't.`}` });
  }
  return out;
}

export default async function AlternativesPage({ params }: Props) {
  const swap = findSwap((await params).tool);
  if (!swap) notFound();
  const { tool, job, others } = swap;
  const stats = await toolStats();
  const views = swapViews(swap, viewsFor(job, stats));
  const order = inOrder(swap, views[0]);
  const faq = answers(swap, order, views);
  const more = ALTERNATIVES.filter((s) => s.job === job && s !== swap);
  return (
    <Page>
      <JsonLd data={{ "@type": "ItemList", name: `${tool.name} alternatives`, numberOfItems: order.length, itemListElement: order.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `https://${t.site}` })) }} />
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [[SITE_NAME, SITE_URL], [heading(job), `${SITE_URL}/best/${job.slug}`], [`${tool.name} alternatives`, `${SITE_URL}/alternatives/${swap.slug}`]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
      <JsonLd data={{ "@type": "FAQPage", mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <Banner title={`${tool.name} alternatives`} lead={<ToolLogo site={tool.site} />} facts={[[others.length, "alternatives"], ...(swap.free ? [[swap.free, "free to use"] as [number, string]] : [])]}>
        <p>Tools that can replace {tool.name}, best score first. Prices and platforms checked {day(CHECKED)}.</p>
      </Banner>
      {views.length > 0 && <Ranking key={swap.slug} title={`${tool.name} alternatives`} views={views} all={others} />}
      <section className="glance">
        <h2>{tool.name} and its alternatives at a glance</h2>
        <div className="card" tabIndex={0} role="region" aria-label="Comparison table">
          <table>
            <thead><tr><th scope="col">Tool</th><th scope="col">Price</th><th scope="col">Works on</th>{views[0] && <th scope="col">{LENS[views[0].lens].unit}</th>}<th scope="col">Side by side</th></tr></thead>
            <tbody>
              {order.map((t) => (
                <tr key={t.name}>
                  <th scope="row"><span><ToolLogo site={t.site} /><span><Link href={toolPath(t.name)} prefetch={false}>{t.name}</Link><small>{t.note}</small></span></span></th>
                  <td><span className={t.price === "Free" ? "price free" : "price"}>{t.price}</span></td>
                  <td>{t.platforms.join(", ")}</td>
                  {views[0] && <td>{t.display ?? <small>Not counted</small>}</td>}
                  <td><Link href={`/compare/${compareSlug(job, tool.name, t.name)}`} prefetch={false}>Compare with {tool.name}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="answers">
        <h2>Common questions</h2>
        <div>{faq.map(({ q, a }) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
      </section>
      <section className="leave-box">
        <div className="head-row"><h2>More alternatives</h2><Link className="btn quiet" href={`/best/${job.slug}`}>{heading(job)}</Link></div>
        <Leave swaps={more} />
      </section>
      <Method stats={stats} />
    </Page>
  );
}
