import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { evenRows } from "@/lib/even-rows";
import { getListSoon } from "@/lib/get-list";
import { isLive, type ListDef } from "@/lib/lists";
import { shortName } from "@/lib/short-name";
import { sentence } from "@/lib/tiles";
import { SubjectIcon } from "./menu-bits";
import { Avatar } from "./thumb";
import { fillsTile, TilePic } from "./tile";

const TILES = 4;

async function Loaded({ lists }: { lists: ListDef[] }) {
  const found = await Promise.all(lists.map(async (list) => {
    const lead = (await getListSoon(list))?.items[0];
    return lead ? { list, lead, name: shortName(lead, list.slug) } : null;
  }));
  const ready = found.filter((l) => l !== null);
  if (!ready.length) return <p className="card empty">These sources aren&apos;t responding right now.</p>;
  // Lists led by a photo or poster come first, as tiles. With few of those, flags and logos fill the row.
  const order = [...ready.filter((r) => fillsTile(r.lead)), ...ready.filter((r) => !fillsTile(r.lead) && (r.lead.image || r.lead.flag)), ...ready.filter((r) => !r.lead.image && !r.lead.flag)];
  const tiles = order.slice(0, TILES);
  const rest = order.slice(TILES);
  const spans = evenRows(rest.length, TILES);
  return (
    <>
      <ul className="answer-tiles" style={{ "--n": tiles.length } as CSSProperties}>
        {tiles.map(({ list, lead, name }) => (
          <li key={list.slug}><Link className={fillsTile(lead) ? undefined : "plain"} href={`/${list.slug}`} prefetch={false}><TilePic item={lead} />{isLive(list) && <span className="live">Live</span>}<span><small>{sentence(list.title)}</small><strong>{name}</strong><b>{lead.display}</b></span></Link></li>
        ))}
      </ul>
      {rest.length > 0 && (
        <ul className="answer-rows spread">
          {rest.map(({ list, lead, name }, i) => (
            <li key={list.slug} style={{ "--c": spans[i] } as CSSProperties}><Link href={`/${list.slug}`} prefetch={false}>{lead.image || lead.flag ? <Avatar item={lead} /> : <SubjectIcon id={list.category} />}<span><small>{sentence(list.title)}</small><strong>{name}</strong><b>{lead.display}</b></span></Link></li>
          ))}
        </ul>
      )}
    </>
  );
}

/** One category of world lists. Each card shows who leads and opens the full ranking. */
export const Wing = ({ title, lists, plain = false }: { title: string; lists: ListDef[]; /** The page title already names this category. */ plain?: boolean }) => (
  <section className="wing" aria-label={title}>
    {!plain && <h2>{title}</h2>}
    <Suspense fallback={<div className="card skeleton" role="status" aria-label="Loading the latest numbers" />}><Loaded lists={lists} /></Suspense>
  </section>
);
