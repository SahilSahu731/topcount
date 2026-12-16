import { USER_AGENT } from "./http";

export type PlayApp = { downloads: number; label: string; rating: number; reviews: number };
const SIZE: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9 };

/** Reads one app's public Google Play page. Play only gives rounded totals, like 100M+. */
async function app(id: string): Promise<PlayApp | null> {
  try {
    const res = await fetch(`https://play.google.com/store/apps/details?id=${id}&hl=en&gl=US`, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(20_000), cache: "no-store" });
    if (!res.ok) return null;
    const page = await res.text();
    const count = page.match(/>([\d.]+)([KMB]?)\+<\/div><div[^>]*>Downloads/);
    if (!count) return null;
    return {
      downloads: Number(count[1]) * (SIZE[count[2]] ?? 1), label: `${count[1]}${count[2]}+`,
      rating: Number(page.match(/"ratingValue":"([\d.]+)"/)?.[1] ?? 0), reviews: Number(page.match(/"ratingCount":"(\d+)"/)?.[1] ?? 0),
    };
  } catch {
    return null;
  }
}

export async function playApps(ids: string[]): Promise<Record<string, PlayApp>> {
  const queue = [...ids];
  const found: Record<string, PlayApp> = {};
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const data = (await app(id)) ?? (await app(id)); // one more try, since a miss costs the app its numbers for a day
      if (data) found[id] = data;
    }
  }));
  return found;
}
