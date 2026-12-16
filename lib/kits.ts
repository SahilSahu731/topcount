import type { JobCard } from "@/components/jobs-board";
import { worksOn, type Place } from "./choose";
import { JOBS } from "./tools";

export type Kit = { slug: string; name: string; title: string; line: string; /** Where it is used, when that is part of the idea. */ place?: Place; description: string; /** Each category in the kit, and what it's for. */ parts: [job: string, why: string][] };

/** Which jobs belong together is our choice. Which app fills each one is decided by its score. */
export const KITS: Kit[] = [
  { slug: "student", name: "Student", title: "Best free apps for students", line: "Lectures, essays and deadlines.",
    description: "A ready-made set of free apps for students: notes, documents, PDFs, deadlines, languages and more, each one chosen by score.",
    parts: [["note-taking", "Keep lecture notes"], ["office", "Write essays"], ["pdf-tools", "Read and mark PDFs"], ["to-do-and-productivity", "Never miss a deadline"], ["ai-assistants", "Get things explained"], ["writing", "Write and translate better"], ["cloud-storage", "Keep files safe"], ["language-learning", "Learn a language"]] },
  { slug: "youtuber", name: "YouTuber", title: "Best free apps for YouTubers", line: "Record, edit and publish.",
    description: "A ready-made set of free apps for YouTubers: recording, editing, sound, thumbnails and ideas, each one chosen by score.",
    parts: [["video-editing", "Edit the video"], ["screen-recording", "Record your screen"], ["music-audio", "Record and edit sound"], ["design", "Make the thumbnail"], ["photo-editing", "Fix the photos"], ["ai-assistants", "Find ideas and titles"], ["cloud-storage", "Back up footage"]] },
  { slug: "freelancer", name: "Freelancer", title: "Best free apps for freelancers", line: "Clients, files and money.",
    description: "A ready-made set of free apps for freelancers: client calls, email, contracts, tasks, money and a website, each one chosen by score.",
    parts: [["video-calls", "Meet clients"], ["email", "Stay on top of email"], ["to-do-and-productivity", "Track the work"], ["office", "Write proposals"], ["pdf-tools", "Handle contracts"], ["budgeting", "Watch your money"], ["website-builders", "Show your work"], ["cloud-storage", "Send big files"]] },
  { slug: "new-laptop", name: "New laptop", title: "First apps to install on a new laptop", line: "The first things to install.", place: "Windows",
    description: "The first free apps to install on a new laptop: browser, passwords, documents, video player and more, each one chosen by score.",
    parts: [["web-browsers", "Browse the web"], ["password-managers", "Keep passwords safe"], ["office", "Open documents"], ["media-players", "Play any video"], ["pdf-tools", "Open PDFs"], ["cloud-storage", "Back up your files"], ["messaging", "Message from your laptop"], ["music-streaming", "Listen to music"]] },
];
for (const kit of KITS) for (const [job] of kit.parts) if (!JOBS.some((j) => j.slug === job)) throw new Error(`lib/kits.ts: no category called ${job}`);

export const findKit = (slug: string) => KITS.find((k) => k.slug === slug);

/** The highest scored app in each part that is free or has a free plan. */
export const kitTools = (kit: Kit, jobs: JobCard[]) => kit.parts.flatMap(([slug]) => jobs.find((j) => j.slug === slug)?.tools.find((t) => t.price !== "Paid" && worksOn(t, kit.place ?? "any")) ?? []);
