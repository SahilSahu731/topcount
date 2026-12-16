import type { SourceResult } from "../types";
import { USER_AGENT } from "./http";

const BATCH = 50;
const MAX = 200;
const WIKI = "https://en.wikipedia.org/wiki/";

type Page = { title: string; pageimage?: string; thumbnail?: { source: string }; description?: string };
type Reply = { query?: { pages: Page[]; normalized?: { from: string; to: string }[]; redirects?: { from: string; to: string }[] } };

// One request at a time with a gap: Wikipedia's API turns away bursts.
let queue: Promise<unknown> = Promise.resolve();
function lookUp(titles: string[], posters: boolean): Promise<Reply> {
  const run = queue.then(() => request(titles, posters));
  queue = run.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 1500)));
  return run;
}

async function request(titles: string[], posters: boolean): Promise<Reply> {
  const body = new URLSearchParams({
    action: "query", format: "json", formatversion: "2", redirects: "1",
    prop: "pageimages|description", piprop: "thumbnail|name", pithumbsize: "500", pilimit: "50",
    pilicense: posters ? "any" : "free", // film posters are copyrighted, everything else is freely licensed
    titles: titles.join("|"),
  });
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://en.wikipedia.org/w/api.php", {
      method: "POST", body, headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(30_000), cache: "no-store",
    });
    if (res.ok) return res.json();
    if (attempt === 3) throw new Error(`Wikipedia photos answered ${res.status}`);
    const wait = Math.min(Number(res.headers.get("retry-after")) || attempt * 5, 30);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
}

/** A name can redirect to a relative's article, so the first names must agree. */
function samePerson(name: string, title: string) {
  const [first] = name.toLowerCase().split(" ");
  return title.toLowerCase().split(" ").includes(first) || title[0].toLowerCase() === first[0];
}

/**
 * Adds a free photo from each entry's Wikipedia article. Entries without a Wikipedia
 * link are matched by name, and then only if the article's description fits `expect`,
 * so a namesake's face is never shown. `posters` also allows film posters, which are
 * not freely licensed and come only in a small size.
 */
export async function withPhotos(result: SourceResult, expect?: RegExp, posters = false): Promise<SourceResult> {
  const titleOf = (item: SourceResult["items"][number]) =>
    item.url?.startsWith(WIKI)
      ? decodeURIComponent(item.url.slice(WIKI.length)).split("#")[0].replace(/_/g, " ")
      : expect ? item.name.replace(/ & family$/, "") : undefined;

  const titles = [...new Set(result.items.slice(0, MAX).flatMap((i) => titleOf(i) ?? []))];
  const pages = new Map<string, Page>();
  const moved = new Map<string, string>();
  let incomplete = false;
  try {
    for (let i = 0; i < titles.length; i += BATCH) {
      const { query } = await lookUp(titles.slice(i, i + BATCH), posters);
      for (const step of [...(query?.normalized ?? []), ...(query?.redirects ?? [])]) moved.set(step.from, step.to);
      for (const page of query?.pages ?? []) pages.set(page.title, page);
    }
  } catch (error) {
    // Photos are a bonus: the ranking is still right without them.
    incomplete = true;
    console.error("Photos skipped:", error);
  }

  const find = (title: string) => {
    for (let hops = 0; hops < 3 && moved.has(title); hops++) title = moved.get(title)!;
    return pages.get(title);
  };
  return {
    ...result,
    incomplete,
    items: result.items.map((item) => {
      const title = titleOf(item);
      const page = title ? find(title) : undefined;
      if (!page?.thumbnail || /\.svg|screenshot/i.test(page.pageimage ?? "")) return item;
      if (!item.url?.startsWith(WIKI) && !(expect?.test(page.description ?? "") && samePerson(item.name, page.title))) return item;
      const poster = /\/wikipedia\/en\//.test(page.thumbnail.source);
      return {
        ...item,
        image: page.thumbnail.source,
        shape: poster ? ("tall" as const) : ("photo" as const),
        credit: `https://${poster ? "en.wikipedia" : "commons.wikimedia"}.org/wiki/File:${encodeURIComponent(page.pageimage!)}`,
      };
    }),
  };
}
