import { toolSlug } from "./compare";
import type { View } from "./tool-stats";
import { JOBS, type Job, type Tool } from "./tools";

const LOCAL_AI = ["Ollama", "LM Studio", "Jan", "AnythingLLM", "Cherry Studio"];
const ONLINE_AI = ["ChatGPT", "Claude", "Gemini", "Perplexity", "Microsoft Copilot", "DeepSeek", "Grok", "Mistral Vibe"];
const EDITORS = ["Visual Studio Code", "Zed", "Antigravity", "Kiro", "Sublime Text", "Grok Build (Cursor)", "Replit", "Neovim", "Notepad++"];
const PHOTO = ["GIMP", "Adobe Photoshop", "Photopea", "Affinity", "Krita"];
const same = (names: string[]): [string[], string[]] => [names, names];
const whole = (slug: string) => same(JOBS.find((j) => j.slug === slug)!.tools.map((t) => t.name));

/**
 * Which tools can really stand in for which: the tools on the left can be replaced by any on the
 * right. Picked by hand, because one job can hold tools that do different things. A tool with
 * fewer than two real alternatives here gets no page.
 */
const SWAPS: [string[], string[]][] = [
  [ONLINE_AI, [...ONLINE_AI, ...LOCAL_AI]], same(LOCAL_AI),
  same(["CapCut", "Shotcut", "Kdenlive", "OpenShot", "Descript", "DaVinci Resolve", "Adobe Premiere", "Filmora", "iMovie", "Clipchamp", "InShot"]),
  same(PHOTO), same(["Figma", "Sketch", "Framer", "Penpot"]), same(["Canva", "Adobe Express", "Picsart"]), [["Canva"], ["Affinity", "Photopea", "Figma"]], same(["Adobe Illustrator", "Inkscape", "Affinity"]),
  whole("note-taking"), whole("ai-coding"), whole("password-managers"), whole("web-browsers"),
  [EDITORS, [...EDITORS, "IntelliJ IDEA", "PyCharm"]], [["IntelliJ IDEA"], EDITORS], [["PyCharm"], [...EDITORS, "IntelliJ IDEA"]],
  same(["Shottr", "CleanShot X", "Snagit", "ShareX", "Flameshot", "Greenshot"]), same(["OBS Studio", "Loom", "Cap", "Screen Studio", "Camtasia"]),
  same(["Audacity", "ocenaudio", "REAPER", "GarageBand"]), same(["REAPER", "Ableton Live", "GarageBand", "BandLab", "FL Studio", "Logic Pro", "LMMS"]),
  same(["Godot", "Unity", "Unreal Engine", "GameMaker"]), same(["Blender", "Autodesk Maya", "Cinema 4D"]), same(["Bambu Studio", "OrcaSlicer", "UltiMaker Cura"]), [["SketchUp"], ["Blender", "FreeCAD", "Tinkercad", "Sweet Home 3D"]],
  same(["Todoist", "TickTick", "Microsoft To Do", "Any.do", "Google Tasks", "Things"]), same(["Linear", "Asana", "ClickUp", "Trello", "monday.com", "Jira"]),
  same(["WhatsApp", "Messenger", "Telegram", "Signal", "Viber", "WeChat"]), whole("video-calls"), whole("cloud-storage"), whole("email"), whole("office"), whole("vpn"),
  same(["Duolingo", "Babbel", "Memrise", "LingoDeer", "Rosetta Stone"]), same(["Grammarly", "LanguageTool", "QuillBot", "ProWritingAid"]), same(["VLC", "IINA", "mpv", "MX Player"]), same(["Kodi", "Plex", "Jellyfin"]),
  whole("music-streaming"), same(["Adobe Lightroom", "darktable", "RawTherapee", "Pixelmator Pro"]), same(["Snapseed", "VSCO", "Pixlr", "Adobe Lightroom"]),
  same(["Adobe Acrobat Reader", "iLovePDF", "Smallpdf", "PDFgear", "PDF24", "Sejda", "Stirling PDF"]), [["Adobe Acrobat Reader", "Foxit PDF Reader", "Sumatra PDF", "Okular"], ["Adobe Acrobat Reader", "Foxit PDF Reader", "Sumatra PDF", "Okular"]],
  whole("ai-images"), whole("website-builders"), same(["Google Maps", "Apple Maps", "Waze", "Organic Maps", "OsmAnd", "HERE WeGo", "Citymapper"]), same(["Komoot", "AllTrails", "OsmAnd", "Organic Maps"]),
  same(["Kindle", "Apple Books", "Google Play Books", "Kobo Books", "Libby", "Everand"]), same(["Audible", "Libby", "Everand", "Apple Books"]),
  same(["Strava", "Nike Run Club", "adidas Running"]), same(["MyFitnessPal", "Cronometer"]), same(["Nike Training Club", "Hevy", "Peloton"]), same(["YNAB", "Monarch", "Goodbudget", "Spendee", "Actual Budget", "GnuCash"]), whole("remote-desktop"),
];

export type Swap = { slug: string; job: Job; tool: Tool; others: Tool[]; /** How many are free to use. */ free: number };

export const ALTERNATIVES: Swap[] = JOBS.flatMap((job) => job.tools.flatMap((tool) => {
  const names = new Set(SWAPS.filter(([from]) => from.includes(tool.name)).flatMap(([, to]) => to));
  const others = job.tools.filter((t) => t !== tool && names.has(t.name));
  return others.length > 1 ? [{ slug: toolSlug(tool.name), job, tool, others, free: others.filter((t) => t.price === "Free").length }] : [];
}));
const KNOWN = new Set(JOBS.flatMap((j) => j.tools.map((t) => t.name)));
for (const name of SWAPS.flat(2)) if (!KNOWN.has(name)) throw new Error(`lib/alternatives.ts: no tool called ${name}`);

export const findSwap = (slug: string) => ALTERNATIVES.find((s) => s.slug === slug);

/** "5 free", or how many have a free plan when none is free outright. */
export const freeText = ({ others, free }: Swap) => (free ? `${free} free` : `${others.filter((t) => t.price === "Free plan").length || "none"} with a free plan`);

/** "9 ChatGPT alternatives (5 free)" */
export const swapTitle = ({ tool, others, free }: Swap) => `${others.length} ${tool.name} alternatives${free ? ` (${free} free)` : ""}`;

/** The job's rankings with only these tools left in, our overall one first. */
export const swapViews = ({ others }: Swap, views: View[]): View[] => {
  const keep = new Set(others.map((t) => t.name));
  return views.map((v) => ({ ...v, tools: v.tools.filter((t) => keep.has(t.name)), missing: v.missing.filter((n) => keep.has(n)) }))
    .filter((v) => v.tools.length > 1);
};
