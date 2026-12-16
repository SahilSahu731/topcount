import { format, type Unit } from "../format";
import type { SourceResult } from "../types";
import { getJson } from "./http";

type Row = { country: { value: string }; countryiso3code: string; date: string; value: number | null };
type Country = { id: string; iso2Code: string; region: { value: string } };

export async function countries(indicator: string, unit: Unit, { scale = 1, maxAge = 5 } = {}): Promise<SourceResult> {
  const [[, rows], [, all]] = await Promise.all([
    getJson<[unknown, Row[]]>(`https://api.worldbank.org/v2/country/all/indicator/${indicator}?format=json&mrnev=1&per_page=400`),
    getJson<[unknown, Country[]]>("https://api.worldbank.org/v2/country?format=json&per_page=400"),
  ]);
  // The API mixes in groups such as "Arab World"; keep real countries only.
  const real = new Map(all.filter((c) => c.region.value !== "Aggregates").map((c) => [c.id, c]));
  // Some countries stopped reporting decades ago; leave those out rather than rank stale numbers.
  const newest = Math.max(...rows.map((r) => Number(r.date)));
  return {
    items: rows
      .filter((r) => r.value && Number(r.date) >= newest - maxAge && real.has(r.countryiso3code))
      .map((r) => ({
        name: r.country.value,
        value: r.value! * scale,
        display: format(r.value! * scale, unit),
        detail: `${r.date} figure`,
        flag: real.get(r.countryiso3code)!.iso2Code,
      })),
    source: { name: "World Bank", url: `https://data.worldbank.org/indicator/${indicator}` },
    note: `Uses each country's most recent published year, up to ${maxAge} year${maxAge === 1 ? "" : "s"} back. The World Bank does not list Taiwan separately.`,
  };
}
