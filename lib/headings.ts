/** Each job in the words people type into a search engine. */
const HEADINGS: Record<string, string> = {
  "ai-assistants": "Best AI assistants and chatbots", "video-editing": "Best video editing software", design: "Best graphic design software", "note-taking": "Best note-taking apps",
  coding: "Best code editors", "ai-coding": "Best AI coding agents", "screen-recording": "Best screen recording and screenshot tools", "password-managers": "Best password managers",
  "web-browsers": "Best web browsers", "music-audio": "Best audio and music software", "3d-and-games": "Best 3D and game making software", "to-do-and-productivity": "Best to-do and productivity apps",
  messaging: "Best messaging apps", "video-calls": "Best video calling apps", "cloud-storage": "Best cloud storage", email: "Best email apps", office: "Best word processors and office apps", vpn: "Best VPNs", "language-learning": "Best language learning apps", writing: "Best grammar and writing tools", "media-players": "Best video players",
  "music-streaming": "Best music streaming apps", "photo-editing": "Best photo editing apps", "pdf-tools": "Best PDF readers and editors", "ai-images": "Best AI image generators", "website-builders": "Best website builders", "maps": "Best map and navigation apps", "reading": "Best reading and audiobook apps", "fitness": "Best fitness and running apps", "budgeting": "Best budgeting apps", "remote-desktop": "Best remote desktop software",
};
export const heading = (job: { slug: string; title: string }) => HEADINGS[job.slug] ?? `Best tools: ${job.title}`;
