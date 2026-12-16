import Link from "next/link";
import { getListSoon } from "@/lib/get-list";
import { findList } from "@/lib/lists";
import { sentence } from "@/lib/tiles";
import { Pic } from "./pic";

const POSTERS = "biggest-movies-this-year";

/** This year's biggest films as a row of posters. Left out when the source is down. */
export async function Films() {
  const list = findList(POSTERS)!;
  const data = await getListSoon(list);
  if (!data) return null;
  return (
    <section className="films">
      <h2><Link href={`/${POSTERS}`} prefetch={false}>{sentence(list.title)}</Link></h2>
      <ol>
        {data.items.slice(0, 6).map((film, i) => (
          <li key={film.name}>
            <Link href={`/${POSTERS}`} prefetch={false}>
              <span className="film">{film.image && <Pic src={film.image} lazy />}<b>{i + 1}</b></span>
              <strong>{film.name}</strong><small>{film.display} worldwide</small>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
