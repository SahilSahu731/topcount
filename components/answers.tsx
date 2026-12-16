import Link from "next/link";
import { answersTo } from "@/lib/answers";
import { CATEGORIES } from "@/lib/lists";
import { QUESTIONS } from "@/lib/questions";
import { SubjectIcon } from "./menu-bits";
import { Avatar, hasPhoto } from "./thumb";
import { TilePic } from "./tile";

const TILES = 4;
const ROW = 4;
/** Lower case, apart from short names like GDP. */
const small = (words: string) => words.split(" ").map((w) => (w === w.toUpperCase() ? w : w.toLowerCase())).join(" ");

/** Questions people ask, with today's answer. The first few fill a tile with their photo. */
export async function Answers({ title, count = QUESTIONS.length, more = false, framed = false }: { title: string; count?: number; /** Link to the rest. */ more?: boolean; /** Set on a black panel. */ framed?: boolean }) {
  const asked = QUESTIONS.slice(0, count);
  const found = await answersTo(asked);
  const ready = asked.flatMap((q) => { const answer = found.find((a) => a.slug === q.slug); return answer ? [{ ...q, answer }] : []; });
  if (!ready.length) return null;
  const tiles = ready.filter((r) => hasPhoto({ ...r.answer, value: 0 })).slice(0, TILES);
  // Whole rows only, so the grid never ends in a gap.
  const others = ready.filter((r) => !tiles.includes(r));
  const rest = others.slice(0, Math.max(others.length - (others.length % ROW), Math.min(others.length, ROW)));
  return (
    <section className={`answers${framed ? " framed" : ""}${more ? " home-answers" : ""}`}>
      <div className="head-row"><h2>{title}</h2>{more && <Link className="btn quiet" href="/rankings" prefetch={false}>See all world rankings</Link>}</div>
      {more && <nav className="subject-row" aria-label="World rankings by subject">{CATEGORIES.map((c) => <Link key={c.id} href={`/rankings?c=${c.id}`} prefetch={false}><SubjectIcon id={c.id} />{c.name}</Link>)}</nav>}
      <ul className="answer-tiles">
        {tiles.map(({ slug, question, list, answer }) => (
          <li key={slug}><Link href={`/${slug}`} prefetch={false}><TilePic item={{ ...answer, value: 0 }} /><span><small>{question}</small><strong>{answer.name}</strong><b>{answer.display.replace(/ pts$/, "")} {small(list.measure)}</b></span></Link></li>
        ))}
      </ul>
      <ul className="answer-rows">
        {rest.map(({ slug, question, list, answer }) => (
          <li key={slug}><Link href={`/${slug}`} prefetch={false}>{answer.image || answer.flag ? <Avatar item={{ ...answer, value: 0 }} /> : <SubjectIcon id={list.category} />}<span><small>{question}</small><strong>{answer.name}</strong><b>{answer.display.replace(/ pts$/, "")} {small(list.measure)}</b></span></Link></li>
        ))}
      </ul>
    </section>
  );
}
