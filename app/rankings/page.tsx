import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, Suspense } from "react";
import { Answers } from "@/components/answers";
import { AutoRefresh, Surprise } from "@/components/front-extras";
import { Game, type Pool } from "@/components/game";
import { JsonLd } from "@/components/json-ld";
import { Page } from "@/components/page";
import { LiveBoard } from "@/components/live-board";
import { Summit } from "@/components/summit";
import { Wing } from "@/components/wing";
import { getList } from "@/lib/get-list";
import { getLive } from "@/lib/live";
import { CATEGORIES, findList, LISTS, type CategoryId } from "@/lib/lists";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { listsIn } from "@/lib/tiles";

export const dynamic = "force-dynamic";

const QUESTIONS: Record<string, string> = {
  "richest-people": "Who is richer?",
  "most-populated-countries": "Which country has more people?",
  "tallest-buildings": "Which building is taller?",
  "most-international-goals": "Who scored more for their country?",
  "most-followed-instagram-accounts": "Who has more Instagram followers?",
  "biggest-economies": "Which economy is bigger?",
  "most-played-steam-games": "Which game has more players right now?",
  "highest-mountains": "Which mountain is higher?",
};

type Props = { searchParams: Promise<{ c?: string | string[] }> };

const ABOUT: Record<CategoryId, { title: string; description: string }> = {
  live: { title: "Live rankings: games, crypto, earthquakes and scores", description: "Numbers changing right now: the most played Steam games, crypto prices, football and cricket scores, earthquakes and the most read Wikipedia articles." },
  cinema: { title: "Top movies and shows: box office and Netflix", description: "The biggest movies of the year, the highest grossing Hollywood, Indian and Hindi films, and what people are watching on Netflix this week." },
  sport: { title: "Sport rankings: football, cricket and the FIFA table", description: "Premier League and Indian Super League tables, top goalscorers, the FIFA world ranking and the most centuries in international cricket." },
  tech: { title: "Tech rankings: companies, YouTube, Instagram and AI", description: "The biggest tech companies, most subscribed YouTube channels, most liked videos, most followed Instagram accounts and most downloaded AI models." },
  places: { title: "Biggest countries, cities, economies and mountains", description: "The most populated countries, biggest economies and cities, the biggest cities in India, Indian states by economy and the highest mountains." },
  records: { title: "Richest people, tallest buildings and statues", description: "The richest people in the world and in India, updated through the day, plus the tallest buildings and statues on Earth." },
};

const pick = async (searchParams: Props["searchParams"]) => {
  const { c } = await searchParams;
  return CATEGORIES.find((x) => x.id === c);
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const category = await pick(searchParams);
  return category
    ? pageMeta({ ...ABOUT[category.id], title: `${ABOUT[category.id].title} | ${SITE_NAME}`, absolute: true, path: `/rankings?c=${category.id}` })
    : pageMeta({
        title: "Live world rankings: top 10s of everything", path: "/rankings",
        description: "Who’s number one right now? Live top 10s of the richest people, biggest movies, football tables, most played games, tallest buildings and more.",
      });
}

export default async function Rankings({ searchParams }: Props) {
  const category = await pick(searchParams);
  const groups = CATEGORIES.filter((c) => !category || c === category).map((c) => ({ ...c, lists: listsIn(c.id) })).filter((g) => g.lists.length);
  return (
    <Page>
      <AutoRefresh />
      <JsonLd data={{
        "@type": "ItemList", name: category ? category.name : "Live world rankings",
        itemListElement: groups.flatMap((g) => g.lists).map((l, i) => ({ "@type": "ListItem", position: i + 1, name: `Top 10 ${l.title}`, url: `${SITE_URL}/${l.slug}` })),
      }} />
      <Summit>
        <h1>{category ? category.name : "Who’s number one?"}</h1>
        <p>Live top 10s of the richest, tallest, biggest and most watched.</p>
        <nav className="tabs" aria-label="Categories">
          <Link href="/rankings" prefetch={false} aria-current={category ? undefined : "page"}>Everything</Link>
          {CATEGORIES.map((x) => <Link key={x.id} href={`/rankings?c=${x.id}`} aria-current={x.id === category?.id ? "page" : undefined}>{x.name}</Link>)}
          <Surprise slugs={LISTS.map((l) => l.slug)} />
        </nav>
      </Summit>
      {!category && <Suspense fallback={<section className="card skeleton" role="status" aria-label="Loading the answers" />}><Answers title="What people ask" count={12} framed /></Suspense>}
      {(!category || category.id === "live") && (
        <Suspense fallback={<section className="board card skeleton" aria-label="Loading live numbers" />}><Live /></Suspense>
      )}
      {groups.map((g, i) => (
        <Fragment key={g.id}>
          <Wing title={g.name === "Live now" ? "Changing right now" : g.name} lists={g.lists} plain={g === groups[0] && category !== undefined && category.id !== "live"} />
          {!category && i === 1 && <Suspense fallback={<section className="game" />}><GameBand /></Suspense>}
        </Fragment>
      ))}
    </Page>
  );
}

async function Live() {
  return <LiveBoard initial={await getLive(1500)} />;
}

async function GameBand() {
  const pools = await Promise.all(
    Object.entries(QUESTIONS).map(async ([slug, question]): Promise<Pool | null> => {
      const list = findList(slug);
      const data = list && (await getList(list).catch(() => null));
      const items = data ? data.items.slice(0, 15).filter((i) => i.image || i.flag) : [];
      return items.length > 5 ? { question, items } : null;
    }),
  );
  const ready = pools.filter((p) => p !== null);
  return ready.length ? <Game pools={ready} /> : <section className="game game-start"><h2>The game is taking a break</h2><p>Its sources aren&apos;t responding. Try again in a minute.</p></section>;
}
