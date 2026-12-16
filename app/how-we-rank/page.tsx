import { Method } from "@/components/method";
import { Trail } from "@/components/json-ld";
import { Page } from "@/components/page";
import { PART_NAMES, WEIGHTS, type PartKey } from "@/lib/score";
import { pageMeta } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";
import type { CSSProperties } from "react";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const metadata = pageMeta({ title: "How we rank", path: "/how-we-rank", share: true, description: "How TopCount scores every tool out of 100, where the numbers come from, and what the rankings can't tell you." });

const HOW: Record<PartKey, string> = {
  ratings: "Average of Google Play and the App Store. A rating of 3 or less earns nothing and 5 earns everything. Apps with few ratings are pulled towards 4.3, so a handful of perfect scores can't win.",
  use: "The tool's best result out of Android downloads, website rank and Mac installs. Ten times as many people always adds the same amount, so giants don't drown out everyone else.",
  price: "Free earns all 15, a free plan 10.5, and paid 4.5. Free means the main tool costs nothing. If it sells optional extras, its page says which. A free tier too small for everyday use counts as paid.",
  devices: "Two points each for Windows, Mac, Linux, web and phone.",
};

export default async function HowWeRank() {
  return (
    <Page>
      <Trail steps={[["How we rank", "/how-we-rank"]]} />
      <section className="sum">
        <header><h1>How we rank</h1><p>Every tool gets a score out of 100 from the same sum. Nobody can pay for a place, and we never move a tool by hand.</p></header>
        <ul>
          {(Object.keys(WEIGHTS) as PartKey[]).map((k, i) => (
            <li key={k} style={{ "--h": WEIGHTS[k] / Math.max(...Object.values(WEIGHTS)), "--i": i } as CSSProperties}><b>{WEIGHTS[k]}</b><i aria-hidden="true" /><h2>{PART_NAMES[k]}</h2><p>{HOW[k]}</p></li>
          ))}
        </ul>
      </section>
      <section className="answers">
        <h2>What to keep in mind</h2>
        <div>
          <div><h3>Missing numbers aren&apos;t guessed</h3><p>Many computer programs have no store rating. That part then gets the average of its category, and the tool&apos;s page says so. A tool with no public number at all isn&apos;t scored.</p></div>
          <div><h3>We choose what to include</h3><p>The tools in each category, and which ones count as alternatives, are picked by hand. So are the weights above, and the short notes.</p></div>
          <div><h3>We haven&apos;t tested every tool</h3><p>The score sums up public numbers. It isn&apos;t a hands-on review, and it can&apos;t measure things like how private a service is.</p></div>
          <div><h3>The best one for you may score lower</h3><p>A small difference means little. Filter by your device and budget first, then compare the two or three that fit.</p></div>
        </div>
      </section>
      <Method stats={await toolStats()} />
    </Page>
  );
}
