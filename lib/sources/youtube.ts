import { format } from "../format";
import type { SourceResult } from "../types";
import { getJson } from "./http";
import { wikiTable, type WikiTable } from "./wikipedia";

type Metric = "likeCount" | "viewCount" | "subscriberCount";
type Response = {
  items?: {
    id: string;
    statistics?: Partial<Record<Metric, string>>;
    snippet?: { thumbnails?: { default?: { url: string } } };
  }[];
};

// YouTube has no "most liked ever" endpoint. Wikipedia supplies which videos or
// channels to track; with an API key, YouTube supplies their current counts.
export async function youtube(kind: "videos" | "channels", metric: Metric, table: WikiTable): Promise<SourceResult> {
  const base = await wikiTable(table);
  const items = base.items.map(({ youtubeId, ...item }) => ({
    youtubeId,
    item: !youtubeId ? item : {
      ...item,
      url: kind === "videos" ? `https://www.youtube.com/watch?v=${youtubeId}` : `https://www.youtube.com/channel/${youtubeId}`,
      shape: kind === "videos" ? "wide" as const : undefined,
      image: kind === "videos" ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg` : undefined,
    },
  }));
  const wikiOnly = { ...base, items: items.map((i) => i.item) };

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return wikiOnly;

  try {
    const ids = [...new Set(items.flatMap((i) => i.youtubeId ?? []))];
    const live = new Map<string, { count: number; image?: string }>();
    for (let i = 0; i < ids.length; i += 50) {
      const params = new URLSearchParams({ part: "statistics,snippet", id: ids.slice(i, i + 50).join(","), maxResults: "50", key });
      const data = await getJson<Response>(`https://www.googleapis.com/youtube/v3/${kind}?${params}`);
      for (const entry of data.items ?? []) {
        const count = Number(entry.statistics?.[metric]);
        if (count > 0) live.set(entry.id, { count, image: entry.snippet?.thumbnails?.default?.url });
      }
    }
    if (!live.size) return wikiOnly;
    return {
      items: items
        .map(({ youtubeId, item }) => {
          const now = youtubeId ? live.get(youtubeId) : undefined;
          return now ? { ...item, value: now.count, display: format(now.count, "count"), image: item.image ?? now.image } : item;
        })
        .sort((a, b) => b.value - a.value),
      source: { name: "YouTube", url: "https://www.youtube.com" },
      note: `Counts come live from YouTube. The set of ${kind} tracked comes from Wikipedia.`,
    };
  } catch (error) {
    console.error("YouTube API failed, using Wikipedia counts:", error);
    return wikiOnly;
  }
}
