import type { CategoryId } from "./lists";

export type Kind = "Tools" | "Alternatives" | "Categories" | "Comparisons" | "Guides" | "World rankings";
export type Entry = { kind: Kind; href: string; label: string; hint: string; /** What people type to find it. */ words: string; /** Weaker clues: its job and devices. */ also?: string; sites: string[]; note: string; subject?: CategoryId };

export const KINDS: Kind[] = ["Tools", "Alternatives", "Categories", "Comparisons", "Guides", "World rankings"];

const SKIP = /^(top|best|good|for|the|a|an|tool|tools|app|apps|software|program|to|of|or|and|like|who|is|are|what|which|has|have|in|on|does|where|do|how|list|lists|i|my|me|want|need|can|with|most|\d{2,})$/;
/** Short forms and other names. Each is replaced before the words are looked up. */
const SAME: [RegExp, string][] = [
  [/\b(vs ?code|vscode)\b/g, "visual studio code"], [/\bps\b/g, "photoshop"], [/\byt music\b/g, "youtube music"], [/\byt\b/g, "youtube"], [/\binsta\b/g, "instagram"], [/\b(g ?docs)\b/g, "google docs"],
  [/\b(g ?drive)\b/g, "google drive"], [/\bgmaps\b/g, "google maps"], [/\bms\b/g, "microsoft"], [/\bopen ?ai\b/g, "chatgpt"], [/\banthropic\b/g, "claude"], [/\bto do\b/g, "todo"],
  [/\b(pics?|pictures?|images?)\b/g, "photo"], [/\bpasswords?\b/g, "password"], [/\b(films?|movies?)\b/g, "movies"], [/\bsongs?\b/g, "songs"], [/\bbrowsers?\b/g, "browser"], [/\b(iphone|android|mobile)\b/g, "phone"], [/\bmacbook\b/g, "mac"],
  [/\b(substitutes?|replacements?|similar|instead)\b/g, "alternatives"], [/\bversus\b/g, "vs"], [/\b(man|guy|person|persons|human)\b/g, "people"], [/\b(woman|lady)\b/g, "women"], [/\b(excel|exel|spreadsheets?|powerpoint)\b/g, "office"], [/\brich(er)?\b/g, "richest"], [/\btall(er)?\b/g, "tallest"],
];

export const plain = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Edits between two words, where swapping two neighbouring letters counts once. Gives up past `most`. */
export function edits(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > most) return most + 1;
    before = last; last = row;
  }
  return last[b.length];
}

/** Slips allowed in a word of this length. */
const slips = (n: number) => (n < 3 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3);

const ENDING = /^(e?s|e?d|e?rs?|ors?|ing)$/;

/** How well a typed word fits a known one, from 0 to 1. */
function fit(typed: string, word: string, loose: boolean): number {
  if (typed === word) return 1;
  if (word.startsWith(typed)) return 0.9;
  if (word.length > 3 && typed.startsWith(word) && ENDING.test(typed.slice(word.length))) return 0.8;
  if (typed.length > 3 && word.includes(typed)) return 0.65;
  if (!loose) return 0;
  const most = slips(typed.length);
  if (!most) return 0;
  // Someone may still be typing, so the start of a longer word counts too.
  const whole = edits(typed, word, most);
  const start = word.length > typed.length + 1 && typed.length > 4 ? edits(typed, word.slice(0, typed.length), most) + 0.5 : most + 1;
  const n = Math.min(whole, start);
  if (n > most || (typed[0] !== word[0] && n > 1 && typed.length < 7)) return 0;
  return 0.72 - 0.4 * (n / typed.length) - (typed[0] === word[0] ? 0 : 0.05);
}

type Ready = { entry: Entry; label: string[]; /** Label words that carry meaning. */ size: number; words: string[]; also: string[]; joined: string };
export const prepare = (entries: Entry[]): Ready[] => entries.map((entry) => {
  const label = plain(entry.label).split(" ");
  return { entry, label, size: Math.max(1, label.filter((w) => !SKIP.test(w) && w !== "world").length), words: [...new Set(plain(entry.words).split(" "))].filter((w) => !label.includes(w)), also: [...new Set(plain(entry.also ?? "").split(" "))], joined: label.join("") };
});

