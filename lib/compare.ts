import { JOBS, type Job, type Tool } from "./tools";

export type Pair = { job: Job; a: Tool; b: Tool; slug: string };

export const toolSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The match-ups people look for most. These are linked and sent to search engines; any other pair in a job also works. */
const POPULAR: [string, string][] = [
  ["ChatGPT", "Claude"], ["ChatGPT", "Gemini"], ["ChatGPT", "Perplexity"], ["Claude", "Gemini"], ["Ollama", "LM Studio"],
  ["CapCut", "DaVinci Resolve"], ["DaVinci Resolve", "Adobe Premiere"], ["Shotcut", "Kdenlive"], ["Shotcut", "OpenShot"],
  ["Canva", "Figma"], ["Figma", "Sketch"], ["GIMP", "Adobe Photoshop"], ["GIMP", "Krita"], ["GIMP", "Photopea"],
  ["Notion", "Obsidian"], ["Notion", "Evernote"], ["Obsidian", "Logseq"], ["Evernote", "Microsoft OneNote"], ["Notion", "Anytype"],
  ["Visual Studio Code", "Grok Build (Cursor)"], ["Visual Studio Code", "Zed"], ["Visual Studio Code", "Sublime Text"], ["Grok Build (Cursor)", "Antigravity"], ["Visual Studio Code", "PyCharm"],
  ["Codex", "Claude Code"], ["Claude Code", "OpenCode"], ["Claude Code", "GitHub Copilot"],
  ["OBS Studio", "Loom"], ["Loom", "Cap"], ["Shottr", "CleanShot X"], ["OBS Studio", "Camtasia"],
  ["Bitwarden", "1Password"], ["Bitwarden", "LastPass"], ["Bitwarden", "Proton Pass"], ["1Password", "LastPass"],
  ["Google Chrome", "Firefox"], ["Google Chrome", "Brave"], ["Brave", "Firefox"], ["Google Chrome", "Microsoft Edge"], ["Opera", "Vivaldi"],
  ["Audacity", "ocenaudio"], ["Audacity", "GarageBand"], ["Wispr Flow", "MacWhisper"], ["REAPER", "Ableton Live"],
  ["Unity", "Godot"], ["Unity", "Unreal Engine"], ["Godot", "Unreal Engine"], ["FreeCAD", "Autodesk Fusion"], ["Bambu Studio", "OrcaSlicer"],
  ["Todoist", "TickTick"], ["Todoist", "Microsoft To Do"], ["Raycast", "Alfred"], ["Trello", "Asana"], ["Asana", "ClickUp"],
  ["ChatGPT", "Grok"], ["ChatGPT", "DeepSeek"], ["Canva", "Adobe Express"], ["Figma", "Penpot"], ["Inkscape", "Adobe Illustrator"], ["Brave", "DuckDuckGo"], ["FL Studio", "Ableton Live"], ["Blender", "Cinema 4D"], ["Blender", "Autodesk Maya"], ["Todoist", "Things"],
  ["WhatsApp", "Telegram"], ["WhatsApp", "Signal"], ["Signal", "Telegram"], ["Discord", "Slack"], ["Zoom", "Google Meet"], ["Zoom", "Microsoft Teams"], ["Google Drive", "Dropbox"], ["Google Drive", "OneDrive"], ["Dropbox", "OneDrive"],
  ["Gmail", "Outlook"], ["Gmail", "Proton Mail"], ["Microsoft Word", "Google Docs"], ["LibreOffice", "ONLYOFFICE"], ["NordVPN", "ExpressVPN"], ["NordVPN", "Surfshark"], ["Proton VPN", "NordVPN"],
  ["Duolingo", "Babbel"], ["Duolingo", "Memrise"], ["Grammarly", "LanguageTool"], ["Grammarly", "QuillBot"], ["VLC", "IINA"], ["Plex", "Jellyfin"], ["Kodi", "Plex"],
  ["Spotify", "YouTube Music"], ["Spotify", "Apple Music"], ["Spotify", "Amazon Music"], ["TIDAL", "Qobuz"], ["Adobe Lightroom", "darktable"], ["Adobe Lightroom", "Snapseed"], ["Adobe Acrobat Reader", "Foxit PDF Reader"], ["iLovePDF", "Smallpdf"],
  ["Midjourney", "Adobe Firefly"], ["Midjourney", "Leonardo AI"], ["WordPress.com", "Wix"], ["Wix", "Squarespace"], ["Shopify", "Wix"], ["Google Maps", "Waze"], ["Google Maps", "Apple Maps"], ["Organic Maps", "OsmAnd"], ["Komoot", "AllTrails"],
  ["Kindle", "Kobo Books"], ["Audible", "Libby"], ["Strava", "Nike Run Club"], ["MyFitnessPal", "Cronometer"], ["YNAB", "Monarch"], ["AnyDesk", "TeamViewer"], ["TeamViewer", "RustDesk"],
];

