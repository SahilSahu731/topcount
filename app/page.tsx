import { Answers } from "@/components/answers";
import { Films } from "@/components/films";
import { Guide } from "@/components/guide";
import { KitCards } from "@/components/kit-cards";
import { Instead } from "@/components/instead";
import { JobsBoard } from "@/components/jobs-board";
import { JsonLd } from "@/components/json-ld";
import { LeaderWall, type Leader } from "@/components/leader-wall";
import { LiveSoon } from "@/components/live-soon";
import { Numbers } from "@/components/numbers";
import { Page } from "@/components/page";
import { SearchButton } from "@/components/search-box";
import Link from "next/link";
import { LearnHome } from "@/components/learn-home";
import { Trio } from "@/components/trio";
import { Versus } from "@/components/versus";
import { Weights } from "@/components/weights";
import { matchCards, replaceCards } from "@/lib/cards";
import { pairsFor } from "@/lib/compare";
import { FAMOUS } from "@/lib/famous";
import { AREA_SLUGS, GUIDE_AREAS, jobCards } from "@/lib/job-cards";
import { learnItems } from "@/lib/learn";
import { GOALS } from "@/lib/starts";
import { findTopic } from "@/lib/topics";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";
import { JOBS } from "@/lib/tools";
import { Suspense, type CSSProperties } from "react";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;

export const metadata = pageMeta({
  title: "Best tools for every job, ranked and scored | TopCount", absolute: true, path: "/",
  description: "Find your next best app in three questions. The best tools for AI, video, design, notes and more, plus free app kits and live world rankings.",
});

const QUICK = [["/find", "Find my app"], ["/kits/student", "Student kit"], ["/next/skill", "Next skill"], ["/alternatives/chatgpt", "ChatGPT alternatives"], ["/free", "Free apps"]];
/** What the headline ends with, one after another. */
const NEXT = ["app", "skill", "language"];

export default async function Home() {
  const stats = await toolStats();
  const jobs = jobCards(stats);
  // First every winner, then every runner-up and so on, so each lane mixes categories.
  const leaders = [0, 1, 2, 3].flatMap((place) => jobs.flatMap((j): Leader[] => (j.tools[place] ? [{ name: j.tools[place].name, site: j.tools[place].site, job: j.title }] : [])));
  // One well-known pair per job, where both have a score.
  const duels = matchCards(JOBS.flatMap((job) => pairsFor(job).slice(0, 1)), stats).filter((m) => m.winner).slice(0, 6);
  const swaps = replaceCards(FAMOUS, stats);
  return (
    <Page>
      <JsonLd data={{ "@type": "WebSite", name: SITE_NAME, url: SITE_URL, publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon-512.png` } }} />
      <header className="hero" data-night="0.7">
        <div className="hero-text">
          <h1>{"Find your next best".split(" ").map((word, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{word} </span>)}<span className="next-word" style={{ "--i": 4 } as CSSProperties}>{NEXT.map((word, i) => <b key={word} aria-hidden={i > 0 || undefined} style={{ "--n": i } as CSSProperties}>{word}</b>)}</span></h1>
          <p>Apps scored on real ratings and use, kits that are ready to go, and a quick way to choose what to learn. Nobody can pay for a place.</p>
          <SearchButton className="hero-search" ideas={["edit a video", "take better notes", "design a poster", "write code", "stream music", "keep passwords safe"]}>Search for what you want to do</SearchButton>
          <nav className="hero-quick" aria-label="Popular">{QUICK.map(([href, label]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}</nav>
        </div>
        {leaders.length > 0 && <LeaderWall leaders={leaders} />}
      </header>
      <Guide jobs={jobs} areas={GUIDE_AREAS} title="Which app is right for you?" />
      <Trio jobs={jobs} />
      <JobsBoard jobs={jobs} groups={AREA_SLUGS} />
      <section><div className="head-row"><h2>Ready-made kits</h2><Link className="btn quiet" href="/kits" prefetch={false}>See all kits</Link></div><KitCards jobs={jobs} /></section>
      <LearnHome items={learnItems(findTopic("skill")!, stats)} goals={GOALS.skill} />
      {swaps.length > 0 && <Instead swaps={swaps} />}
      {duels.length > 0 && (
        <section className="versus">
          <div className="head-row"><h2>Can&apos;t decide between two?</h2><Link className="btn quiet" href="/compare" prefetch={false}>Compare any two</Link></div>
          <Versus matches={duels} />
        </section>
      )}
      <Numbers stats={stats} />
      <Suspense fallback={<section className="card skeleton" role="status" aria-label="Loading the world rankings" />}><Answers title="What people want to know" more /><Films /></Suspense>
      <LiveSoon />
      <Weights />
    </Page>
  );
}
