import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CompareBand } from "@/components/compare-band";
import { JsonLd } from "@/components/json-ld";
import { Page } from "@/components/page";
import { Method } from "@/components/method";
import { ToolLogo, TrendTag } from "@/components/tool-bits";
import Link from "next/link";
import { compareSlug, findPair, isPopular, pairsFor, reasons, toolPath } from "@/lib/compare";
import type { StoreRating } from "@/lib/sources/appstore";
import type { Lens } from "@/lib/tools";
import { LENS } from "@/lib/lens";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { faceOff, numbersFor, toolStats, type Face, type RankedTool } from "@/lib/tool-stats";

// Built on the first visit and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pair = findPair((await params).pair);
  if (!pair) return { title: "Page not found" };
  const { job, a, b } = pair;
  return {
    ...pageMeta({
      title: `${a.name} vs ${b.name}: which is better?`,
      description: `${a.name} and ${b.name} side by side: ratings, downloads, price and where each one works, with a score out of 100 for both.`,
      path: `/compare/${compareSlug(job, a.name, b.name)}`,
    }),
    // Every pair works, but only the ones people look for belong in search results.
    robots: isPopular(pair) ? undefined : { index: false, follow: true },
  };
}

const WHERE: Partial<Record<Lens, string>> = { phone: "on phones", web: "on the web", mac: "on Mac" };
const join = (w: string[]) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w.at(-1)}`);

function summary(a: string, b: string, faces: Face[]) {
  const wins = (side: "a" | "b") => faces.filter((f) => f.winner === side).flatMap((f) => WHERE[f.lens] ?? []);
  const best = faces.find((f) => f.lens === "best" && f.a && f.b);
  const overall = best && (best.winner ? `${best.winner === "a" ? a : b} scores higher overall, ${[best.a!.display, best.b!.display].sort((x, y) => Number(y) - Number(x)).join(" to ")} out of 100.` : `They tie overall on ${best.a!.display} out of 100.`);
  const used = ([[a, wins("a")], [b, wins("b")]] as const).filter(([, w]) => w.length).map(([name, w]) => `${name} is more popular ${join(w)}.`);
  const even = faces.filter((f) => f.a && f.b && !f.winner).flatMap((f) => WHERE[f.lens] ?? []);
  const parts = [...(overall ? [overall] : []), ...used];
  if (even.length) parts.push(`They are about even ${join(even)}.`);
  return parts.join(" ") || "We have no ranking that counts both of these, so compare them on price and where they work.";
}

const Value = ({ tool, won, unit }: { tool?: RankedTool; won: boolean; unit: string }) => (
  <td className={won ? "won" : undefined}>{tool ? <><b>{tool.display}</b><small>{unit} <TrendTag trend={tool.trend} /></small></> : <small>No number</small>}</td>
);

const Stars = ({ of }: { of?: StoreRating | 0 }) => <td>{of ? <><b>{of.rating.toFixed(1)}</b><small>{of.votes.toLocaleString("en-US")} ratings</small></> : <small>No number</small>}</td>;

export default async function ComparePage({ params }: Props) {
  const pair = findPair((await params).pair);
  if (!pair) notFound();
  const { job, a, b } = pair;
  const slug = compareSlug(job, a.name, b.name);
  if (slug !== pair.slug) permanentRedirect(`/compare/${slug}`);
  const stats = await toolStats();
  const faces = faceOff(job, a, b, stats);
  const best = faces.find((f) => f.lens === "best");
  const counts = [a, b].map((t) => numbersFor(t, stats));
  const shops = ([["Google Play rating", counts.map((n) => n.play?.rating && { rating: n.play.rating, votes: n.play.votes })], ["App Store rating", counts.map((n) => n.ios)]] as const).filter(([, pair]) => pair.some(Boolean));
  const why = [{ tool: a, list: reasons(a, b) }, { tool: b, list: reasons(b, a) }].filter((x) => x.list.length);
  const others = pairsFor(job).filter((p) => p.slug !== slug);
  return (
    <Page>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [[SITE_NAME, SITE_URL], [job.title, `${SITE_URL}/best/${job.slug}`], [`${a.name} vs ${b.name}`, `${SITE_URL}/compare/${slug}`]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
      <div className="page-head mid"><h1>{a.name} vs {b.name}</h1><p>{summary(a.name, b.name, faces)}</p></div>
      <div className="clash">
        {([["a", a], ["b", b]] as const).map(([side, t]) => {
          const list = why.find((w) => w.tool === t)?.list;
          return (
            <section key={t.name} className={best?.winner === side ? "won" : undefined}>
              <ToolLogo site={t.site} />
              <h2><Link href={toolPath(t.name)}>{t.name}</Link></h2>
              <p>{t.note}</p>
              {best?.[side] && <b>{best[side].display}<small>out of 100</small></b>}
              {list && <div><h3>Pick {t.name} if</h3><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>}
              <a className="btn" href={`https://${t.site}`} target="_blank" rel="noreferrer" aria-label={`Visit the ${t.name} website`}>Visit site</a>
            </section>
          );
        })}
        <i aria-hidden="true">vs</i>
      </div>
      <table className="mirror">
        <thead><tr><th scope="col">{a.name}</th><td /><th scope="col">{b.name}</th></tr></thead>
        <tbody>
          {faces.filter((f) => f.lens !== "rated" && f.lens !== "best").map((f) => (
            <tr key={f.lens}>
              <Value tool={f.a} won={f.winner === "a"} unit={LENS[f.lens].row} />
              <th scope="row">
                {LENS[f.lens].unit}
                {f.a && f.b && f.a.bar + f.b.bar > 0 && <span className="tug" aria-hidden="true"><i style={{ width: `${(f.a.bar / (f.a.bar + f.b.bar)) * 100}%` }} /></span>}
              </th>
              <Value tool={f.b} won={f.winner === "b"} unit={LENS[f.lens].row} />
            </tr>
          ))}
          {shops.map(([name, [x, y]]) => <tr key={name}><Stars of={x} /><th scope="row">{name}</th><Stars of={y} /></tr>)}
          <tr><td>{a.price}</td><th scope="row">Price</th><td>{b.price}</td></tr>
          <tr><td>{a.platforms.join(", ")}</td><th scope="row">Works on</th><td>{b.platforms.join(", ")}</td></tr>
        </tbody>
      </table>
      <CompareBand key={slug} title="Compare two others" job={job} pairs={others} start={[a.name, b.name]} />
      <Method stats={stats} />
    </Page>
  );
}
