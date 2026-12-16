import type { StartGroup } from "@/components/search-box";
import type { Subject } from "@/components/top-bar";
import { ALTERNATIVES, freeText } from "./alternatives";
import { PAIRS, toolPath } from "./compare";
import { FAMOUS, FAMOUS_PAIRS } from "./famous";
import { JOB_GROUPS } from "./groups";
import { CATEGORIES, LISTS } from "./lists";
import { KITS } from "./kits";
import { questionFor, QUESTIONS } from "./questions";
import type { Entry } from "./search";
import { sentence } from "./tiles";
import { JOBS } from "./tools";
import { TOPICS } from "./topics";

const names = (list: string[]) => `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
const JOB_ENTRIES = JOBS.map((j): Entry => ({
  kind: "Categories", href: `/best/${j.slug}`, label: j.title, hint: `${j.tools.length} tools`, words: `${j.title} ${j.words} free`, sites: j.tools.slice(0, 5).map((x) => x.site),
  note: `${names(j.tools.slice(0, 3).map((x) => x.name))} and more, ranked by ratings and real use.`,
}));
export const AREAS = JOB_GROUPS.map((g) => ({ title: g.title, jobs: g.jobs.flatMap((j) => JOB_ENTRIES.find((e) => e.href === `/best/${j.slug}`) ?? []) }));
const SWAP_ENTRIES = ALTERNATIVES.map((s): Entry => ({
  kind: "Alternatives", href: `/alternatives/${s.slug}`, label: `${s.tool.name} alternatives`, hint: `${s.others.length} tools, ${freeText(s)}`, words: `${s.tool.name} alternatives free alternative replacement similar instead`,
  sites: [s.tool.site], note: `${names(s.others.slice(0, 3).map((t) => t.name))}${s.others.length > 3 ? " and more" : ""}, ranked by ratings and real use.`,
}));
export const SUBJECTS = CATEGORIES.map((c): Subject => ({ id: c.id, title: c.name, href: `/rankings?c=${c.id}` }));
export const ENTRIES: Entry[] = [
  ...JOBS.flatMap((j) => j.tools.map((x): Entry => ({ kind: "Tools", href: toolPath(x.name), label: x.name, hint: j.title, words: x.name, also: `${j.title} ${j.words} ${x.platforms.join(" ")} ${x.price}`, sites: [x.site], note: `${x.note}. ${x.price}, on ${x.platforms.join(", ")}.` }))),
  ...SWAP_ENTRIES,
  ...JOB_ENTRIES,
  ...PAIRS.map((p): Entry => ({ kind: "Comparisons", href: `/compare/${p.slug}`, label: `${p.a.name} vs ${p.b.name}`, hint: p.job.title, words: `${p.a.name} vs ${p.b.name} compare`, sites: [p.a.site, p.b.site], note: "Popularity, price and where each one works, side by side." })),
  { kind: "Guides", href: "/find", label: "Find your next best app", hint: "Three questions, one answer", words: "find next best app help me choose recommend quiz which", sites: ["chatgpt.com", "canva.com"], note: "Say what you want to do, where you'll use it and what you'd pay. Get one clear answer." },
  ...KITS.map((k): Entry => ({ kind: "Guides", href: `/kits/${k.slug}`, label: `${k.name} kit`, hint: `${k.parts.length} apps`, words: `${k.name} kit ${k.title} free set bundle starter`, sites: k.parts.slice(0, 5).flatMap(([job]) => JOBS.find((j) => j.slug === job)?.tools[0].site ?? []), note: k.description })),
  ...TOPICS.map((t): Entry => ({ kind: "Guides", href: `/next/${t.slug}`, label: t.heading, hint: t.line, words: `${t.words} vote how to start`, also: t.choices.map((c) => c.name).join(" "), sites: [], note: t.description, subject: "records" })),
  ...LISTS.map((l): Entry => {
    const subject = CATEGORIES.find((c) => c.id === l.category)!;
    return { kind: "World rankings", href: `/${l.slug}`, label: sentence(l.title), hint: questionFor(l.slug) ?? subject.name, words: `${l.title} ${subject.name} ${questionFor(l.slug) ?? ""}`, sites: [], note: `Ranked by ${l.measure.toLowerCase()} and updated automatically.`, subject: subject.id };
  }),
];
const entry = (href: string) => ENTRIES.find((e) => e.href === href)!;
export const SWAP_MENU = FAMOUS.map((s) => entry(`/alternatives/${s.slug}`));
export const PAIR_MENU = FAMOUS_PAIRS.map((p) => entry(`/compare/${p.slug}`));
/** Numbers and links for the black panel beside each menu. */
export const MENU_SIDE = {
  free: JOBS.flatMap((j) => j.tools).filter((t) => t.price === "Free").length,
  pairs: PAIRS.length,
  kits: KITS.map((k) => ({ href: `/kits/${k.slug}`, name: k.name, sites: entry(`/kits/${k.slug}`).sites.slice(0, 2) })),
  topics: TOPICS.map((t) => ({ href: `/next/${t.slug}`, name: `Next ${t.thing}` })),
};
const ASKED = QUESTIONS.map((q): Entry => ({ ...entry(`/${q.slug}`), label: q.question, hint: sentence(q.list.title) }));
// Shown before anything is typed.
export const START: StartGroup[] = [
  { title: "Popular tools", look: "tiles", entries: ["ChatGPT", "Canva", "Notion", "CapCut", "Figma", "Spotify", "Google Chrome", "Visual Studio Code"].map((name) => entry(toolPath(name))) },
  { title: "Browse by job", look: "rows", entries: ["ai-assistants", "video-editing", "design", "note-taking", "to-do-and-productivity", "pdf-tools", "photo-editing", "password-managers", "music-streaming"].map((slug) => ({ ...entry(`/best/${slug}`), sites: entry(`/best/${slug}`).sites.slice(0, 1) })) },
  { title: "People want to know", look: "rows", entries: ASKED.slice(0, 6) },
];
