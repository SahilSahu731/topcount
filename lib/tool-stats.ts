import saved from "./saved-numbers.json";
import { unstable_cache } from "next/cache";
import { after } from "next/server";
import { scoreAll, stars, type Numbers, type Score } from "./score";
import { appStoreRatings, type StoreRating } from "./sources/appstore";
import { getJson } from "./sources/http";
import { playApps, type PlayApp } from "./sources/play";
import { siteRanks } from "./sources/tranco";
import { JOBS, type Job, type Lens, type Tool } from "./tools";

export type Trend = "rising" | "falling" | "steady";
export type RankedTool = Tool & { display: string; trend: Trend; /** Our overall score, out of 100. */ score?: number; /** Store rating, out of 5. */ rating?: number; /** Bar length from 0 to 1. */ bar: number };
export type View = { lens: Lens; tools: RankedTool[]; missing: string[] };
type MacStats = { from: string; to: string; tools: Record<string, { installs: number; change: number; trend: Trend }> };
export type Stats = { mac: MacStats | null; play: Record<string, PlayApp> | null; web: Record<string, number> | null; ios: Record<string, StoreRating> | null };

const TOOLS = JOBS.flatMap((j) => j.tools);
const uniq = <T,>(ids: (T | undefined)[]) => [...new Set(ids.filter((id) => id !== undefined))];

// One address for many products, so its traffic says little about the tool.
const SHARED = new Set(["acrobat.adobe.com", "firefly.adobe.com", "lightroom.adobe.com", "maps.apple.com", "maps.google.com", "music.amazon.com", "music.apple.com", "music.youtube.com", "nike.com", "okular.kde.org", "photos.google.com", "play.google.com", "read.amazon.com", "remotedesktop.google.com", "sites.google.com", "support.google.com", "wego.here.com", "adobe.com", "apple.com", "atlassian.com", "browser.samsung.com", "developer.apple.com", "icloud.com", "tasks.google.com", "autodesk.com", "bambulab.com", "blackmagicdesign.com", "claude.com", "docs.google.com", "drive.google.com", "duckduckgo.com", "filmora.wondershare.com", "github.com", "google.com", "image-line.com", "jetbrains.com", "mail.yahoo.com", "maxon.net", "meet.google.com", "microsoft.com", "onedrive.live.com", "openai.com", "proton.me", "samsung.com", "techsmith.com", "ultimaker.com"]);
const NO_SITE = new Set(["Grok Build CLI"]);
const domain = (t: Tool) => {
  const site = t.site.replace(/^www\./, "").split("/")[0];
  return SHARED.has(site) || NO_SITE.has(t.name) ? undefined : site;
};

type Report = { start_date: string; end_date: string; total_count: number; items: { cask: string; count: string }[] };
const BREW = "https://formulae.brew.sh/api/analytics/cask-install";
const MIN_FOR_TREND = 200;

async function loadMac(): Promise<MacStats> {
  const [month, quarter] = await Promise.all(["30d", "90d"].map((d) => getJson<Report>(`${BREW}/${d}.json`)));
  const wanted = new Set(uniq(TOOLS.map((t) => t.brew)));
  const counts = (r: Report) => new Map(r.items.filter((i) => wanted.has(i.cask)).map((i) => [i.cask, Number(i.count.replace(/,/g, ""))]));
  const recent = counts(month);
  const all = counts(quarter);
  const earlierTotal = quarter.total_count - month.total_count;
  const tools: MacStats["tools"] = {};
  for (const [id, installs] of recent) {
    // Total installs swing from month to month, so compare each tool's share of them.
    const before = (all.get(id) ?? 0) - installs;
    const change = before > 0 && installs >= MIN_FOR_TREND ? installs / month.total_count / (before / earlierTotal) - 1 : 0;
    tools[id] = { installs, change, trend: change >= 0.4 ? "rising" : change <= -0.4 ? "falling" : "steady" };
  }
  return { from: month.start_date, to: month.end_date, tools: enough("Homebrew", tools, wanted.size) };
}

/** Throwing on a thin result keeps the previous good copy in the cache. */
function enough<T>(source: string, found: Record<string, T>, wanted: number) {
  if (Object.keys(found).length < wanted * 0.7) throw new Error(`${source}: only ${Object.keys(found).length} of ${wanted} tools found`);
  return found;
}

const PLAY_IDS = uniq(TOOLS.map((t) => t.play));
const IOS_IDS = uniq(TOOLS.map((t) => t.ios)).map(String);
const DOMAINS = uniq(TOOLS.map(domain));
const loadPlay = async () => enough("Google Play", await playApps(PLAY_IDS), PLAY_IDS.length);
const loadIos = async () => enough("App Store", await appStoreRatings(IOS_IDS), IOS_IDS.length);
const loadWeb = async () => enough("Tranco", await siteRanks(DOMAINS), DOMAINS.length);

const DAY = 24 * 3600;
// The ids are part of the key, so adding a tool fetches its numbers right away.
const mac = unstable_cache(loadMac, ["tools-mac-v2", uniq(TOOLS.map((t) => t.brew)).join()], { revalidate: DAY / 4 });
const play = unstable_cache(loadPlay, ["tools-play-v2", PLAY_IDS.join()], { revalidate: DAY });
const web = unstable_cache(loadWeb, ["tools-web-v2", DOMAINS.join()], { revalidate: DAY });

