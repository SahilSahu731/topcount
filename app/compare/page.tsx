import { Trail } from "@/components/json-ld";
import { Page } from "@/components/page";
import { Versus } from "@/components/versus";
import { matchCards } from "@/lib/cards";
import { pairsFor } from "@/lib/compare";
import { FAMOUS_PAIRS } from "@/lib/famous";
import { JOB_GROUPS } from "@/lib/groups";
import { pageMeta } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const metadata = pageMeta({
  title: "Compare apps side by side", path: "/compare", share: true,
  description: "ChatGPT vs Claude, Canva vs Figma, Spotify vs Apple Music and more: ratings, popularity, price and devices side by side.",
});

export default async function AllComparisons() {
  const stats = await toolStats();
  return (
    <Page>
      <Trail steps={[["Compare", "/compare"]]} />
      <header className="page-head mid"><h1>Compare apps side by side</h1><p>The match-ups people ask about most, with the higher score on black. Open one to change either tool.</p></header>
      <Versus matches={matchCards(FAMOUS_PAIRS.slice(0, 6), stats)} />
      {JOB_GROUPS.map((group) => (
        <section className="versus" key={group.id}><h2>{group.title}</h2><Versus small matches={matchCards(group.jobs.flatMap(pairsFor), stats)} /></section>
      ))}
    </Page>
  );
}
