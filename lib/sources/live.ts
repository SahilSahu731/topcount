// Sources that change through the day and need no API key.
import { format } from "../format";
import type { Item, SourceResult } from "../types";
import { getJson } from "./http";
import { fetchCoins } from "./coingecko";

const DAY_MS = 86_400_000;

export async function steamPlayers(): Promise<SourceResult> {
  const api = "https://api.steampowered.com";
  const { response } = await getJson<{ response: { ranks: { appid: number; concurrent_in_game: number; peak_in_game: number }[] } }>(
    `${api}/ISteamChartsService/GetGamesByConcurrentPlayers/v1/`,
  );
  const query = {
    ids: response.ranks.map(({ appid }) => ({ appid })),
    context: { language: "english", country_code: "US" },
    data_request: { include_assets: true },
  };
  const store = await getJson<{ response: { store_items: { appid: number; name?: string; assets?: { asset_url_format: string; main_capsule?: string } }[] } }>(
    `${api}/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(query))}`,
  );
  const games = new Map(store.response.store_items.map((g) => [g.appid, g]));
  return {
    items: response.ranks.map((r) => {
      const game = games.get(r.appid);
      const art = game?.assets?.main_capsule;
      return {
        name: game?.name ?? `Steam app ${r.appid}`,
        value: r.concurrent_in_game,
        display: r.concurrent_in_game.toLocaleString("en-US"),
        detail: `Today's peak ${r.peak_in_game.toLocaleString("en-US")}`,
        image: art && `https://shared.fastly.steamstatic.com/store_item_assets/${game.assets!.asset_url_format.replace("${FILENAME}", art)}`,
        shape: "wide" as const,
        url: `https://store.steampowered.com/app/${r.appid}`,
      };
    }),
    source: { name: "Steam", url: "https://store.steampowered.com/charts/mostplayed" },
    note: "Counts Steam players only, not consoles or other launchers.",
  };
}

export async function earthquakes(): Promise<SourceResult> {
  const start = new Date(Date.now() - 30 * DAY_MS).toISOString().slice(0, 10);
  const data = await getJson<{ features: { properties: { mag: number; place: string | null; time: number; url: string } }[] }>(
    `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&eventtype=earthquake&orderby=magnitude&minmagnitude=4&limit=500&starttime=${start}`,
  );
  return {
    items: data.features.map(({ properties: q }) => ({
      name: q.place ?? "Unnamed location",
      value: q.mag,
      display: q.mag.toFixed(1),
      detail: new Date(q.time).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC",
      url: q.url,
    })),
    source: { name: "US Geological Survey", url: "https://earthquake.usgs.gov/earthquakes/map/" },
    note: "Each whole step in magnitude releases about 32 times more energy.",
  };
}

export async function wikipediaReads(): Promise<SourceResult> {
  type Day = { items: { articles: { article: string; views: number }[] }[] };
  const fetchDay = (daysAgo: number) => {
    const date = new Date(Date.now() - daysAgo * DAY_MS).toISOString().slice(0, 10);
    return getJson<Day>(
      `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/${date.replace(/-/g, "/")}`,
    ).then((data) => ({ data, date }));
  };
  // Yesterday's count is published some hours after midnight UTC.
  const { data, date } = await fetchDay(1).catch(() => fetchDay(2));
  const notArticle = /^(Main_Page|-|\.)|^(Special|Wikipedia|File|Portal|Help|Template|User|Category|Talk|Draft|User_talk|Wikipedia_talk):/;
  return {
    items: data.items[0].articles
      .filter((a) => !notArticle.test(a.article))
      .map((a) => ({
        name: a.article.replace(/_/g, " "),
        value: a.views,
        display: format(a.views, "count"),
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(a.article)}`,
      })),
    source: { name: "Wikimedia", url: "https://pageviews.wmcloud.org/topviews/" },
    note: `English Wikipedia views on ${date}. Automated traffic sometimes pushes odd pages up.`,
  };
}

export async function cryptoGainers(): Promise<SourceResult> {
  const items: Item[] = (await fetchCoins())
    .filter((c) => (c.price_change_percentage_24h ?? 0) >= 0.1)
    .map((c) => ({
      name: c.name,
      value: c.price_change_percentage_24h!,
      display: `+${c.price_change_percentage_24h!.toFixed(1)}%`,
      detail: `${c.symbol.toUpperCase()} · ${format(c.market_cap ?? 0, "usd")} market value`,
      image: c.image,
      url: `https://www.coingecko.com/en/coins/${c.id}`,
    }));
  return {
    items,
    source: { name: "CoinGecko", url: "https://www.coingecko.com" },
    note: "Price change over 24 hours, among the 500 biggest coins.",
  };
}