const BY_SLUG = new Map(JOBS.flatMap((job) => job.tools.map((tool) => [toolSlug(tool.name), { job, tool }] as const)));
export const findTool = (slug: string) => BY_SLUG.get(slug);
export const toolPath = (name: string) => `/tool/${toolSlug(name)}`;
const pairSlug = (a: string, b: string) => `${toolSlug(a)}-vs-${toolSlug(b)}`;

function makePair(aSlug: string, bSlug: string): Pair | undefined {
  const a = BY_SLUG.get(aSlug);
  const b = BY_SLUG.get(bSlug);
  if (!a || !b || a === b || a.job !== b.job) return undefined;
  return { job: a.job, a: a.tool, b: b.tool, slug: `${aSlug}-vs-${bSlug}` };
}

export const PAIRS: Pair[] = POPULAR.map(([a, b]) => {
  const pair = makePair(toolSlug(a), toolSlug(b));
  if (!pair) throw new Error(`lib/compare.ts: ${a} and ${b} are not two tools in one job`);
  return pair;
});
const POPULAR_SLUGS = new Set(PAIRS.map((p) => p.slug));
export const isPopular = (pair: Pair) => POPULAR_SLUGS.has(pair.slug);
export const pairsFor = (job: Job) => PAIRS.filter((p) => p.job === job);

/** One address per match-up: the popular order, or else the order the tools are listed in. */
export function compareSlug(job: Job, a: string, b: string) {
  if (POPULAR_SLUGS.has(pairSlug(a, b))) return pairSlug(a, b);
  if (POPULAR_SLUGS.has(pairSlug(b, a))) return pairSlug(b, a);
  const place = (name: string) => job.tools.findIndex((t) => t.name === name);
  return place(a) < place(b) ? pairSlug(a, b) : pairSlug(b, a);
}

export type Choice = { name: string; site: string; /** Page for this tool against each other one. */ pages: Record<string, string> };
export const choices = (job: Job): Choice[] =>
  job.tools.map(({ name, site }) => ({ name, site, pages: Object.fromEntries(job.tools.filter((t) => t.name !== name).map((t) => [t.name, compareSlug(job, name, t.name)])) }));

export function findPair(slug: string): Pair | undefined {
  const parts = slug.split("-vs-");
  return parts.length === 2 ? makePair(parts[0], parts[1]) : undefined;
}

const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

/** Reasons to pick `tool` over `other`, taken only from facts we hold about both. */
export function reasons(tool: Tool, other: Tool): string[] {
  const out: string[] = [];
  const only = tool.platforms.filter((p) => !other.platforms.includes(p));
  if (tool.price === "Free" && other.price !== "Free") out.push("You want something free");
  if (tool.price === "Free plan" && other.price === "Paid") out.push(`You want a useful free plan, which ${other.name} doesn't have`);
  if (only.length) out.push(`You need it on ${list(only.map((p) => (p === "Web" ? "the web" : p === "Phone" ? "a phone" : p)))}`);
  return out;
}
