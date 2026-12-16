import * as cheerio from "cheerio";
import { countryCode } from "../countries";
import { format, type Unit } from "../format";
import type { Item, SourceResult } from "../types";
import { USER_AGENT } from "./http";

export type WikiTable = {
  page: string;
  /**
   * Column header patterns, tested against the header text (both lines joined when
   * the header has two). The first table that has both `name` and `value` is used.
   */
  name: RegExp;
  value: RegExp;
  detail?: RegExp[];
  country?: RegExp;
  unit: Unit;
  scale?: number;
  /** Show the cell as written, for values such as "₹1,968–2,054 crore" */
  verbatim?: boolean;
  note?: string;
  /** Rows to leave out, such as totals */
  skip?: RegExp;
  /** Join every matching table, for rankings a page splits into parts */
  merge?: boolean;
  /** The row names are countries or teams, so derive the flag from the name */
  nameIsCountry?: boolean;
  /** Use the last matching value column instead of the first */
  lastValue?: boolean;
};

export type WikiItem = Item & { youtubeId?: string };

const ATTEMPTS = 4;

// Article pages come from Wikipedia's cache, so they allow far more traffic than its API.
async function download(page: string) {
  const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`;
  for (let attempt = 1; ; attempt++) {
    let problem: string;
    let wait = attempt * 4;
    try {
      const res = await fetch(url, {
        headers: { "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(30_000),
        cache: "no-store",
      });
      if (res.ok) return await res.text();
      problem = `Wikipedia answered ${res.status} for "${page}"`;
      if (res.status === 404) throw new Error(problem);
      wait = Math.min(Number(res.headers.get("retry-after")) || wait, 60);
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
      if (problem.includes("404")) throw error;
    }
    if (attempt === ATTEMPTS) throw new Error(problem);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
}

// One page at a time with a short gap, so a cold start does not arrive as a burst.
let queue: Promise<unknown> = Promise.resolve();
function fetchPage(page: string) {
  const run = queue.then(() => download(page));
  queue = run.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 300)));
  return run;
}

const tidy = (s: string) => s.replace(/\[[^\]]*\]/g, "").replace(/[†‡⁂§ǂ^♦\u00ad]/g, "").replace(/\s+/g, " ").trim();

function toNumber(text: string, scale?: number) {
  const n = firstNumber(text);
  if (scale) return n * scale;
  return /^[^\d]*[\d.,]+(?:\s*[–-]\s*[\d.,]+)?\s*million/i.test(text) ? n * 1e6 : n;
}

function firstNumber(text: string) {
  const match = text.match(/[$₹]\s*([\d,]+(?:\.\d+)?)/) ?? text.match(/([\d,]+(?:\.\d+)?)/);
  return match ? Number(match[1].replace(/,/g, "")) : NaN;
}

const VIDEO = /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/;
const CHANNEL = /youtube\.com\/channel\/(UC[\w-]{22})/;

export async function wikiTable(config: WikiTable): Promise<Omit<SourceResult, "items"> & { items: WikiItem[] }> {
  const $ = cheerio.load(await fetchPage(config.page));

  // Video links sit in the footnotes, so follow them before footnote marks are removed.
  const youtubeId = (row: ReturnType<typeof $>) => {
    const links: string[] = [];
    row.find("a[href]").each((_, a) => {
      const href = $(a).attr("href")!;
      links.push(href);
      if (href.startsWith("#cite_note")) {
        const id = decodeURIComponent(href.slice(1)).replace(/"/g, '\\"');
        $(`[id="${id}"] a[href*="youtu"]`).each((_, b) => void links.push($(b).attr("href")!));
      }
    });
    for (const link of links) {
      const id = link.match(VIDEO)?.[1] ?? link.match(CHANNEL)?.[1];
      if (id) return id;
    }
  };
  $("table.wikitable tr").each((_, tr) => {
    const id = youtubeId($(tr));
    if (id) $(tr).attr("data-yt", id);
  });
  $('style, sup, .sortkey, [style*="display:none"], [style*="display: none"]').remove();
  $("table.wikitable br").replaceWith(", ");
  $("table.wikitable li").append(", ");
  $("table.wikitable .flagicon").each((_, el) => void $(el).before(" , "));

  const found: WikiItem[] = [];
  let asOf: string | undefined;
  for (const table of $("table.wikitable").toArray()) {
    // Lay cells on a grid so merged cells (rowspan/colspan) line up with their headers.
    const grid: { text: string; href?: string }[][] = [];
    const rows = $(table).find("tr").toArray();
    rows.forEach((tr, y) => {
      grid[y] ??= [];
      let x = 0;
      $(tr).children("td, th").each((_, cell) => {
        while (grid[y][x]) x++;
        const w = Number($(cell).attr("colspan")) || 1;
        const h = Number($(cell).attr("rowspan")) || 1;
        const parts = tidy($(cell).text()).split(",").map((p) => p.trim()).filter(Boolean);
        const entry = {
          // Rejoin numbers like "2,942" that the split above separated.
          text: parts.join(", ").replace(/(\d), (?=\d{3}\b)/g, "$1,").replace(/, \(/g, " (").replace(/\band, /g, "and ").replace(/\s*\/, /g, " / "),
          href: $(cell).find('a[href^="/wiki/"], a[href^="https://en.wikipedia.org/wiki/"]').first().attr("href"),
        };
        for (let dy = 0; dy < h && y + dy < rows.length; dy++) {
          grid[y + dy] ??= [];
          for (let dx = 0; dx < w; dx++) grid[y + dy][x + dx] = entry;
        }
        x += w;
      });
    });

    const twoLine = rows[1] && $(rows[1]).children("td").length === 0;
    const header = (grid[0] ?? []).map((c, x) => {
      const below = twoLine ? grid[1][x] : undefined;
      return ((c?.text ?? "") + (below && below !== c ? ` ${below.text}` : "")).replace(/,?\s+/g, " ");
    });
    const col = (pattern?: RegExp) => (pattern ? header.findIndex((h) => pattern.test(h)) : -1);
    const nameCol = col(config.name);
    const valueCol = config.lastValue ? header.findLastIndex((h) => config.value.test(h)) : col(config.value);
    if (nameCol < 0 || valueCol < 0) continue;
    const countryCol = col(config.country);
    const detailCols = (config.detail ?? []).map(col).filter((c) => c >= 0);

    const items: WikiItem[] = [];
    grid.slice(1).forEach((row, i) => {
      if (twoLine && i === 0) return;
      // One cell spanning the whole row is a footer such as "As of 14 December 2026".
      if (row[nameCol] && row[nameCol] === row[valueCol]) {
        asOf ??= row[nameCol].text.match(/(?:as of|updated(?: on)?)\s+((?:\d{1,2} )?[A-Z][a-z]+ (?:\d{1,2}, ?)?\d{4})/i)?.[1];
        return;
      }
      const name = row[nameCol]?.text.replace(/^"|"$/g, "").replace(/\s*\(\d+\)$/, "");
      const raw = row[valueCol]?.text ?? "";
      const value = toNumber(raw, config.scale);
      if (!name || config.skip?.test(name) || !Number.isFinite(value)) return;
      const country = countryCol >= 0 ? row[countryCol]?.text || undefined : undefined;
      const href = row[nameCol].href;
      items.push({
        name,
        value,
        display: config.verbatim ? raw : format(value, config.unit),
        detail: detailCols.map((c) => row[c]?.text).filter(Boolean).join(" · ") || undefined,
        country,
        flag: countryCode(config.nameIsCountry ? name : country),
        url: href && new URL(href, "https://en.wikipedia.org").href,
        youtubeId: $(rows[i + 1]).attr("data-yt"),
      });
    });
    found.push(...items);
    if (!config.merge && found.length >= 10) break;
    if (!config.merge) found.length = 0;
  }

  if (found.length >= 10) {
    const seen = new Set<string>();
    return {
      items: found
        .sort((a, b) => b.value - a.value)
        .filter((i) => {
          // Merged tables can repeat an entry.
          const key = `${i.name}|${i.detail}`;
          return !seen.has(key) && seen.add(key);
        }),
      source: { name: "Wikipedia", url: `https://en.wikipedia.org/wiki/${config.page.replace(/ /g, "_")}` },
      note: [asOf && `Wikipedia's figures are from ${asOf}.`, config.note].filter(Boolean).join(" ") || undefined,
    };
  }
  throw new Error(`Wikipedia: no matching table on "${config.page}"`);
}