type Hit = { entry: Entry; score: number; /** The known words it matched on. */ read: string[]; missed: number };

function rate(e: Ready, typed: string[], loose: boolean): Hit {
  const joined = typed.join("");
  // "chat gpt" and "chatgpt" are the same name.
  const off = loose && joined.length > 2 ? edits(joined, e.joined, slips(joined.length)) : Infinity;
  const asOne = joined.length < 3 ? 0 : joined === e.joined ? 1 : e.joined.startsWith(joined) ? 0.9 : off <= slips(joined.length) ? 0.72 - 0.4 * (off / joined.length) : 0;
  let sum = 0, missed = 0;
  const read: string[] = [];
  for (const t of typed) {
    let best = 0, word = t;
    for (const [list, weight] of [[e.label, 1], [e.words, 0.85], [e.also, 0.55]] as const)
      for (const w of list) { const s = fit(t, w, loose) * weight; if (s > best) { best = s; word = w; } }
    if (!best) missed++; else read.push(word);
    sum += best;
  }
  const average = sum / typed.length;
  // A short name the words cover fully beats a long one that only contains them.
  const score = average + 0.1 * Math.min(1, typed.length / e.size);
  return asOne && asOne + 0.1 > score ? { entry: e.entry, score: asOne + 0.1, read: e.label, missed: 0 } : { entry: e.entry, score, read, missed };
}

const pairsIn = (w: string) => new Set(Array.from({ length: Math.max(w.length - 1, 0) }, (_, i) => w.slice(i, i + 2)));
function alike(a: string, b: string) {
  const [x, y] = [pairsIn(a), pairsIn(b)];
  return (2 * [...x].filter((p) => y.has(p)).length) / (x.size + y.size || 1);
}

export type Found = { entries: Entry[]; /** The spelling used instead of what was typed. */ meant?: string; /** Nothing really fits, so these are only the nearest. */ nearest?: boolean };

const NEAREST = 6;

/** Finds entries for what was typed. Wrong spelling falls back to the closest words, so there is always something to show. */
export function search(index: Ready[], query: string, perKind: number, allowed: (e: Entry) => boolean = () => true): Found {
  let text = plain(query);
  for (const [from, to] of SAME) text = text.replace(from, to);
  const all = text.split(" ").filter(Boolean);
  if (!all.length) return { entries: [] };
  const useful = all.filter((w) => !SKIP.test(w));
  const typed = useful.length ? useful : all;
  const pool = index.filter((e) => allowed(e.entry));

  let hits = pool.map((e) => rate(e, typed, false)).filter((h) => !h.missed);
  const exact = hits.length > 0;
  if (!exact) {
    const rated = pool.map((e) => rate(e, typed, true)).filter((h) => h.score > 0.3);
    const top = Math.max(0, ...rated.map((h) => h.score));
    hits = rated.filter((h) => h.score > top * 0.82);
  }
  if (!hits.length) {
    const joined = typed.join("");
    const names = pool.filter((e) => e.entry.kind !== "Alternatives" && e.entry.kind !== "Comparisons");
    return { nearest: true, entries: (names.length ? names : pool).map((e) => ({ entry: e.entry, s: Math.max(alike(joined, e.joined), ...e.label.map((w) => alike(joined, w))) })).sort((a, b) => b.s - a.s).filter((x) => x.s > 0.2).slice(0, NEAREST).map((x) => x.entry) };
  }
  hits.sort((a, b) => b.score - a.score);
  const lead = (k: Kind) => hits.find((h) => h.entry.kind === k)?.score ?? -1;
  const entries = [...KINDS].sort((a, b) => lead(b) - lead(a)).flatMap((k) => hits.filter((h) => h.entry.kind === k).slice(0, perKind).map((h) => h.entry));
  const meant = exact ? undefined : hits[0].read.join(" ");
  return { entries, meant: meant && meant !== typed.join(" ") ? meant : undefined };
}
