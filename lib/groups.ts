import { JOBS, type Job } from "./tools";

/** Categories sorted into a few plain areas, so nobody has to read a list of thirty. */
const GROUPS: { id: string; title: string; slugs: string[] }[] = [
  { id: "ai", title: "AI", slugs: ["ai-assistants", "ai-images", "ai-coding", "writing"] },
  { id: "create", title: "Create", slugs: ["video-editing", "design", "photo-editing", "music-audio", "3d-and-games", "screen-recording"] },
  { id: "work", title: "Work and study", slugs: ["note-taking", "to-do-and-productivity", "office", "pdf-tools", "email", "video-calls", "cloud-storage"] },
  { id: "web", title: "Computer and web", slugs: ["web-browsers", "password-managers", "vpn", "coding", "website-builders", "remote-desktop"] },
  { id: "life", title: "Everyday life", slugs: ["messaging", "music-streaming", "media-players", "maps", "reading", "fitness", "budgeting", "language-learning"] },
];

export type Group = { id: string; title: string; jobs: Job[] };
const find = (slug: string) => {
  const job = JOBS.find((j) => j.slug === slug);
  if (!job) throw new Error(`lib/groups.ts: no category called ${slug}`);
  return job;
};
export const JOB_GROUPS: Group[] = GROUPS.map(({ slugs, ...g }) => ({ ...g, jobs: slugs.map(find) }));
for (const job of JOBS) if (!GROUPS.some((g) => g.slugs.includes(job.slug))) throw new Error(`lib/groups.ts: ${job.slug} is in no group`);
