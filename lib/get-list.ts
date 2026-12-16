import { unstable_cache } from "next/cache";
import { after } from "next/server";
import type { ListDef } from "./lists";
import type { ListData } from "./types";

const MAX_ITEMS = 500;
const RETRY_S = 300;
const inFlight = new Map<string, Promise<ListData>>();

// After a failure, wait before asking again so reloads do not hammer a struggling source.
const COOL_DOWN_MS = 60_000;
const failedAt = new Map<string, number>();

async function load(list: ListDef): Promise<ListData> {
  const result = await list.load();
  const items = result.items
    .filter((i) => i.name && Number.isFinite(i.value))
    .sort((a, b) => (result.ordered ? 0 : b.value - a.value))
    .slice(0, MAX_ITEMS);
  // Throwing keeps the previous good copy in the cache instead of a broken one.
  if (items.length < 10) throw new Error(`${list.slug}: only ${items.length} usable rows`);
  return { ...result, items, fetchedAt: new Date().toISOString() };
}

/** Cached list data. After `refresh` seconds the next visit triggers a background update. */
export function getList(list: ListDef): Promise<ListData> {
  const running = inFlight.get(list.slug);
  if (running) return running;
  if (Date.now() - (failedAt.get(list.slug) ?? 0) < COOL_DOWN_MS) {
    return Promise.reject(new Error(`${list.slug}: waiting after a recent failure`));
  }
  const mode = process.env.YOUTUBE_API_KEY ? "yt-key" : "no-key";
  const cached = (revalidate: number, ...extraKey: string[]) =>
    unstable_cache(() => load(list), ["list-v14", list.slug, mode, ...extraKey], { revalidate })();
  const promise = cached(list.refresh)
    // Without its photos, a list is retried every few minutes instead of waiting out `refresh`.
    .then((data) => (data.incomplete && list.refresh > RETRY_S ? cached(RETRY_S, "retry") : data))
    .catch((error) => {
      failedAt.set(list.slug, Date.now());
      throw error;
    })
    .finally(() => inFlight.delete(list.slug));
  inFlight.set(list.slug, promise);
  return promise;
}

const PATIENCE_MS = 5000;

/** For pages that show many lists: null when one fails or is slow, so it cannot hold up the others. A slow one finishes in the background for the next visit. */
export function getListSoon(list: ListDef): Promise<ListData | null> {
  const job = getList(list).catch((error): null => { console.error(list.slug, error instanceof Error ? error.message : error); return null; });
  after(job);
  return Promise.race([job, new Promise<null>((done) => setTimeout(done, PATIENCE_MS, null))]);
}
