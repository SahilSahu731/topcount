# TopCount

Live "top N" rankings: pick a list, pick how many (2 to 500), see who leads.

    npm install
    npm run dev

The marketing plan and its tracker are in `MARKETING.md`.

## Where the data comes from

| Source | Lists | Refreshed |
| --- | --- | --- |
| CoinGecko | Cryptocurrencies | 2 minutes |
| Steam | Games being played now | 5 minutes |
| ESPN | Premier League table and scorers, Indian Super League table | 10 minutes |
| US Geological Survey | Earthquakes | 10 minutes |
| Forbes | Richest people, world and India | 15 minutes |
| Hugging Face, Wikimedia | AI models, most read articles | 1 hour |
| Netflix | Weekly Top 10 movies and shows | 6 hours |
| FIFA, World Bank | National teams, population, economies | 24 hours |
| Wikipedia tables | Movies, records, cities, states, buildings, social media | 6 to 24 hours |
| YouTube Data API (optional key) | Exact YouTube counts | 1 hour |

The Forbes, ESPN and FIFA addresses are the ones behind their own websites. They are
undocumented and can change without notice. Wikipedia figures are only as new as the
last edit, so those pages show their date when given.

Photos of people and places are freely licensed ones from Wikimedia Commons, each linked to its credit page. Film posters come from Wikipedia, show and film art from Netflix's chart pages, game art from Steam, channel pictures from YouTube and maker pictures from Hugging Face. Those, like app icons and company logos, belong to their owners. Before earning money from the site, move posters to a licensed source such as TMDB.

Adding a category of tools means adding it to `lib/tools.ts`, `lib/groups.ts` (its area on the home page and in the menu) and `lib/headings.ts`.

If a source fails, the site keeps showing the last good data.

## YouTube key

Copy `.env.example` to `.env.local` and fill in `YOUTUBE_API_KEY`.

## Switched-off lists

Lists marked `hidden: true` in `lib/lists.ts` are ready to use. Remove the mark to show one.

## Add a list

Add one entry to `lib/lists.ts`. Its page, search result and API route
(`/api/lists/<slug>`) are created from it.


## Best tools

Tools, prices and platforms are written by hand in `lib/tools.ts`; update `CHECKED` when you compare them with the official pages again.
`lib/score.ts` holds the score out of 100: store ratings 40, use 35, price 15, devices 10. Ratings come from Google Play and the App Store,
use from Google Play, Tranco and Homebrew. `/how-we-rank` explains it to visitors and reads the weights from the same file.

## Speed and search

Pages are built once, served from the cache and refreshed in the background (`revalidate` in each page), so set `SITE_URL` before `npm run build`: the canonical addresses are written into the built pages.
`lib/search.ts` finds what visitors type, including wrong spellings. Short forms and other names ("ps", "vs code") go in its `SAME` list. `lib/entries.ts` lists what can be found, and `/search-index` serves it when someone first opens the search.
The early design prototypes are in `prototypes/`, outside the website.

## Choosing: helper, kits and votes

- `/find`: three questions, one answer. `lib/choose.ts` picks the highest score that fits. `lib/verbs.ts` holds the words for each category.
- `/kits`: `lib/kits.ts` lists which categories belong in each kit. The score chooses the apps.
- `/next`: skills and languages to learn, with how to start (our own advice, in `lib/starts.ts`), apps that help, and upvotes. The choices are in `lib/topics.ts`. Votes never touch app scores or world rankings, and no order is shown before a topic has 50 votes.

Votes are kept by `lib/votes.ts` in `data/votes.db` while testing. For the real site, set `VOTES_DATABASE_URL` and `VOTES_DATABASE_TOKEN` to a hosted libSQL database such as Turso, because most web hosts wipe files on every update.
One vote per visitor (a cookie) for each choice, with a limit per network. This slows cheating down but cannot stop it.
