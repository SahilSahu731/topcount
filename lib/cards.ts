import type { Replace } from "@/components/instead";
import type { Match } from "@/components/versus";
import { freeText, type Swap } from "./alternatives";
import type { Pair } from "./compare";
import { faceOff, viewsFor, type Stats } from "./tool-stats";

const SHOWN = 4;

/** Each tool with the best scored ones to use in its place. */
export const replaceCards = (swaps: Swap[], stats: Stats): Replace[] => swaps.flatMap((s) => {
  const scored = viewsFor(s.job, stats).find((v) => v.lens === "best")?.tools ?? [];
  const best = scored.filter((t) => s.others.some((o) => o.name === t.name)).slice(0, SHOWN).map(({ name, site, note, price, score }) => ({ name, site, note, price, score: score ?? 0 }));
  return best.length ? [{ slug: s.slug, name: s.tool.name, site: s.tool.site, count: s.others.length, free: freeText(s), best }] : [];
});

/** Each pair with both scores, and how many of our rankings the higher scoring one leads. */
export const matchCards = (pairs: Pair[], stats: Stats): Match[] => pairs.map(({ slug, job, a, b }) => {
  const faces = faceOff(job, a, b, stats);
  const best = faces.find((f) => f.lens === "best");
  const decided = faces.filter((f) => f.winner);
  return {
    slug, job: job.title, winner: best?.winner, wins: decided.filter((f) => f.winner === best?.winner).length, of: decided.length,
    a: { name: a.name, site: a.site, score: best?.a?.display }, b: { name: b.name, site: b.site, score: best?.b?.display },
  };
});
