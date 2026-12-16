import { getJson } from "./http";

export type StoreRating = { rating: number; votes: number };

/** US App Store ratings, through Apple's public lookup service. */
export async function appStoreRatings(ids: string[]): Promise<Record<string, StoreRating>> {
  const found: Record<string, StoreRating> = {};
  for (let i = 0; i < ids.length; i += 50) {
    const { results } = await getJson<{ results: { trackId: number; averageUserRating?: number; userRatingCount?: number }[] }>(`https://itunes.apple.com/lookup?id=${ids.slice(i, i + 50).join()}&country=us`);
    for (const r of results) if (r.averageUserRating && r.userRatingCount) found[r.trackId] = { rating: r.averageUserRating, votes: r.userRatingCount };
  }
  return found;
}
