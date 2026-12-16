import { LISTS, type ListDef } from "./lists";

// The order lists are shown in.
const PLAN = [
  "richest-people",
  "tallest-buildings",
  "most-followed-instagram-accounts",
  "most-played-steam-games",
  "biggest-movies-this-year",
  "most-streamed-songs",
  "richest-countries",
  "most-popular-spotify-artists",
  "cryptocurrencies",
  "highest-mountains",
  "richest-women",
  "most-spoken-languages",
  "best-selling-video-games",
  "longest-living-countries",
  "most-followed-tiktok-accounts",
  "most-international-goals",
  "most-populated-countries",
  "richest-people-india",
  "strongest-earthquakes",
  "premier-league-table",
  "netflix-shows",
  "most-liked-youtube-videos",
  "biggest-cities-india",
  "most-cricket-centuries",
  "highest-grossing-indian-movies",
  "tallest-statues",
  "most-read-wikipedia",
  "fifa-ranking",
  "most-subscribed-youtube-channels",
  "netflix-movies",
  "most-world-cup-goals",
  "biggest-cities",
  "richest-indian-states",
  "biggest-tech-companies",
  "biggest-economies",
  "highest-grossing-movies",
  "premier-league-scorers",
  "indian-super-league-table",
  "biggest-hindi-movies-this-year",
  "most-downloaded-ai-models",
];

const place = (l: ListDef) => (PLAN.includes(l.slug) ? PLAN.indexOf(l.slug) : PLAN.length);
/** One category's lists in order. A list not named above goes last. */
export const listsIn = (category: string) => LISTS.filter((l) => l.category === category).sort((a, b) => place(a) - place(b));

export const sentence = (title: string) => title[0].toUpperCase() + title.slice(1);
