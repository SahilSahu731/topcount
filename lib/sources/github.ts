import { format } from "../format";
import type { SourceResult } from "../types";
import { getJson } from "./http";

type Repo = {
  full_name: string;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  owner: { avatar_url: string };
};

export async function starredRepos(): Promise<SourceResult> {
  const repos = new Map<string, Repo>();
  for (let page = 1; page <= 5; page++) {
    const data = await getJson<{ items: Repo[] }>(
      `https://api.github.com/search/repositories?q=stars:%3E10000&sort=stars&order=desc&per_page=100&page=${page}`,
    );
    for (const repo of data.items) repos.set(repo.full_name, repo);
  }
  return {
    items: [...repos.values()].map((r) => ({
      name: r.full_name,
      value: r.stargazers_count,
      display: format(r.stargazers_count, "count"),
      detail: r.language ?? undefined,
      image: `${r.owner.avatar_url}&s=80`,
      url: r.html_url,
    })),
    source: { name: "GitHub", url: "https://github.com/search?q=stars%3A%3E10000&s=stars&o=desc&type=repositories" },
  };
}
