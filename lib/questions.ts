import { findList, type ListDef } from "./lists";

/** What people actually ask, and the list whose number one answers it. In the order they are shown. */
const ASKED: [slug: string, question: string][] = [
  ["richest-people", "Who is the richest person alive?"],
  ["tallest-buildings", "What is the tallest building?"],
  ["most-international-goals", "Who has the most international goals?"],
  ["most-subscribed-youtube-channels", "Who is the biggest YouTuber?"],
  ["most-populated-countries", "Which country has the most people?"],
  ["most-streamed-songs", "What is Spotify's top song ever?"],
  ["biggest-movies-this-year", "What is the biggest movie of the year?"],
  ["richest-countries", "Which country is richest per person?"],
  ["most-spoken-languages", "What is the most spoken language?"],
  ["netflix-shows", "What is number one on Netflix?"],
  ["most-popular-spotify-artists", "Who is Spotify's top artist?"],
  ["highest-mountains", "What is the highest mountain?"],
  ["longest-living-countries", "Where do people live the longest?"],
  ["best-selling-video-games", "What is the best selling video game?"],
  ["fifa-ranking", "Who is football's number one team?"],
  ["richest-women", "Who is the richest woman alive?"],
  ["biggest-cities", "What is the biggest city?"],
  ["most-played-steam-games", "What is Steam's most played game?"],
  ["richest-people-india", "Who is the richest person in India?"],
  ["biggest-economies", "Who has the biggest economy?"],
];

export type Question = { slug: string; question: string; list: ListDef };
export const QUESTIONS: Question[] = ASKED.map(([slug, question]) => {
  const list = findList(slug);
  if (!list) throw new Error(`lib/questions.ts: no list called ${slug}`);
  return { slug, question, list };
});
export const questionFor = (slug: string) => QUESTIONS.find((q) => q.slug === slug)?.question;
