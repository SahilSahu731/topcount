import { JOBS } from "./tools";

/** Each category as the thing someone wants to do, for "I want to …". */
export const VERBS: Record<string, string> = {
  "ai-assistants": "Ask an AI", "ai-images": "Make AI images", "ai-coding": "Code with AI", writing: "Write better",
  "video-editing": "Edit videos", design: "Design something", "photo-editing": "Edit photos", "music-audio": "Make music or audio", "3d-and-games": "Make 3D or games", "screen-recording": "Record my screen",
  "note-taking": "Take notes", "to-do-and-productivity": "Get things done", office: "Write documents", "pdf-tools": "Work with PDFs", email: "Manage email", "video-calls": "Make video calls", "cloud-storage": "Store files online",
  "web-browsers": "Browse the web", "password-managers": "Keep passwords safe", vpn: "Use a VPN", coding: "Write code", "website-builders": "Build a website", "remote-desktop": "Control another computer",
  messaging: "Message people", "music-streaming": "Listen to music", "media-players": "Play videos", maps: "Find my way", reading: "Read books", fitness: "Get fit", budgeting: "Manage money", "language-learning": "Learn a language",
};
for (const job of JOBS) if (!VERBS[job.slug]) throw new Error(`lib/verbs.ts: no words for ${job.slug}`);