const ios = unstable_cache(loadIos, ["tools-ios-v1", IOS_IDS.join()], { revalidate: DAY });

const PATIENCE = 3000;
const REST = 60_000;
const running = new Map<string, Promise<unknown>>();
const failedAt = new Map<string, number>();

/** Visitors who arrive together share one load. A slow source is skipped for now and finishes in the background; one that failed is left alone for a minute. */
function soon<T>(name: string, load: () => Promise<T>): Promise<T | null> {
  if (Date.now() - (failedAt.get(name) ?? 0) < REST) return Promise.resolve(null);
  let job = running.get(name) as Promise<T | null> | undefined;
  if (!job) {
    job = load().catch((error): null => {
      failedAt.set(name, Date.now());
      console.warn("tool-stats", name, error instanceof Error ? error.message : error);
      return null;
    }).finally(() => running.delete(name));
    running.set(name, job);
    after(job);
  }
  return Promise.race([job, new Promise<null>((done) => setTimeout(done, PATIENCE, null))]);
}

// Numbers from 16 December 2026. Scoring without one source puts the wrong tools first, so these stand in until it answers.
const SAVED = saved as unknown as Stats;

/** All numbers. A source that is down or still loading gives its last saved ones. */
export async function toolStats(): Promise<Stats> {
  const [m, p, w, i] = await Promise.all([soon("mac", mac), soon("play", play), soon("web", web), soon("ios", ios)]);
  // Google Play is read one app at a time, so a few can be missing from an otherwise good load.
  return { mac: m ?? SAVED.mac, play: { ...SAVED.play, ...p }, web: w ?? SAVED.web, ios: i ?? SAVED.ios };
}

/** Every public number we hold for one tool. */
export function numbersFor(t: Tool, stats: Stats): Numbers {
  const p = t.play ? stats.play?.[t.play] : undefined;
  const m = t.brew ? stats.mac?.tools[t.brew] : undefined;
  return {
    play: p && { label: p.label, downloads: p.downloads, rating: p.rating || undefined, votes: p.reviews },
    ios: t.ios ? stats.ios?.[t.ios] : undefined,
    web: stats.web?.[domain(t) ?? ""],
    mac: m && { installs: m.installs, trend: m.trend },
  };
}

export const scoresFor = (job: Job, stats: Stats): Map<string, Score> => scoreAll(job.tools.map((t) => ({ ...t, numbers: numbersFor(t, stats) })));

const ORDER: Lens[] = ["best", "rated", "phone", "web", "mac"];
const MIN_TOOLS = 3;

function view(job: Job, stats: Stats, lens: Lens): View {
  const scores = scoresFor(job, stats);
  const scored = job.tools.flatMap((t) => {
    const n = numbersFor(t, stats);
    const row = (score: number, display: string, tie = 0, trend: Trend = "steady") => [{ ...t, value: score, tie, display, trend, score: total && Math.round(total), rating }];
    const total = scores.get(t.name)?.total;
    const rating = stars(n);
    if (lens === "best") return total === undefined ? [] : row(total, String(Math.round(total)));
    if (lens === "rated") return rating === undefined ? [] : row(rating, rating.toFixed(1));
    if (lens === "phone") return n.play ? row(n.play.downloads, n.play.label, n.play.votes) : [];
    if (lens === "web") return n.web ? row(-n.web, `#${n.web.toLocaleString("en-US")}`) : [];
    return n.mac ? row(n.mac.installs, n.mac.installs.toLocaleString("en-US"), 0, n.mac.trend) : [];
  }).sort((a, b) => b.value - a.value || b.tie - a.tie);
  const names = new Set(scored.map((t) => t.name));
  return {
    lens,
    // Places and ratings are not amounts, so they get no bar.
    tools: scored.map(({ value, tie, ...t }) => ({ ...t, bar: lens === "web" || lens === "rated" || tie < 0 ? 0 : value / scored[0].value })),
    missing: job.tools.filter((t) => !names.has(t.name)).map((t) => t.name),
  };
}

/** Every ranking with enough tools to be useful, the overall one first. */
export const viewsFor = (job: Job, stats: Stats): View[] => ORDER.map((l) => view(job, stats, l)).filter((v) => v.tools.length >= MIN_TOOLS);

/** The tools gaining share fastest on Mac. */
export const risingTools = (stats: Stats, jobs = JOBS, min = 1000) =>
  jobs.flatMap((job) => job.tools.flatMap((tool) => {
    const s = tool.brew ? stats.mac?.tools[tool.brew] : undefined;
    return s && s.trend === "rising" && s.installs >= min ? [{ tool, job, change: s.change }] : [];
  })).sort((a, b) => b.change - a.change);

export type Face = { lens: Lens; a?: RankedTool; b?: RankedTool; winner?: "a" | "b" };
/** Two tools of one job, side by side in every ranking where at least one has a number. */
export const faceOff = (job: Job, a: Tool, b: Tool, stats: Stats): Face[] =>
  ORDER.flatMap((lens): Face[] => {
    const { tools } = view(job, stats, lens);
    const [x, y] = [a, b].map((t) => tools.findIndex((r) => r.name === t.name));
    if (x < 0 && y < 0) return [];
    const [left, right] = [tools[x], tools[y]];
    // Google Play rounds its totals, so two apps showing the same one count as even.
    return [{ lens, a: left, b: right, winner: left && right && left.display !== right.display ? (x < y ? "a" : "b") : undefined }];
  });