export async function hackerNews(): Promise<SourceResult> {
  const data = await getJson<{ hits: { title: string; points: number; author: string; created_at: string; objectID: string }[] }>(
    "https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=500&numericFilters=points%3E1200&attributesToRetrieve=title,points,author,created_at&attributesToHighlight=",
  );
  return {
    items: data.hits.map((h) => ({
      name: h.title,
      value: h.points,
      display: h.points.toLocaleString("en-US"),
      detail: `${h.author} · ${h.created_at.slice(0, 4)}`,
      url: `https://news.ycombinator.com/item?id=${h.objectID}`,
    })),
    source: { name: "Hacker News", url: "https://hn.algolia.com" },
  };
}

export async function aiModels(): Promise<SourceResult> {
  const models = await getJson<{ id: string; downloads: number; likes: number; pipeline_tag?: string }[]>(
    "https://huggingface.co/api/models?sort=downloads&direction=-1&limit=500",
  );
  return {
    items: models.map((m) => ({
      name: m.id,
      value: m.downloads,
      display: format(m.downloads, "count"),
      detail: m.pipeline_tag?.replace(/-/g, " "),
      url: `https://huggingface.co/${m.id}`,
      // The maker's own picture.
      image: m.id.includes("/") ? `https://huggingface.co/api/avatars/${m.id.split("/")[0]}` : undefined,
      shape: "logo" as const,
    })),
    source: { name: "Hugging Face", url: "https://huggingface.co/models?sort=downloads" },
    note: "Open models only, by downloads in the last 30 days.",
  };
}

export async function anime(sort: "POPULARITY_DESC" | "SCORE_DESC"): Promise<SourceResult> {
  type Media = {
    title: { romaji: string; english: string | null };
    averageScore: number | null; popularity: number; seasonYear: number | null; siteUrl: string; coverImage: { medium: string };
  };
  const query = `query($page:Int,$sort:[MediaSort]){Page(page:$page,perPage:50){media(type:ANIME,sort:$sort,isAdult:false){title{romaji english} averageScore popularity seasonYear siteUrl coverImage{medium}}}}`;
  const byScore = sort === "SCORE_DESC";
  const media: Media[] = [];
  for (const page of [1, 2]) {
    const res = await getJson<{ data: { Page: { media: Media[] } } }>("https://graphql.anilist.co", {}, { query, variables: { page, sort } });
    media.push(...res.data.Page.media);
  }
  return {
    items: media.filter((m) => !byScore || m.averageScore).map((m) => ({
      name: m.title.english ?? m.title.romaji,
      value: byScore ? m.averageScore! : m.popularity,
      display: byScore ? `${m.averageScore} / 100` : format(m.popularity, "count"),
      detail: [m.seasonYear, byScore ? `${format(m.popularity, "count")} fans` : m.averageScore && `rated ${m.averageScore} / 100`].filter(Boolean).join(" · "),
      image: m.coverImage.medium,
      shape: "tall" as const,
      url: m.siteUrl,
    })),
    source: { name: "AniList", url: "https://anilist.co" },
    note: "Based on AniList members, so it reflects fans there rather than everyone.",
  };
}
