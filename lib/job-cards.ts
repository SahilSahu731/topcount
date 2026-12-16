import type { JobCard } from "@/components/jobs-board";
import { JOB_GROUPS } from "./groups";
import { viewsFor, type Stats } from "./tool-stats";
import { JOBS } from "./tools";

/** Every category with its tools in score order, as the interactive parts of the site need them. */
export const jobCards = (stats: Stats): JobCard[] => JOBS.map((job) => ({
  slug: job.slug, title: job.title,
  tools: (viewsFor(job, stats).find((v) => v.lens === "best")?.tools ?? []).map(({ name, site, note, price, platforms, score, rating, play, ios }) => ({
    name, site, note, price, platforms, score: score ?? 0, rating,
    // Only phones whose store page we hold, so nobody is sent to an app that isn't there.
    phones: platforms.includes("Phone") ? `${play ? "A" : ""}${ios ? "I" : ""}` : "",
  })),
}));

/** For the three questions: what people want most, then every area. */
export const GUIDE_AREAS = [
  { id: "popular", title: "Popular", slugs: ["ai-assistants", "video-editing", "note-taking", "design", "photo-editing", "pdf-tools", "music-streaming", "password-managers"] },
  ...JOB_GROUPS.map(({ id, title, jobs }) => ({ id, title, slugs: jobs.map((j) => j.slug) })),
];

export const AREA_SLUGS = JOB_GROUPS.map(({ id, title, jobs }) => ({ id, title, slugs: jobs.map((j) => j.slug) }));
