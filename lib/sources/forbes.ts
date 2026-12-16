import { countryCode } from "../countries";
import { format } from "../format";
import type { SourceResult } from "../types";
import { getJson } from "./http";

type Person = {
  personName: string;
  finalWorth: number; // millions of USD
  countryOfCitizenship?: string;
  source?: string;
  gender?: string;
  uri?: string;
};

// The endpoint behind Forbes' own real-time page. It is undocumented, so it may change.
export async function billionaires(filter: { country?: string; gender?: string } = {}): Promise<SourceResult> {
  const data = await getJson<{ personList: { personsLists: Person[] } }>(
    "https://www.forbes.com/forbesapi/person/rtb/0/position/true.json?limit=4000&fields=personName,finalWorth,countryOfCitizenship,source,gender,uri",
  );
  const items = data.personList.personsLists
    .filter((p) => p.finalWorth > 0)
    .filter((p) => !filter.country || p.countryOfCitizenship === filter.country)
    .filter((p) => !filter.gender || p.gender === filter.gender)
    .sort((a, b) => b.finalWorth - a.finalWorth)
    .map((p) => ({
      name: p.personName,
      value: p.finalWorth * 1e6,
      display: format(p.finalWorth * 1e6, "usd"),
      detail: p.source,
      country: p.countryOfCitizenship,
      flag: countryCode(p.countryOfCitizenship),
      url: p.uri ? `https://www.forbes.com/profile/${p.uri}/` : undefined,
    }));
  return {
    items,
    source: { name: "Forbes Real-Time Billionaires", url: "https://www.forbes.com/real-time-billionaires/" },
    note: "Net worth is an estimate that moves with share prices.",
  };
}
