import { JOBS } from "./tools";
import { TOPICS } from "./topics";

/** How to begin with each choice. This is our own plain advice, not a ranking. */
export type Start = {
  goals: string[]; /** What you need before you begin, or how to say thank you. */ need: string; steps: [string, string, string];
  /** A category of apps that helps, and what for. */ apps?: [job: string, why: string];
};
/** A goal keeps only the choices that have it. "all" keeps everything. */
export const GOALS: Record<string, [id: string, label: string][]> = {
  skill: [["all", "Everything"], ["work", "For work"], ["make", "Make things"], ["life", "Everyday life"], ["fun", "For fun"]],
  language: [["all", "Everything"], ["latin", "Latin alphabet"], ["asia", "Asia"], ["europe", "Europe"], ["screen", "Films and music"]],
};
const LANGUAGE_APPS: Start["apps"] = ["language-learning", "Apps to learn with. Not all teach every language"];

export const STARTS: Record<string, Record<string, Start>> = {
  skill: {
    cooking: { goals: ["life", "make"], need: "A pan, a knife and one recipe", steps: ["Pick three meals you already like eating", "Cook the easiest one twice this week", "Change one thing the second time"], apps: ["note-taking", "Apps to save recipes"] },
    "public-speaking": { goals: ["work"], need: "A phone to record yourself", steps: ["Explain something you know in two minutes", "Watch it back and fix one habit", "Say it again to a friend"], apps: ["screen-recording", "Apps to record a practice talk"] },
    coding: { goals: ["work", "make"], need: "Any computer, even an old one", steps: ["Choose Python or JavaScript and stay with it", "Build a tiny thing you would use", "Show it to someone, then improve it"], apps: ["coding", "Apps to write code in"] },
    drawing: { goals: ["make", "fun"], need: "A pencil and cheap paper", steps: ["Draw one object near you every day", "Copy artists you like to learn how they do it", "Compare with your first page after a month"], apps: ["design", "Apps to draw and design in"] },
    "video-editing": { goals: ["work", "make"], need: "A phone with a few clips on it", steps: ["Cut ten clips into a one minute story", "Add sound, and remove every slow moment", "Remake a short video you admire"], apps: ["video-editing", "Apps to edit with"] },
    photography: { goals: ["make", "fun"], need: "The phone you already have", steps: ["Photograph one subject from ten angles", "Shoot early or late, when the light is soft", "Keep only your best three"], apps: ["photo-editing", "Apps to finish your photos"] },
    writing: { goals: ["work", "make"], need: "Somewhere to type", steps: ["Write 200 words a day for a week", "Cut each piece by a third", "Let one person read it"], apps: ["writing", "Apps to check your writing"] },
    investing: { goals: ["life"], need: "One month of your spending", steps: ["Write down where your money went", "Decide on an amount to save each month", "Learn how interest works on savings and debt"], apps: ["budgeting", "Apps to track your money"] },
    guitar: { goals: ["fun", "make"], need: "A borrowed or second-hand guitar", steps: ["Learn to tune it", "Practise changing between two chords", "Play one easy song to the end"], apps: ["music-audio", "Apps to record yourself"] },
    swimming: { goals: ["fun", "life"], need: "A pool with a lifeguard", steps: ["Book a lesson, at any age", "Get calm breathing out under water", "Swim one length slowly before going faster"], apps: ["fitness", "Apps to track your training"] },
    design: { goals: ["work", "make"], need: "A free design app", steps: ["Remake a poster you like", "Use one font and two colours", "Ask someone what they noticed first"], apps: ["design", "Apps to design in"] },
    "first-aid": { goals: ["life"], need: "One free day", steps: ["Save your local emergency number", "Take a certified course near you", "Put a small kit at home"], apps: ["maps", "Apps to find help nearby"] },
    chess: { goals: ["fun"], need: "A board, or a free app", steps: ["Learn how each piece moves", "Play short games and expect to lose", "Look at one mistake after each game"] },
    driving: { goals: ["life", "work"], need: "A learner's licence and a teacher", steps: ["Read your local road rules", "Practise in a quiet, empty place first", "Drive the same route until it feels easy"], apps: ["maps", "Apps to plan a route"] },
    gardening: { goals: ["life", "fun"], need: "A pot, soil and a sunny window", steps: ["Start with mint, chillies or tomatoes", "Water when the soil feels dry", "Add one new plant each month"] },
    sewing: { goals: ["life", "make"], need: "A needle, thread and scissors", steps: ["Sew a button back on", "Shorten something old", "Make a simple bag"] },
  },
  language: {
    english: { goals: ["latin", "europe", "screen"], need: "Thanks a lot", steps: ["Say it: hello, thank you, sorry", "Watch a show you know with English subtitles", "Write three sentences about your day"] },
    spanish: { goals: ["latin", "europe", "screen"], need: "Gracias", steps: ["Say it: OH-la, GRA-syas", "Learn to say what you want and where you are", "Follow one song with its words"] },
    mandarin: { goals: ["asia", "screen"], need: "谢谢", steps: ["Say it: nee how, shyeh-shyeh", "Learn the four tones before long words", "Type with pinyin, and learn characters slowly"] },
    hindi: { goals: ["asia", "screen"], need: "धन्यवाद", steps: ["Say it: nuh-muh-stay, dhun-yuh-vaad", "Learn the Devanagari letters first", "Watch a film you know with subtitles"] },
    french: { goals: ["latin", "europe", "screen"], need: "Merci", steps: ["Say it: bon-zhoor, mehr-see", "Listen a lot, because many letters are silent", "Order a meal in French, even at home"] },
    arabic: { goals: ["asia"], need: "شكرا", steps: ["Say it: mar-ha-ba, shook-ran", "Learn the letters, read from right to left", "Choose one spoken dialect as well"] },
    japanese: { goals: ["asia", "screen"], need: "ありがとう", steps: ["Say it: kon-nee-chee-wa, a-ree-ga-toh", "Learn hiragana, then katakana", "Pick a show and note one phrase each time"] },
    korean: { goals: ["asia", "screen"], need: "고마워", steps: ["Say it: an-nyeong, go-ma-wo, both casual", "Learn Hangul, an alphabet of 24 basic letters", "Read along with the words of a song"] },
    german: { goals: ["latin", "europe"], need: "Danke", steps: ["Say it: ha-lo, dan-kuh", "Learn each noun together with der, die or das", "Break long words into the short ones inside"] },
    portuguese: { goals: ["latin", "europe", "screen"], need: "Obrigado", steps: ["Say it: oh-LA, oh-bree-GAH-doo. Women say obrigada", "Choose Brazil or Portugal for the accent", "Follow one song with its words"] },
    italian: { goals: ["latin", "europe", "screen"], need: "Grazie", steps: ["Say it: chow, GRAHT-syeh", "Read aloud, because it sounds as it is spelt", "Cook from a recipe in Italian"] },
    russian: { goals: ["europe", "asia"], need: "Спасибо", steps: ["Say it: pree-VYET, spa-SEE-ba", "Learn the 33 letters first", "Read shop signs and menus for practice"] },
    turkish: { goals: ["latin", "europe", "asia", "screen"], need: "Teşekkürler", steps: ["Say it: mehr-ha-ba, teh-shek-kyur-lehr", "Learn how endings add meaning to a word", "Follow a Turkish series with subtitles"] },
    tamil: { goals: ["asia", "screen"], need: "நன்றி", steps: ["Say it: va-nak-kam, nan-dri", "Learn the letters a few at a time", "Listen to everyday speech, which differs from writing"] },
    bengali: { goals: ["asia"], need: "ধন্যবাদ", steps: ["Say it: no-mosh-kar, dhon-no-bad", "Learn the letters a few at a time", "Practise with short songs and poems"] },
    indonesian: { goals: ["latin", "asia"], need: "Terima kasih", steps: ["Say it: ha-lo, tuh-ree-ma ka-see", "Learn 50 everyday words first", "Enjoy that verbs don't change with time"] },
  },
};
for (const t of TOPICS) for (const c of t.choices) {
  const start = STARTS[t.slug]?.[c.id];
  if (!start) throw new Error(`lib/starts.ts: nothing for ${c.id}`);
  if (start.apps && !JOBS.some((j) => j.slug === start.apps![0])) throw new Error(`lib/starts.ts: no category called ${start.apps[0]}`);
  if (start.goals.some((g) => !GOALS[t.slug].some(([id]) => id === g))) throw new Error(`lib/starts.ts: unknown goal for ${c.id}`);
}
export const appsFor = (topic: string, id: string) => STARTS[topic][id].apps ?? (topic === "language" ? LANGUAGE_APPS : undefined);
