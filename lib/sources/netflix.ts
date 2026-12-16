import { format } from "../format";
import type { SourceResult } from "../types";
import { USER_AGENT } from "./http";

// Netflix publishes its weekly Top 10 as a file. Films and shows each come as an
// English and a non-English chart, joined here and ranked by views.
export async function netflix(kind: "Films" | "TV"): Promise<SourceResult> {
  const res = await fetch("https://www.netflix.com/tudum/top10/data/all-weeks-global.tsv", {
    headers: { "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Netflix answered ${res.status}`);
  const [head, ...lines] = (await res.text()).trim().split("\n").map((l) => l.trim().split("\t"));
  const col = (name: string) => head.indexOf(name);
  const week = lines.reduce((latest, l) => (l[col("week")] > latest ? l[col("week")] : latest), "");
  const art = await artwork(kind);
  const items = lines
    .filter((l) => l[col("week")] === week && l[col("category")].startsWith(kind))
    .map((l) => {
      const season = l[col("season_title")];
      const views = Number(l[col("weekly_views")]);
      const weeks = Number(l[col("cumulative_weeks_in_top_10")]);
      const name = season && season !== "N/A" ? season : l[col("show_title")];
      const image = art.get(plain(name));
      return {
        name,
        image,
        shape: image ? ("wide" as const) : undefined,
        value: views,
        display: format(views, "count"),
        detail: `${weeks} week${weeks === 1 ? "" : "s"} in the Top 10`,
      };
    });
  const until = new Date(week).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return {
    items,
    source: { name: "Netflix", url: "https://www.netflix.com/tudum/top10" },
    note: `Worldwide views in the week ending ${until}.`,
  };
}

/** The artwork on Netflix's own chart pages, by title. Pictures are a bonus, so a page that fails is skipped. */
async function artwork(kind: "Films" | "TV"): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  const paths = kind === "Films" ? ["", "/films-non-english"] : ["/tv", "/tv-non-english"];
  await Promise.all(paths.map(async (path) => {
    try {
      const res = await fetch(`https://www.netflix.com/tudum/top10${path}`, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(30_000), cache: "no-store" });
      if (!res.ok) throw new Error(`Netflix answered ${res.status}`);
      const films = (await res.text()).matchAll(/"url":"([^"]+)","width":1200\}\]\}\},"top10Video":\{"__typename":"Top10PulseVideo","title":"([^"]+)"/g);
      for (const [, src, name] of films) found.set(plain(name), src);
    } catch (error) {
      console.error("Netflix artwork skipped:", error);
    }
  }));
  return found;
}

/** Titles differ between the file and the page in punctuation. */
const plain = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
