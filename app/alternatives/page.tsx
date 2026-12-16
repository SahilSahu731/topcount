import { Instead } from "@/components/instead";
import { Leave } from "@/components/leave";
import { Trail } from "@/components/json-ld";
import { Page } from "@/components/page";
import { ALTERNATIVES } from "@/lib/alternatives";
import { replaceCards } from "@/lib/cards";
import { FAMOUS } from "@/lib/famous";
import { pageMeta } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";
import { JOBS } from "@/lib/tools";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const metadata = pageMeta({
  title: "Free and paid alternatives to popular apps", path: "/alternatives", share: true,
  description: "Find a free or cheaper alternative to ChatGPT, Photoshop, Canva, Notion, Premiere and more, ranked by ratings and real use.",
});

export default async function AllAlternatives() {
  const cards = replaceCards(FAMOUS, await toolStats());
  return (
    <Page>
      <Trail steps={[["Alternatives", "/alternatives"]]} />
      <header className="page-head mid"><h1>Alternatives to popular apps</h1><p>Pick the app you want to leave. We only list tools that do the same job.</p></header>
      {cards.length > 0 && <Instead swaps={cards} alone />}
      <section className="leave-all">
        <h2>Every app we have alternatives for</h2>
        <div>
          {JOBS.map((job) => {
            const swaps = ALTERNATIVES.filter((s) => s.job === job);
            return swaps.length > 0 && <div className="card" key={job.slug}><h3>{job.title}</h3><Leave swaps={swaps} /></div>;
          })}
        </div>
      </section>
    </Page>
  );
}
