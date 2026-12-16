import type { Price } from "./tools";

/** Everything we could count for one tool. A missing number is left out, never guessed. */
export type Numbers = {
  play?: { label: string; downloads: number; rating?: number; votes: number };
  ios?: { rating: number; votes: number };
  web?: number;
  mac?: { installs: number; trend: "rising" | "falling" | "steady" };
};
export type PartKey = "ratings" | "use" | "price" | "devices";
export type Part = { key: PartKey; points: number; /** We had no number, so it got its category's average. */ assumed?: boolean };
export type Score = { total: number; parts: Part[] };

/** How much each part counts, out of 100. */
export const WEIGHTS: Record<PartKey, number> = { ratings: 40, use: 35, price: 15, devices: 10 };
export const PART_NAMES: Record<PartKey, string> = { ratings: "Store ratings", use: "How many use it", price: "Price", devices: "Devices" };

const TYPICAL = 4.3;
const VOTES = 1000;
/** An app with few votes is pulled towards a typical rating, so ten perfect scores can't beat a million good ones. */
const steady = (rating: number, votes: number) => (rating * votes + TYPICAL * VOTES) / (votes + VOTES);
const average = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
const clamp = (n: number) => Math.min(Math.max(n, 0), 100);

/** Average of the two stores, out of 5. */
export function stars(n: Numbers): number | undefined {
  const all = [n.play?.rating ? steady(n.play.rating, n.play.votes) : undefined, n.ios && steady(n.ios.rating, n.ios.votes)].filter((x) => x !== undefined);
  return all.length ? average(all) : undefined;
}

/** Best of three counts, on scales where ten times as many people always adds the same amount. */
function use(n: Numbers): number | undefined {
  const all = [
    n.play && Math.log10(n.play.downloads) * 10,
    n.web && 100 - (Math.log10(n.web) * 100) / 7,
    n.mac && Math.log10(n.mac.installs) * (100 / 6),
  ].filter((x) => x !== undefined);
  return all.length ? clamp(Math.max(...all)) : undefined;
}

const PRICE: Record<Price, number> = { Free: 100, "Free plan": 70, Paid: 30 };

/** Scores one category together, because a missing part takes the average of the others. Tools with no public number at all get no score. */
export function scoreAll(tools: { name: string; price: Price; platforms: string[]; numbers: Numbers }[]): Map<string, Score> {
  const raw = tools.map((t) => {
    const s = stars(t.numbers);
    return { t, ratings: s && clamp((s - 3) * 50), use: use(t.numbers) };
  });
  const mean = (key: "ratings" | "use") => {
    const known = raw.flatMap((r) => r[key] ?? []);
    return known.length ? average(known) : undefined;
  };
  const typical = { ratings: mean("ratings"), use: mean("use") };
  return new Map(raw.filter((r) => r.ratings !== undefined || r.use !== undefined).map(({ t, ...r }) => {
    const counted = (["ratings", "use"] as const).flatMap((key): Part[] => {
      const points = r[key] ?? typical[key];
      return points === undefined ? [] : [{ key, points, assumed: r[key] === undefined || undefined }];
    });
    const parts: Part[] = [...counted, { key: "price", points: PRICE[t.price] }, { key: "devices", points: t.platforms.length * 20 }];
    const weight = parts.reduce((n, p) => n + WEIGHTS[p.key], 0);
    return [t.name, { total: parts.reduce((n, p) => n + p.points * WEIGHTS[p.key], 0) / weight, parts }];
  }));
}
