import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Charts, type Chart } from "@/components/charts";
import { CompareBand } from "@/components/compare-band";
import { DeviceIcon } from "@/components/device-icon";
import { JsonLd } from "@/components/json-ld";
import { Page } from "@/components/page";
import { PriceBar, PriceKey } from "@/components/price-split";
import { Score, Star } from "@/components/score";
import { ToolLogo } from "@/components/tool-bits";
import { ALTERNATIVES } from "@/lib/alternatives";
import { compareSlug, findTool, pairsFor, toolPath } from "@/lib/compare";
import { day } from "@/lib/day";
import { heading } from "@/lib/headings";
import { LENS } from "@/lib/lens";
import { PART_NAMES, WEIGHTS, type Numbers } from "@/lib/score";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { ordinal, placesOf, type Place } from "@/lib/standing";
import { numbersFor, scoresFor, toolStats, viewsFor, type RankedTool, type View } from "@/lib/tool-stats";
import { CHECKED, PLATFORMS, type Lens, type Platform, type Tool } from "@/lib/tools";

// Built on the first visit and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ tool: string }> };

const join = (w: string[]) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w.at(-1)}`);
const ON: Record<Platform, string> = { Windows: "Windows", Mac: "Mac", Linux: "Linux", Web: "the web", Phone: "phones" };
const many = (n: number) => n.toLocaleString("en-US");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = findTool((await params).tool);
  if (!found) return { title: "Page not found" };
  const { tool, job } = found;
  const score = scoresFor(job, await toolStats()).get(tool.name);
  return pageMeta({
    title: `${tool.name}: ratings, price and best alternatives`,
    description: `${tool.note}. ${score ? `Scores ${Math.round(score.total)} out of 100. ` : ""}${tool.price}, on ${join(tool.platforms.map((p) => ON[p]))}. See ratings and the best alternatives.`,
    path: toolPath(tool.name),
  });
}

/** What each ranking counts, for "2nd of 13 for …". The overall place is already next to the score. */
const FOR: Partial<Record<Lens, string>> = { rated: "store ratings", phone: "Android downloads", web: "website popularity", mac: "Mac installs" };

/** What speaks for and against it, worked out only from its numbers. Price and devices have their own cards. */
function signals(n: Numbers, places: Place[]) {
  const good: string[] = [];
  const mind: string[] = [];
  const ratings = [n.play?.rating && ([n.play.rating, "Google Play"] as const), n.ios && ([n.ios.rating, "the App Store"] as const)].filter((x) => !!x);
  for (const [r, shop] of ratings) (r >= 4.5 ? good : r < 4 ? mind : []).push(`Rated ${r.toFixed(1)} out of 5 on ${shop}`);
  for (const { lens, place, of, joint } of places) {
    if (!FOR[lens]) continue;
    const text = `${joint ? `Joint ${ordinal(place)}` : ordinal(place)} of ${of} for ${FOR[lens]}`;
    if (place <= Math.max(1, Math.floor(of / 3))) good.push(text);
    else if (place > Math.ceil((of * 2) / 3)) mind.push(text);
  }
  if (n.mac?.trend === "rising") good.push("Mac installs are rising");
  if (n.mac?.trend === "falling") mind.push("Mac installs are falling");
  if (!ratings.length) mind.push("It has no store rating we can check");
  return { good, mind };
}

const SHOWN = 8;
/** Its category ranked on each measure, always with the tool itself in view. */
const chartsFor = (tool: Tool, views: View[]): Chart[] => views.flatMap(({ lens, tools }) => {
  const at = tools.findIndex((t) => t.name === tool.name);
  if (at < 0) return [];
  const rows = tools.map((t) => ({ name: t.name, site: t.site, job: t.price, display: t.display, place: tools.findIndex((o) => o.display === t.display) + 1, bar: lens === "best" ? Number(t.display) / 100 : t.bar || undefined }));
  return [{ id: lens, tab: LENS[lens].tab, about: LENS[lens].about, rows: at < SHOWN ? rows.slice(0, SHOWN) : [...rows.slice(0, SHOWN - 1), rows[at]] }];
});

const FREE = { Free: "Yes. The main tool costs nothing.", "Free plan": "Partly. You can start for free, and some features need a paid plan.", Paid: "No. You need to pay to keep using it." };

/** The best tool for each reason someone may want a different one. */
function instead(tool: Tool, others: RankedTool[]) {
  const picks: { why: string; pick?: RankedTool }[] = [
    { why: "Highest score", pick: others[0] },
    { why: "Best free choice", pick: others.find((t) => t.price === "Free") },
    { why: "Best rated", pick: [...others].filter((t) => t.rating).sort((a, b) => b.rating! - a.rating!)[0] },
    ...PLATFORMS.filter((p) => !tool.platforms.includes(p)).map((p) => ({ why: `Works on ${ON[p]}`, pick: others.find((t) => t.platforms.includes(p)) })),
  ];
  const out: { why: string[]; pick: RankedTool }[] = [];
  for (const { why, pick } of picks) {
    if (!pick) continue;
    const same = out.find((o) => o.pick === pick);
    if (same) same.why.push(why);
    else out.push({ why: [why], pick });
  }
  return out.slice(0, 3);
}

export default async function ToolPage({ params }: Props) {
  const found = findTool((await params).tool);
  if (!found) notFound();
  const { tool, job } = found;
  const stats = await toolStats();
  const n = numbersFor(tool, stats);
  const score = scoresFor(job, stats).get(tool.name);
  const views = viewsFor(job, stats);
  const ranked = views.find((v) => v.lens === "best")?.tools ?? [];
  const places = placesOf(tool, views);
  const overall = places.find((p) => p.lens === "best");
  const swap = ALTERNATIVES.find((s) => s.tool === tool);
  const others = ranked.filter((t) => t.name !== tool.name);
  // Where we have hand-picked real alternatives, only those are suggested.
  const pool = swap ? others.filter((t) => swap.others.some((o) => o.name === t.name)) : [];
  const picks = instead(tool, pool);
  const { good, mind } = signals(n, places);
  const charts = chartsFor(tool, views);
  const rival = picks[0]?.pick ?? others[0] ?? job.tools.find((t) => t !== tool)!;
  const pairs = pairsFor(job).filter((p) => p.a === tool || p.b === tool).slice(0, 4);
  const sources = [
    n.play?.rating && { name: "Google Play rating", value: `${n.play.rating.toFixed(1)} out of 5`, small: `${many(n.play.votes)} ratings`, href: `https://play.google.com/store/apps/details?id=${tool.play}`, from: "Google Play" },
    n.ios && { name: "App Store rating", value: `${n.ios.rating.toFixed(1)} out of 5`, small: `${many(n.ios.votes)} US ratings`, href: `https://apps.apple.com/us/app/id${tool.ios}`, from: "App Store" },
    n.play && { name: "Android downloads", value: n.play.label, small: "all time, worldwide", href: `https://play.google.com/store/apps/details?id=${tool.play}`, from: "Google Play" },
    n.web && { name: "World website rank", value: `#${many(n.web)}`, small: "of one million sites", href: "https://tranco-list.eu/", from: "Tranco" },
    n.mac && { name: "Mac installs", value: many(n.mac.installs), small: "last 30 days, Homebrew only", href: `https://formulae.brew.sh/cask/${tool.brew}`, from: "Homebrew" },
  ].filter((x) => !!x);
  return (
    <Page>
      <JsonLd data={{ "@type": "SoftwareApplication", name: tool.name, description: tool.note, url: `https://${tool.site}`, applicationCategory: job.title, operatingSystem: tool.platforms.join(", "), ...(tool.price === "Free" && { offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } }) }} />
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [[SITE_NAME, SITE_URL], [heading(job), `${SITE_URL}/best/${job.slug}`], [tool.name, `${SITE_URL}${toolPath(tool.name)}`]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
      <header className="tool-hero">
        <div className="tool-id">
          <ToolLogo site={tool.site} />
          <p><Link href={`/best/${job.slug}`} prefetch={false}>{job.title}</Link></p>
          <h1>{tool.name}</h1>
          <p>{tool.note}.</p>
          <p className="links">
            <a className="btn" href={`https://${tool.site}`} target="_blank" rel="noreferrer">Visit site</a>
            {swap && <Link href={`/alternatives/${swap.slug}`} prefetch={false}>{swap.others.length} alternatives</Link>}
          </p>
        </div>
        <div className="score-card">
          {score && overall ? (
            <>
              <div><Score value={Math.round(score.total)} large /><p><strong>{overall.joint ? "Joint " : ""}{ordinal(overall.place)} of {overall.of}</strong>in {job.title}</p></div>
              <ul>
                {score.parts.map((p) => (
                  <li key={p.key}>
                    <span><strong>{PART_NAMES[p.key]}</strong><b>{Math.round((p.points * WEIGHTS[p.key]) / 100)}<small> of {WEIGHTS[p.key]}</small></b></span>
                    <i style={{ "--w": `${p.points}%` } as CSSProperties} />
                    {p.assumed && <small>No public number, so it gets its category&apos;s average</small>}
                  </li>
                ))}
              </ul>
              <p>Nobody can pay to change this. <Link href="/how-we-rank" prefetch={false}>How we rank</Link></p>
            </>
          ) : <><h2>No score yet</h2><p>There are too few public numbers about {tool.name} to score it fairly. <Link href="/how-we-rank" prefetch={false}>How we rank</Link></p></>}
        </div>
      </header>
      {sources.length > 0 && (
        <ul className="figures" aria-label={`${tool.name} in numbers`}>
          {sources.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer"><span>{s.name}</span><b>{s.name.includes("rating") && <Star />}{s.value}</b><small>{s.small}</small><em>Open {s.from}</em></a></li>)}
        </ul>
      )}
      {charts.length > 0 && (
        <section className="standing">
          <h2>How {tool.name} compares</h2>
          <div>
            <Charts charts={charts} mine={tool.name} />
            <div className="card signals">
              {good.length > 0 && <><h3>In its favour</h3><ul className="ticks">{good.map((x) => <li key={x}>{x}</li>)}</ul></>}
              {mind.length > 0 && <><h3>Against it</h3><ul className="ticks minus">{mind.map((x) => <li key={x}>{x}</li>)}</ul></>}
              {!good.length && !mind.length && <><h3>Middle of the pack</h3><p>None of its numbers stand out in either direction.</p></>}
              <Link className="btn" href={`/best/${job.slug}`} prefetch={false}>See all {job.tools.length} tools</Link>
            </div>
          </div>
        </section>
      )}
      <section className="two">
        <div className="card answer">
          <h2>Is {tool.name} free?</h2>
          <p>{FREE[tool.price]}{tool.extra && ` ${tool.extra}.`}</p>
          <h3>Prices across {job.tools.length} tools like it</h3>
          <PriceKey />
          <PriceBar tools={job.tools} name={job.title} />
          <p className="proof">Checked {day(CHECKED)}. Look at its own site before you pay.</p>
        </div>
        <div className="card answer">
          <h2>Where does {tool.name} work?</h2>
          <ul className="devices">
            {PLATFORMS.map((p) => {
              const has = tool.platforms.includes(p);
              const other = has ? undefined : pool.find((t) => t.platforms.includes(p));
              return <li key={p} data-has={has}><DeviceIcon of={p} /><strong>{p}</strong>{has ? <span>Yes</span> : other ? <span>No, try <Link href={toolPath(other.name)} prefetch={false}>{other.name}</Link></span> : <span>No</span>}</li>;
            })}
          </ul>
        </div>
      </section>
      {picks.length > 0 && (
        <section className="picks">
          <h2>Instead of {tool.name}</h2>
          <ul>
            {picks.map(({ why: reason, pick }) => (
              <li className="card" key={pick.name}>
                <small>{reason.map((r, i) => (i ? r[0].toLowerCase() + r.slice(1) : r)).join(", ")}</small>
                <Link href={toolPath(pick.name)} prefetch={false}><ToolLogo site={pick.site} /><strong>{pick.name}</strong>{pick.score !== undefined && <Score value={pick.score} />}</Link>
                <p>{pick.note}</p>
                <Link className="side-link" href={`/compare/${compareSlug(job, tool.name, pick.name)}`} prefetch={false}>{tool.name} vs {pick.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <CompareBand key={tool.name} title={`Compare ${tool.name}`} job={job} pairs={pairs} start={[tool.name, rival.name]} />
    </Page>
  );
}
