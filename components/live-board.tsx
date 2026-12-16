"use client";

import { useEffect, useState } from "react";
import type { Coin, LiveData, Match } from "@/lib/live-types";
import { Pic } from "./pic";
import { Tick } from "./tick";

const POLL_MS = 15_000;
const STALE_MS = 90_000;
const FEED = "wss://ws-feed.exchange.coinbase.com";

type Prices = Record<string, { price: number; open: number; line: number[] }>;

function since(at: number, now: number) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return `${s} sec ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)} hr ago`;
}

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Prices straight from Coinbase, several a second, shown once a second. */
function useCoinFeed(ids: string) {
  const [prices, setPrices] = useState<Prices>({});
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!ids) return;
    let socket: WebSocket | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let wait = 2000;
    let pending: Record<string, { price: number; open: number }> = {};
    const connect = () => {
      const ws = new WebSocket(FEED);
      socket = ws;
      ws.onopen = () => ws.send(JSON.stringify({ type: "subscribe", product_ids: ids.split(","), channels: ["ticker"] }));
      ws.onmessage = ({ data }) => {
        const m = JSON.parse(data);
        if (m.type !== "ticker") return;
        wait = 2000;
        pending[m.product_id] = { price: Number(m.price), open: Number(m.open_24h) };
      };
      ws.onclose = () => {
        if (socket !== ws) return;
        setOpen(false);
        retry = setTimeout(connect, wait);
        wait = Math.min(wait * 2, 60_000);
      };
    };
    const stop = () => {
      clearTimeout(retry);
      const ws = socket;
      socket = undefined;
      ws?.close();
    };
    // No need to stream to a tab nobody is looking at.
    const visible = () => { stop(); setOpen(false); if (!document.hidden) connect(); };
    const flush = setInterval(() => {
      const batch = pending;
      if (!Object.keys(batch).length) return;
      pending = {};
      setOpen(true);
      setPrices((old) => {
        const next = { ...old };
        for (const [id, p] of Object.entries(batch)) next[id] = { ...p, line: [...(old[id]?.line ?? []), p.price].slice(-40) };
        return next;
      });
    }, 1000);
    if (!document.hidden) connect();
    document.addEventListener("visibilitychange", visible);
    return () => { stop(); clearInterval(flush); document.removeEventListener("visibilitychange", visible); };
  }, [ids]);
  return { prices, streaming: open };
}

export function LiveBoard({ initial }: { initial: LiveData }) {
  const [live, setLive] = useState(initial);
  // Null until the page is running in the browser, where the visitor's clock and time zone are known.
  const [now, setNow] = useState<number | null>(null);
  const { prices, streaming } = useCoinFeed(live.coins?.data.map((c) => c.id).join(",") ?? "");

  useEffect(() => {
    let gone = false;
    const poll = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/live");
        if (res.ok && !gone) setLive(await res.json());
      } catch {
        // Offline for a moment: the clock keeps counting, so old numbers show their age.
      }
    };
    // The server sends what it has within a moment; this first request picks up slower sources.
    const first = setTimeout(() => { setNow(Date.now()); poll(); }, 0);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    const timer = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => { gone = true; clearTimeout(first); clearInterval(clock); clearInterval(timer); document.removeEventListener("visibilitychange", poll); };
  }, []);

  const { matches, coins, players, quake } = live;
  const newest = Math.max(matches?.at ?? 0, coins?.at ?? 0, players?.at ?? 0, quake?.at ?? 0);
  const stale = now !== null && newest > 0 && now - newest > STALE_MS;
  const playing = matches?.data.filter((m) => m.state === "playing").length ?? 0;

  return (
    <section className={`board${stale ? " board-stale" : ""}`} aria-labelledby="live-title">
      <header>
        <h2 id="live-title"><i className="beat" aria-hidden="true" />{stale ? "Reconnecting" : "Happening now"}</h2>
        <p>{now === null || !newest ? "Connecting" : `Updated ${since(newest, now)}`}</p>
      </header>
      <div className="gauges">
        {coins?.data.map((c) => <CoinCard key={c.id} coin={c} feed={prices[c.id]} streaming={streaming} />)}
        {players && (
          <div className="gauge"><h3>Playing Counter-Strike 2</h3><Tick value={players.data}>{players.data.toLocaleString("en-US")}</Tick><small>people on Steam</small></div>
        )}
        {quake && (
          <a className="gauge" href={quake.data.url} target="_blank" rel="noreferrer">
            <h3>Latest earthquake</h3><Tick>{quake.data.magnitude.toFixed(1)}</Tick>
            <small>{quake.data.place}{now !== null && `, ${since(quake.data.time, now)}`}</small>
          </a>
        )}
      </div>
      {!matches && <p className="scores-title">Loading match scores</p>}
      {matches && matches.data.length > 0 && (
        <>
          <h3 className="scores-title">{playing ? `${playing} ${playing === 1 ? "match" : "matches"} being played` : "Today’s matches"}</h3>
          <ul className="scores" tabIndex={0} aria-label="Football and cricket scores">
            {matches.data.map((m) => <Score key={m.id} match={m} now={now} />)}
          </ul>
        </>
      )}
    </section>
  );
}

function CoinCard({ coin, feed, streaming }: { coin: Coin; feed?: Prices[string]; streaming: boolean }) {
  const price = feed?.price ?? coin.price;
  const change = (price / (feed?.open || coin.open) - 1) * 100;
  const line = [...coin.line, ...(feed?.line ?? [])];
  const low = Math.min(...line);
  const span = Math.max(...line) - low || 1;
  const points = line.map((p, i) => `${((i / (line.length - 1)) * 100).toFixed(2)},${(34 - ((p - low) / span) * 30).toFixed(2)}`).join(" ");
  const way = change >= 0 ? "up" : "down";
  return (
    <div className={`gauge coin ${way}`}>
      <h3>{coin.name}{streaming && feed && <i className="beat" title="Streaming from Coinbase" />}</h3>
      <Tick value={price}>{money(price)}</Tick>
      <small>{change >= 0 ? "Up" : "Down"} {Math.abs(change).toFixed(2)}% in 24 hours</small>
      <svg viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} pathLength={1} /></svg>
    </div>
  );
}

function Score({ match: m, now }: { match: Match; now: number | null }) {
  const start = new Date(m.start);
  const status = m.state === "soon" && now !== null ? start.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : m.status;
  return (
    <li className={m.state}>
      <a href={m.url} target="_blank" rel="noreferrer">
        <span className="score-top"><span>{m.league}</span><em>{m.state === "playing" && <i className="beat" aria-hidden="true" />}{status}</em></span>
        {m.sides.map((s) => (
          <span key={s.name} className="side">
            <span className="crest">{s.logo ? <Pic src={s.logo} lazy /> : s.name[0]}</span>
            <span className="row-name">{s.name}</span>
            {s.score && <Tick>{s.score}</Tick>}
          </span>
        ))}
      </a>
    </li>
  );
}
