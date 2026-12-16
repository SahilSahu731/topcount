import { countryCode } from "../countries";
import type { SourceResult } from "../types";
import { getJson } from "./http";

// ESPN's endpoints power its own pages. They are undocumented, so they may change.
const ESPN = "https://site.api.espn.com/apis";

export async function leagueTable(league: string): Promise<SourceResult> {
  type Entry = { team: { displayName: string; logos?: { href: string }[]; links?: { href: string }[] }; stats: { name: string; value?: number }[] };
  const data = await getJson<{ children: { standings: { seasonDisplayName: string; entries: Entry[] } }[] }>(
    `${ESPN}/v2/sports/soccer/${league}/standings`,
  );
  const { entries, seasonDisplayName } = data.children[0].standings;
  const teams = entries
    .map(({ team, stats }) => ({ team, stat: (name: string) => stats.find((s) => s.name === name)?.value ?? 0 }))
    .sort((a, b) => a.stat("rank") - b.stat("rank"));
  return {
    ordered: true, // equal points are separated by goal difference
    items: teams.map(({ team, stat }) => {
      const diff = stat("pointDifferential");
      return {
        name: team.displayName,
        value: stat("points"),
        display: `${stat("points")} pts`,
        detail: `Played ${stat("gamesPlayed")}, won ${stat("wins")}, drew ${stat("ties")}, lost ${stat("losses")}, goal difference ${diff > 0 ? "+" : ""}${diff}`,
        image: team.logos?.[0]?.href,
        shape: "logo" as const,
        url: team.links?.[0]?.href,
      };
    }),
    source: { name: "ESPN", url: `https://www.espn.com/soccer/standings/_/league/${league}` },
    note: `${seasonDisplayName} season.`,
  };
}

export async function leagueScorers(league: string): Promise<SourceResult> {
  type Leader = { value: number; displayValue: string; athlete: { displayName: string; team?: { displayName: string }; links?: { href: string }[] } };
  const data = await getJson<{ season: { displayName: string }; stats: { name: string; leaders: Leader[] }[] }>(
    `${ESPN}/site/v2/sports/soccer/${league}/statistics`,
  );
  const goals = data.stats.find((s) => s.name === "goalsLeaders");
  if (!goals) throw new Error("ESPN: no goals table");
  return {
    items: goals.leaders.map((l) => ({
      name: l.athlete.displayName,
      value: l.value,
      display: `${l.value} goals`,
      detail: [l.athlete.team?.displayName, l.displayValue.match(/Matches: \d+/)?.[0].replace("Matches:", "matches")].filter(Boolean).join(", "),
      url: l.athlete.links?.[0]?.href,
    })),
    source: { name: "ESPN", url: `https://www.espn.com/soccer/stats/_/league/${league}` },
    note: `${data.season.displayName} season.`,
  };
}

export async function fifaRanking(): Promise<SourceResult> {
  const { Results } = await getJson<{ Results: { TeamName: { Description: string }[]; DecimalTotalPoints: number; PubDate: string }[] }>(
    "https://api.fifa.com/api/v3/rankings/?gender=1&count=250&language=en",
  );
  const date = new Date(Results[0].PubDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return {
    items: Results.map((r) => ({
      name: r.TeamName[0].Description,
      value: r.DecimalTotalPoints,
      display: `${Math.round(r.DecimalTotalPoints).toLocaleString("en-US")} pts`,
      flag: countryCode(r.TeamName[0].Description),
    })),
    source: { name: "FIFA", url: "https://inside.fifa.com/fifa-world-ranking/men" },
    note: `Official ranking published ${date}.`,
  };
}
