import { ALTERNATIVES, type Swap } from "./alternatives";
import { PAIRS, type Pair } from "./compare";

const need = <T,>(x: T | undefined, what: string): T => {
  if (x === undefined) throw new Error(`lib/famous.ts: nothing called ${what}`);
  return x;
};

/** Tools people most often want to replace. The home page shows the first nine, the menu all of them. */
export const FAMOUS: Swap[] = ["ChatGPT", "Canva", "Adobe Photoshop", "Notion", "CapCut", "Adobe Premiere", "LastPass", "Google Chrome", "Visual Studio Code", "Spotify", "Adobe Acrobat Reader", "TeamViewer"]
  .map((name) => need(ALTERNATIVES.find((s) => s.tool.name === name), name));

export const FAMOUS_PAIRS: Pair[] = ["chatgpt-vs-claude", "chatgpt-vs-gemini", "canva-vs-figma", "notion-vs-obsidian", "capcut-vs-davinci-resolve", "whatsapp-vs-telegram", "spotify-vs-apple-music", "google-chrome-vs-brave", "bitwarden-vs-1password", "nordvpn-vs-expressvpn", "google-drive-vs-dropbox", "wix-vs-squarespace"]
  .map((slug) => need(PAIRS.find((p) => p.slug === slug), slug));
