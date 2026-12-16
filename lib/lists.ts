import type { SourceResult } from "./types";
import { billionaires } from "./sources/forbes";
import { cryptocurrencies } from "./sources/coingecko";
import { starredRepos } from "./sources/github";
import { countries } from "./sources/worldbank";
import { netflix } from "./sources/netflix";
import { withChannelPictures, withLogos } from "./sources/logos";
import { withPhotos } from "./sources/photos";
import { fifaRanking, leagueScorers, leagueTable } from "./sources/sport";
import { wikiTable, type WikiTable } from "./sources/wikipedia";
import { aiModels, anime, cryptoGainers, earthquakes, hackerNews, steamPlayers, wikipediaReads } from "./sources/live";
import { youtube } from "./sources/youtube";

export const CATEGORIES = [
  { id: "live", name: "Live now" },
  { id: "cinema", name: "Cinema" },
  { id: "sport", name: "Sport" },
  { id: "tech", name: "Tech" },
  { id: "places", name: "Places" },
  { id: "records", name: "Richest and tallest" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type ListDef = {
  slug: string;
  /** Completes the sentence "Top 10 ..." */
  title: string;
  category: CategoryId;
  /** Switched off: no page, card or search result. Remove to bring it back. */
  hidden?: true;
  measure: string;
  /** Seconds before the source is asked again */
  refresh: number;
  load: () => Promise<SourceResult>;
};

const photos = async (table: WikiTable) => withPhotos(await wikiTable(table));
const posters = async (table: WikiTable) => withPhotos(await wikiTable(table), undefined, true);

// Used to tell a billionaire's article from a namesake's.
const BUSINESS = /business|entrepreneur|billionaire|investor|executive|industrialist|founder|magnate|heir|philanthrop|engineer|programmer|chair|financier|retail/i;

/** "This year" pages start out empty each January, so fall back to last year's. */
async function thisYear(table: (year: number) => WikiTable): Promise<SourceResult> {
  const year = new Date().getFullYear();
  const load = async (y: number) => {
    const result = await posters(table(y));
    return { ...result, note: [`Movies released in ${y}.`, result.note].filter(Boolean).join(" ") };
  };
  return load(year).catch(() => load(year - 1));
}

const MIN = 60, HOUR = 3600, DAY = 86400;
const youtubeRefresh = process.env.YOUTUBE_API_KEY ? HOUR : 6 * HOUR;

// To add a list, add an entry here. The page, search and API route come for free.
const ALL: ListDef[] = [
  { slug: "biggest-movies-this-year", title: "biggest movies of the year", category: "cinema", measure: "Worldwide gross", refresh: 6 * HOUR,
    load: () => thisYear((year) => ({ page: `${year} in film`, name: /^Title/, value: /^Worldwide gross/, detail: [/^Distributor/], unit: "usd" })) },
  { slug: "biggest-hindi-movies-this-year", title: "biggest Hindi movies of the year", category: "cinema", measure: "Worldwide gross", refresh: 6 * HOUR,
    load: () => thisYear((year) => ({ page: `List of Hindi films of ${year}`, name: /^Title/, value: /^Worldwide gross/, unit: "count", verbatim: true })) },
  { slug: "netflix-movies", title: "most watched Netflix movies this week", category: "cinema", measure: "Views", refresh: 6 * HOUR, load: () => netflix("Films") },
  { slug: "netflix-shows", title: "most watched Netflix shows this week", category: "cinema", measure: "Views", refresh: 6 * HOUR, load: () => netflix("TV") },

  { slug: "premier-league-table", title: "teams in the Premier League", category: "sport", measure: "Points", refresh: 10 * MIN, load: () => leagueTable("eng.1") },
  { slug: "premier-league-scorers", title: "Premier League scorers this season", category: "sport", measure: "Goals", refresh: 10 * MIN, load: async () => withPhotos(await leagueScorers("eng.1"), /footballer|soccer/i) },
  { slug: "indian-super-league-table", title: "teams in the Indian Super League", category: "sport", measure: "Points", refresh: 10 * MIN, load: () => leagueTable("ind.1") },
  { slug: "fifa-ranking", title: "national football teams", category: "sport", measure: "FIFA points", refresh: DAY, load: fifaRanking },
  { slug: "most-international-goals", title: "international goalscorers of all time", category: "sport", measure: "Goals", refresh: 6 * HOUR,
    load: () => photos({ page: "List of men's footballers with 50 or more international goals", name: /^Player/, value: /^Goals$/, detail: [/^Career span/], country: /^Nation/, unit: "count", note: "Goals for men's national teams, 50 or more." }) },
  { slug: "most-world-cup-goals", title: "World Cup goalscorers of all time", category: "sport", measure: "Goals", refresh: DAY,
    load: () => photos({ page: "List of FIFA World Cup top goalscorers", name: /^Player/, value: /^Goals\s*scored/, detail: [/^Tournaments/], country: /^Team/, unit: "count", note: "Men's World Cup." }) },

  { slug: "biggest-tech-companies", title: "biggest tech companies", category: "tech", measure: "Yearly revenue", refresh: DAY,
    load: async () => withLogos(await wikiTable({ page: "List of largest technology companies by revenue", name: /^Company/, value: /^Revenue/, detail: [/^Headquarters/], country: /^Country/, unit: "usd", scale: 1e9 })) },

  { slug: "most-played-steam-games", title: "most played Steam games right now", category: "live", measure: "Playing now", refresh: 5 * MIN, load: steamPlayers },
  { slug: "crypto-gainers", title: "crypto coins rising fastest today", category: "live", hidden: true, measure: "24-hour change", refresh: 5 * MIN, load: cryptoGainers },
  { slug: "strongest-earthquakes", title: "strongest earthquakes of the last 30 days", category: "live", measure: "Magnitude", refresh: 10 * MIN, load: earthquakes },
  { slug: "most-read-wikipedia", title: "most read Wikipedia articles yesterday", category: "live", measure: "Views", refresh: HOUR, load: async () => withPhotos(await wikipediaReads(), undefined, true) },

  { slug: "richest-people", title: "richest people in the world", category: "records", measure: "Net worth", refresh: 15 * MIN, load: async () => withPhotos(await billionaires(), BUSINESS) },
  { slug: "richest-people-india", title: "richest people in India", category: "records", measure: "Net worth", refresh: 15 * MIN, load: async () => withPhotos(await billionaires({ country: "India" }), BUSINESS) },
  { slug: "richest-women", title: "richest women in the world", category: "records", measure: "Net worth", refresh: 15 * MIN, load: async () => withPhotos(await billionaires({ gender: "F" }), BUSINESS) },
  { slug: "cryptocurrencies", title: "biggest cryptocurrencies", category: "live", measure: "Market value", refresh: 2 * MIN, load: cryptocurrencies },
  { slug: "biggest-companies", title: "biggest companies by revenue", category: "records", hidden: true, measure: "Yearly revenue", refresh: DAY,
    load: () => wikiTable({ page: "List of largest companies by revenue", name: /^Name/, value: /^Revenue/, detail: [/^Industry/], country: /^Headquarters/, unit: "usd", scale: 1e9 }) },
  { slug: "most-valuable-startups", title: "most valuable startups", category: "records", hidden: true, measure: "Valuation", refresh: DAY,
    load: () => wikiTable({ page: "List of unicorn startup companies", name: /^Company/, value: /^Valuation\s*\(/, detail: [/^Industry/, /^Valuation date/], country: /^Country/, unit: "usd", scale: 1e9, note: "Private companies only, at their last reported valuation." }) },
  { slug: "most-expensive-paintings", title: "most expensive paintings ever sold", category: "records", hidden: true, measure: "Price in today's money", refresh: DAY,
    load: () => wikiTable({ page: "List of most expensive paintings", name: /^Name/, value: /^Adjusted/, detail: [/^Artist/, /^Date of sale/], unit: "usd", scale: 1e6, note: "Adjusted for inflation." }) },

  { slug: "most-liked-youtube-videos", title: "most liked YouTube videos", category: "tech", measure: "Likes", refresh: youtubeRefresh,
    load: () => youtube("videos", "likeCount", { page: "List of most-liked YouTube videos", name: /^Video name/, value: /^Likes/, detail: [/^Uploader/, /^Upload date/], unit: "count", scale: 1e6 }) },
  { slug: "most-viewed-youtube-videos", title: "most viewed YouTube videos", category: "tech", hidden: true, measure: "Views", refresh: youtubeRefresh,
    load: () => youtube("videos", "viewCount", { page: "List of most-viewed YouTube videos", name: /^Video name/, value: /^Views/, detail: [/^Uploader/, /^Date/], unit: "count", scale: 1e9 }) },
  { slug: "most-subscribed-youtube-channels", title: "most subscribed YouTube channels", category: "tech", measure: "Subscribers", refresh: youtubeRefresh,
    load: async () => withChannelPictures(await youtube("channels", "subscriberCount", { page: "List of most-subscribed YouTube channels", name: /^Name/, value: /^Subscribers/, detail: [/^Category/, /language/i], country: /^Country/, unit: "count", scale: 1e6 })) },
  { slug: "most-followed-instagram-accounts", title: "most followed Instagram accounts", category: "tech", measure: "Followers", refresh: 6 * HOUR,
    load: () => photos({ page: "List of most-followed Instagram accounts", name: /^Owner/, value: /^Followers/, detail: [/^Username/, /^Description/], country: /^Country/, unit: "count", scale: 1e6 }) },
  { slug: "most-starred-github-repos", title: "most starred GitHub projects", category: "tech", hidden: true, measure: "Stars", refresh: HOUR, load: starredRepos },
  { slug: "most-followed-tiktok-accounts", title: "most followed TikTok accounts", category: "tech", measure: "Followers", refresh: 6 * HOUR,
    load: () => photos({ page: "List of most-followed TikTok accounts", name: /^Owner/, value: /^Followers/, detail: [/^Username/, /^Description/], country: /^Country/, unit: "count", scale: 1e6 }) },
  { slug: "most-followed-x-accounts", title: "most followed X (Twitter) accounts", category: "tech", hidden: true, measure: "Followers", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of most-followed Twitter accounts", name: /^Owner/, value: /^Followers/, detail: [/^Username/, /^Description/], unit: "count", scale: 1e6 }) },
  { slug: "most-followed-facebook-pages", title: "most followed Facebook pages", category: "tech", hidden: true, measure: "Followers", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of most-followed Facebook pages", name: /^Page name/, value: /^Followers/, detail: [/^Description/], country: /^Country/, unit: "count", scale: 1e6 }) },
  { slug: "most-downloaded-ai-models", title: "most downloaded open AI models", category: "tech", measure: "Downloads", refresh: HOUR, load: aiModels },
  { slug: "top-hacker-news-stories", title: "most upvoted Hacker News stories ever", category: "tech", hidden: true, measure: "Points", refresh: 6 * HOUR, load: hackerNews },

  { slug: "highest-grossing-movies", title: "highest grossing movies in the world", category: "cinema", measure: "Worldwide gross", refresh: 6 * HOUR,
    load: () => posters({ page: "List of highest-grossing films", name: /^Title/, value: /^Worldwide gross/, detail: [/^Year/], unit: "usd", note: "Not adjusted for inflation." }) },
  { slug: "highest-grossing-indian-movies", title: "highest grossing Indian movies", category: "cinema", measure: "Worldwide gross", refresh: 6 * HOUR,
    load: () => posters({ page: "List of highest-grossing Indian films", name: /^Title/, value: /^Worldwide gross/, detail: [/^Language/, /^Year/], unit: "count", verbatim: true, note: "Where sources disagree, the range is shown and the lower figure decides the rank." }) },
  { slug: "most-streamed-songs", title: "most streamed songs on Spotify", category: "cinema", measure: "Streams", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of most-streamed songs on Spotify", name: /^Song/, value: /^Streams/, detail: [/^Artist/, /^Release date/], unit: "count", scale: 1e9 }) },
  { slug: "best-selling-video-games", title: "best selling video games", category: "cinema", measure: "Copies sold", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of best-selling video games", name: /^Title/, value: /^Sales/, detail: [/^Developer/, /year/i], unit: "count", scale: 1e6 }) },
  { slug: "highest-grossing-animated-movies", title: "highest grossing animated movies", category: "cinema", hidden: true, measure: "Worldwide gross", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of highest-grossing animated films", name: /^Title/, value: /^Worldwide gross/, detail: [/^Year/], unit: "usd", note: "Not adjusted for inflation." }) },
  { slug: "most-expensive-movies", title: "most expensive movies ever made", category: "cinema", hidden: true, measure: "Cost", refresh: DAY,
    load: () => wikiTable({ page: "List of most expensive films", name: /^Title/, value: /^Cost/, detail: [/^Year/], unit: "usd", scale: 1e6, note: "Estimates, not adjusted for inflation." }) },
  { slug: "most-popular-spotify-artists", title: "most popular artists on Spotify", category: "cinema", measure: "Monthly listeners", refresh: 6 * HOUR,
    load: () => photos({ page: "List of most-streamed artists on Spotify", name: /^Artist/, value: /^Monthly listeners/, unit: "count", scale: 1e6 }) },
  { slug: "most-popular-anime", title: "most popular anime", category: "cinema", hidden: true, measure: "Fans", refresh: 6 * HOUR, load: () => anime("POPULARITY_DESC") },
  { slug: "top-rated-anime", title: "top rated anime", category: "cinema", hidden: true, measure: "Score", refresh: 6 * HOUR, load: () => anime("SCORE_DESC") },
  { slug: "best-selling-manga", title: "best selling manga", category: "cinema", hidden: true, measure: "Copies sold", refresh: DAY,
    load: () => wikiTable({ page: "List of best-selling manga", name: /^Manga series/, value: /^Approximate\s*sales/, detail: [/^Author/, /^Serialized/], unit: "count", merge: true }) },
  { slug: "best-selling-books", title: "best selling books", category: "cinema", hidden: true, measure: "Copies sold", refresh: DAY,
    load: () => wikiTable({ page: "List of best-selling books", name: /^Book$/, value: /^Approx.*sales/, detail: [/^Author/, /^First\s*published/], unit: "count", merge: true, note: "Single books with documented sales. Religious and political texts such as the Bible are left out because sales are unknown." }) },
  { slug: "best-selling-albums", title: "best selling albums", category: "cinema", hidden: true, measure: "Claimed sales", refresh: DAY,
    load: () => wikiTable({ page: "List of best-selling albums", name: /^Album/, value: /^(Reported|Claimed) sales/, detail: [/^Artist/, /^Released/], unit: "count", scale: 1e6, merge: true }) },

  { slug: "top-football-goalscorers", title: "football goalscorers of all time", category: "sport", hidden: true, measure: "Goals", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of men's footballers with 500 or more goals", name: /^Player/, value: /^Goals/, detail: [/^Career span/], unit: "count", note: "Official matches for club and country. Older records are disputed." }) },
  { slug: "most-expensive-football-transfers", title: "most expensive football transfers", category: "sport", hidden: true, measure: "Fee", refresh: DAY,
    load: () => wikiTable({ page: "List of most expensive association football transfers", name: /^Player/, value: /^Fee\s*\(€/, detail: [/^To/, /^Year/], unit: "eur", scale: 1e6 }) },
  { slug: "most-cricket-centuries", title: "century scorers in international cricket", category: "sport", measure: "Centuries", refresh: 6 * HOUR,
    load: () => photos({ page: "List of cricketers by number of international centuries scored", name: /^Player/, value: /^Total/, detail: [/^Period/], country: /^Team/, unit: "count", note: "Men's Test, ODI and T20I matches." }) },
  { slug: "most-odi-runs", title: "run scorers in one-day cricket", category: "sport", hidden: true, measure: "Runs", refresh: 6 * HOUR,
    load: () => wikiTable({ page: "List of players who have scored 10,000 or more runs in One Day International cricket", name: /^Player/, value: /^Runs/, detail: [/^Career/], country: /^Team/, unit: "count", note: "Only players with 10,000 or more ODI runs." }) },
  { slug: "most-olympic-medals", title: "countries with the most Olympic medals", category: "sport", hidden: true, measure: "Medals", refresh: DAY,
    load: () => wikiTable({ page: "All-time Olympic Games medal table", name: /^Team/, value: /^Combined total/, skip: /^Totals?$/, lastValue: true, nameIsCountry: true, unit: "count", note: "Summer and Winter Games together. Former states such as the Soviet Union are counted separately." }) },
  { slug: "biggest-stadiums", title: "biggest stadiums in the world", category: "sport", hidden: true, measure: "Capacity", refresh: DAY,
    load: () => wikiTable({ page: "List of stadiums by capacity", name: /^Stadium/, value: /^Capacity/, detail: [/^City/, /^Sport/], country: /^Country/, unit: "count", merge: true }) },

  { slug: "most-populated-countries", title: "most populated countries", category: "places", measure: "Population", refresh: DAY, load: () => countries("SP.POP.TOTL", "count") },
  { slug: "biggest-economies", title: "biggest economies", category: "places", measure: "GDP", refresh: DAY, load: () => countries("NY.GDP.MKTP.CD", "usd") },
  { slug: "largest-countries", title: "largest countries by land", category: "places", measure: "Land area", refresh: DAY, load: () => countries("AG.LND.TOTL.K2", "km2") },
  { slug: "longest-living-countries", title: "countries where people live longest", category: "places", measure: "Life expectancy", refresh: DAY, load: () => countries("SP.DYN.LE00.IN", "years") },
  { slug: "richest-countries", title: "richest countries per person", category: "places", measure: "GDP per person", refresh: DAY, load: () => countries("NY.GDP.PCAP.CD", "usd") },
  { slug: "biggest-military-budgets", title: "biggest military budgets", category: "places", hidden: true, measure: "Yearly spending", refresh: DAY, load: () => countries("MS.MIL.XPND.CD", "usd") },
  { slug: "highest-inflation", title: "countries with the highest inflation", category: "places", hidden: true, measure: "Yearly price rise", refresh: DAY, load: () => countries("FP.CPI.TOTL.ZG", "percent", { maxAge: 1 }) },
  { slug: "biggest-co2-emitters", title: "biggest CO2 emitters", category: "places", hidden: true, measure: "Yearly CO2", refresh: DAY, load: () => countries("EN.GHG.CO2.MT.CE.AR5", "tonnes", { scale: 1e6 }) },
  { slug: "most-forest", title: "countries with the most forest", category: "places", hidden: true, measure: "Forest area", refresh: DAY, load: () => countries("AG.LND.FRST.K2", "km2") },
  { slug: "biggest-cities", title: "biggest cities in the world", category: "places", measure: "Population", refresh: DAY,
    load: () => photos({ page: "List of largest cities", name: /^City/, value: /^UN 2025/, country: /^Country/, unit: "count", note: "UN 2025 estimates, counting the whole built-up area." }) },
  { slug: "biggest-cities-india", title: "biggest cities in India", category: "places", measure: "Population", refresh: DAY,
    load: () => photos({ page: "List of cities in India by population", name: /^Name/, value: /2011 Census/, detail: [/^State/], skip: /^India$/, unit: "count", note: "From the 2011 census, the latest figures in this table." }) },
  { slug: "most-populated-indian-states", title: "most populated states in India", category: "places", hidden: true, measure: "Population", refresh: DAY,
    load: () => wikiTable({ page: "List of states and union territories of India by population", name: /^State or Union/, value: /^Population/, skip: /^India$/, unit: "count", note: "2024 estimates, including union territories." }) },
  { slug: "most-spoken-languages", title: "most spoken languages", category: "places", measure: "Speakers", refresh: DAY,
    load: () => wikiTable({ page: "List of languages by total number of speakers", name: /^Language/, value: /Total/, detail: [/^Family/], unit: "count", scale: 1e6, note: "Native and second-language speakers together." }) },
  { slug: "busiest-airports", title: "busiest airports in the world", category: "places", hidden: true, measure: "Passengers", refresh: DAY,
    load: () => wikiTable({ page: "List of busiest airports by passenger traffic", name: /^Airport/, value: /^Total\s*passengers/, detail: [/^Location/], country: /^Country/, unit: "count" }) },
  { slug: "most-visited-museums", title: "most visited museums", category: "places", hidden: true, measure: "Visitors", refresh: DAY,
    load: () => wikiTable({ page: "List of most visited museums", name: /^Name/, value: /^Visitors/, detail: [/^City/], country: /^Country/, unit: "count" }) },
  { slug: "tallest-buildings", title: "tallest buildings in the world", category: "records", measure: "Height", refresh: DAY,
    load: () => photos({ page: "List of tallest buildings", name: /^Name/, value: /^Height/, detail: [/^City/, /^Year/], country: /^Country/, unit: "metres" }) },
  { slug: "tallest-statues", title: "tallest statues in the world", category: "records", measure: "Height", refresh: DAY,
    load: () => photos({ page: "List of tallest statues", name: /^Statue/, value: /^Height of statue$/, detail: [/^Location/, /^Completed/], country: /^Country/, unit: "metres", note: "Statue only, without the base." }) },
  { slug: "longest-bridges", title: "longest bridges in the world", category: "places", hidden: true, measure: "Length", refresh: DAY,
    load: () => wikiTable({ page: "List of longest bridges", name: /^Name/, value: /^Length/, detail: [/^Traffic/], country: /^Country/, unit: "metres" }) },
  { slug: "highest-mountains", title: "highest mountains on Earth", category: "places", measure: "Height", refresh: DAY,
    load: () => photos({ page: "List of highest mountains on Earth", name: /^Mountain name/, value: /^Height/, detail: [/^Range/, /^Country/], unit: "metres" }) },

  { slug: "longest-rivers", title: "longest rivers in the world", category: "places", measure: "Length", refresh: DAY,
    load: () => wikiTable({ page: "List of river systems by length", name: /^River/, value: /^Length \(km/, detail: [/^Outflow/], unit: "km", note: "River lengths are disputed, and the Nile and Amazon are close." }) },
  { slug: "largest-lakes", title: "largest lakes in the world", category: "places", hidden: true, measure: "Area", refresh: DAY,
    load: () => wikiTable({ page: "List of lakes by area", name: /^Name/, value: /^Area/, detail: [/^Countries/, /^Type/], unit: "km2" }) },
  { slug: "largest-islands", title: "largest islands in the world", category: "places", hidden: true, measure: "Area", refresh: DAY,
    load: () => wikiTable({ page: "List of islands by area", name: /^Island/, value: /^Area/, detail: [/^Nation/], unit: "km2" }) },

  { slug: "richest-indian-states", title: "Indian states by economy", category: "places", measure: "GDP", refresh: DAY,
    load: () => photos({ page: "List of Indian states and union territories by GDP", name: /^State\/Union Territor/i, value: /^GDP.*billions/, unit: "usd", scale: 1e9 }) },
];

export const LISTS = ALL.filter((l) => !l.hidden);

export const findList = (slug: string) => LISTS.find((l) => l.slug === slug);

/** Refreshed often enough to watch it change */
export const isLive = (list: ListDef) => list.refresh <= 15 * MIN;
