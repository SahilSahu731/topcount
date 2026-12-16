import type { Coin, LiveData, Match, Quake } from "./live-types";
import { USER_AGENT } from "./sources/http";

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(15_000), cache: "no-store" });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

// ESPN's endpoints power its own pages. They are undocumented, so they may change.
type Event = {
  id: string; date: string; notes?: { text?: string }[]; status: string; summary?: string; link: string;
  competitors: { displayName: string; score?: string; logo?: string; homeAway?: string }[];
};
const HOUR = 3_600_000;

async function scores(sport: "soccer" | "cricket"): Promise<Match[]> {
  const data = await get<{ sports: { leagues: { name: string; events: Event[] }[] }[] }>(
    `https://site.web.api.espn.com/apis/personalized/v2/scoreboard/header?sport=${sport}&region=in`,
  );
  const now = Date.now();
  const found = (data.sports[0]?.leagues ?? []).flatMap((league) =>
    league.events.flatMap((e): Match[] => {
      const start = Date.parse(e.date);
      const summary = e.summary ?? "";
      if (e.competitors.length !== 2 || /postpon|cancel|abandon/i.test(summary)) return [];
      if (e.status === "pre" && (start > now + 24 * HOUR || start < now - HOUR)) return [];
      if (e.status === "post" && start < now - 12 * HOUR) return [];
      const longMatch = e.notes?.some((n) => /\b[2-9]-day match/.test(n.text ?? "")) ?? false;
      // Started, but the source has no scores for it.
      if (e.status === "in" && !e.competitors.some((c) => c.score)) return [];
      const still = longMatch || /^(HT|stumps|lunch|tea|innings break|rain|delay|suspend)/i.test(summary);
      const overs = e.competitors.map((c) => c.score?.match(/\((\d[\d./]*) ?ov/)?.[1]).find(Boolean);
      return [{
        id: `${sport}-${e.id}`,
        sport: sport === "soccer" ? "Football" : "Cricket",
        league: league.name.replace(/ \d{4}(\/\d\d)?$/, ""),
        start: e.date,
        state: e.status === "in" ? (still ? "paused" : "playing") : e.status === "pre" ? "soon" : "done",
        status: e.status !== "in" ? (e.status === "pre" ? "Soon" : sport === "soccer" ? summary : "Finished")
          : summary === "HT" ? "Half time"
          : longMatch && summary === "Live" ? "In progress"
          : sport === "cricket" && summary === "Live" && overs ? `${overs.split("/")[0]} overs` : summary,
        sides: [...e.competitors]
          .sort((a, b) => (a.homeAway === "home" ? 0 : 1) - (b.homeAway === "home" ? 0 : 1))
          .map((c) => ({ name: c.displayName, score: e.status === "pre" ? "" : (c.score ?? "").replace(/\s*\(.*\)/, ""), logo: c.logo || undefined })),
        url: e.link,
      }];
    }),
  );
  const order = { playing: 0, paused: 1, soon: 2, done: 3 };
  // ESPN lists the bigger competitions first, and sort() keeps that order within each state.
  return found.sort((a, b) => order[a.state] - order[b.state]);
}

function mix(football: Match[], cricket: Match[]): Match[] {
  const mixed: Match[] = [];
  for (let i = 0; i < Math.max(football.length, cricket.length); i++) mixed.push(...football.slice(i, i + 1), ...cricket.slice(i, i + 1));
  // Within each state, the games most visitors come for go first.
  const order = { playing: 0, paused: 2, soon: 2, done: 4 };
  const big = (m: Match) => m.sides.some((t) => /^India( Women)?$/.test(t.name)) || /Premier League$|Champions League|LaLiga|World Cup/.test(m.league) && !/South African|Indian Street/.test(m.league);
  const rank = (m: Match) => order[m.state] + (big(m) ? 0 : 1);
  return mixed.sort((a, b) => rank(a) - rank(b)).slice(0, 16);
}

const COINS = [["BTC-USD", "Bitcoin"], ["ETH-USD", "Ethereum"], ["SOL-USD", "Solana"]];

const coins = () =>
  Promise.all(COINS.map(async ([id, name]): Promise<Coin> => {
    // Newest first: [time, low, high, open, close, volume] for every 15 minutes.
    const day = (await get<number[][]>(`https://api.exchange.coinbase.com/products/${id}/candles?granularity=900`)).slice(0, 96).reverse();
    return { id, name, price: day.at(-1)![4], open: day[0][3], line: day.map((c) => c[4]) };
  }));

const players = async () =>
  (await get<{ response: { player_count: number } }>("https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=730")).response.player_count;

async function quake(): Promise<Quake> {
  const data = await get<{ features: { properties: { mag: number; place: string | null; time: number; url: string } }[] }>(
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson",
  );
  const q = data.features[0].properties;
  return { magnitude: q.mag, place: q.place ?? "Unnamed location", time: q.time, url: q.url };
}

/** Shares one request between all visitors, and keeps the last good answer with its own time. */
function fresh<T>(name: string, load: () => Promise<T>, seconds: number) {
  let last: { data: T; at: number } | undefined;
  let running: Promise<void> | undefined;
  let tried = 0;
  return async (patience: number) => {
    if (Date.now() - tried > seconds * 1000) {
      tried = Date.now();
      running = load().then((data) => { last = { data, at: Date.now() }; }, (error) => console.error("Live", name, error)).finally(() => { running = undefined; });
    }
    if (running) await Promise.race([running, new Promise((r) => setTimeout(r, patience))]);
    return last;
  };
}

const parts = {
  football: fresh("football", () => scores("soccer"), 15),
  cricket: fresh("cricket", () => scores("cricket"), 15),
  coins: fresh("coins", coins, 30),
  players: fresh("players", players, 30),
  quake: fresh("quake", quake, 60),
};

/** Waits at most `patience` milliseconds, then answers with whatever is ready. */
export async function getLive(patience: number): Promise<LiveData> {
  const [football, cricket, coins, players, quake] = await Promise.all([
    parts.football(patience), parts.cricket(patience), parts.coins(patience), parts.players(patience), parts.quake(patience),
  ]);
  const scored = [football, cricket].filter((p) => p !== undefined);
  return {
    matches: scored.length ? { data: mix(football?.data ?? [], cricket?.data ?? []), at: Math.min(...scored.map((p) => p.at)) } : undefined,
    coins, players, quake,
  };
}
