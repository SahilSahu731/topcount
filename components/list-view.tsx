"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SIZES, type Item, type ListData } from "@/lib/types";
import { shortName } from "@/lib/short-name";
import { evenRows } from "@/lib/even-rows";
import { Segments } from "./segments";
import { Avatar } from "./thumb";
import { Tick } from "./tick";
import { fillsTile, TilePic } from "./tile";

type Props = {
  slug: string;
  title: string;
  measure: string;
  refresh: number;
  live: boolean;
  initialData: ListData;
};

function ago(from: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(from)) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours} hr ago` : `${Math.round(hours / 24)} days ago`;
}

function every(seconds: number) {
  if (seconds < 3600) return `${seconds / 60} minutes`;
  return seconds === 3600 ? "hour" : `${seconds / 3600} hours`;
}

/** How many names get a card. Longer lists continue as plain rows. */
const STARS = 10;
/** The first few fill a tile with their picture. */
const TILES = 4;
const ACROSS = 3;

/** Names can repeat, as with earthquakes, so the link is part of the key. */
const keyOf = (item: Item) => `${item.name}|${item.url ?? item.detail ?? ""}`;

export function ListView({ slug, title, measure, refresh, live, initialData }: Props) {
  const [data, setData] = useState(initialData);
  const [top, setTop] = useState(10);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const latest = useRef(initialData);

  // Ask for newer numbers while the page is open, and Tick marks the values that moved.
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      if (document.hidden) return;
      setNow(Date.now());
      try {
        const res = await fetch(`/api/lists/${slug}`);
        if (!res.ok) return;
        const next: ListData = await res.json();
        if (cancelled || next.fetchedAt === latest.current.fetchedAt) return;
        latest.current = next;
        setData(next);
      } catch {
        // Offline or a brief failure: keep what is on screen and try again later.
      }
    };
    // The page may have been built a while ago, and the address may ask for a longer list.
    const first = setTimeout(() => {
      const asked = Number(new URLSearchParams(window.location.search).get("top"));
      if (Number.isInteger(asked) && asked > 1 && asked <= 500) setTop(asked);
      setNow(Date.now());
      if (Date.now() - Date.parse(latest.current.fetchedAt) > refresh * 1000) check();
    }, 0);
    const timer = setInterval(check, Math.min(refresh, 300) * 500);
    document.addEventListener("visibilitychange", check);
    return () => {
      cancelled = true;
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [slug, refresh]);

  const total = data.items.length;
  const sizes: number[] = SIZES.filter((n) => n < total);
  sizes.push(total);
  const shown = Math.min(top, total);
  const max = Math.max(...data.items.map((i) => i.value));
  const needle = query.trim().toLowerCase();
  const ranked = data.items.map((item, i) => ({ item, rank: i + 1 }));
  const rows = needle
    ? ranked.filter(({ item }) => `${item.name} ${item.detail ?? ""} ${item.country ?? ""}`.toLowerCase().includes(needle))
    : ranked.slice(STARS, shown);
  const stars = ranked.slice(0, Math.min(STARS, shown));
  const spans = evenRows(Math.max(stars.length - TILES, 0), ACROSS);
  const choose = (n: number) => {
    setTop(n);
    setQuery("");
    window.history.replaceState(null, "", `/${slug}?top=${n}`);
    document.title = `Top ${n} ${title} | TopCount`;
  };

  return (
    <>
      <header className="page-head mid"><h1>Top {shown} {title}</h1></header>
      <div className="filters mid">
        <Segments label="Show top" show options={sizes.map((n) => [n, String(n)])} value={shown} onChange={choose} />
        <input id="row-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search all ${total}`} aria-label={`Search all ${total}`} />
      </div>

      {!needle && (
        <ol className="answer-tiles leaders" style={{ "--n": Math.min(TILES, stars.length) } as CSSProperties} aria-label={`Top ${stars.length} by ${measure.toLowerCase()}`}>
          {stars.slice(0, TILES).map(({ item, rank }) => {
            const inside = <><TilePic item={item} /><b className="rank">{rank}</b><span><strong>{shortName(item, slug)}</strong><b><Tick value={item.value}>{item.display}</Tick></b>{item.detail && <small>{item.detail}</small>}</span></>;
            return (
              <li key={keyOf(item)}>
                {item.url ? <a className={fillsTile(item) ? undefined : "plain"} href={item.url} target="_blank" rel="noreferrer">{inside}</a> : <div className={fillsTile(item) ? undefined : "plain"}>{inside}</div>}
                {item.credit && <a className="credit" href={item.credit} target="_blank" rel="noreferrer" aria-label={`Photo credit for ${item.name}`}>Photo credit</a>}
              </li>
            );
          })}
        </ol>
      )}
      {!needle && stars.length > TILES && (
        <ol className="answer-rows spread" start={TILES + 1}>
          {stars.slice(TILES).map(({ item, rank }, i) => {
            const inside = <><Avatar item={item} /><i>{rank}</i><span><strong>{shortName(item, slug)}</strong><b><Tick value={item.value}>{item.display}</Tick></b>{item.detail && <small>{item.detail}</small>}</span></>;
            return (
              <li key={keyOf(item)} style={{ "--c": spans[i] } as CSSProperties}>
                {item.url ? <a href={item.url} target="_blank" rel="noreferrer">{inside}</a> : <div>{inside}</div>}
                {item.credit && <a className="credit" href={item.credit} target="_blank" rel="noreferrer" aria-label={`Photo credit for ${item.name}`}>Photo credit</a>}
              </li>
            );
          })}
        </ol>
      )}

      {rows.length > 0 && (
        <ol className="rows card" aria-label={measure}>
          {rows.map(({ item, rank }) => (
            <li key={keyOf(item)} value={rank}
              style={{ "--w": `${Math.max(0, item.value / max) * 100}%` } as CSSProperties}>
              <span className="n">{rank}</span>
              {item.credit
                ? <a href={item.credit} target="_blank" rel="noreferrer" aria-label={`Photo credit for ${item.name}`}><Avatar item={item} /></a>
                : <Avatar item={item} />}
              <span className="who">
                {item.url ? <a href={item.url} target="_blank" rel="noreferrer">{item.name}</a> : item.name}
                {item.detail && <small>{item.detail}</small>}
              </span>
              <span className="reach" aria-hidden="true" />
              <Tick value={item.value}>{item.display}</Tick>
            </li>
          ))}
        </ol>
      )}
      <p className="fine">
        {live && <span className="live">Live</span>}
        <span suppressHydrationWarning>Checked {ago(data.fetchedAt, now)}</span>, refreshes every {every(refresh)}. Source:{" "}
        <a href={data.source.url} target="_blank" rel="noreferrer">{data.source.name}</a>.
        {data.note && ` ${data.note}`}
      </p>
      {!rows.length && needle && <p className="empty">Nothing in this list matches “{query}”.</p>}
    </>
  );
}
