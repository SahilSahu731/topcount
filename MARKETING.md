# Marketing TopCount

The plan, in order, and a place to track it. Tick things off and fill in the weekly table. All three
tables start empty: the site isn't published yet, so there are no results to report.

## Who it's for, and what to say

People about to pick or replace an app, usually typing something like "ChatGPT alternatives",
"best free PDF editor" or "Canva vs Figma".

- **One line:** Find the best tool for the job, scored on real ratings and real use.
- **Why trust it:** every number names its source, the sum is public at `/how-we-rank`, and nobody can pay for a place.
- **Don't say** that we tested the tools. We add up public numbers, and the site says so.

## 1. Before anyone is told (do these first)

- [ ] Buy a domain. Check nobody already uses "TopCount" for something similar in your country.
- [ ] Publish the site and set `SITE_URL`, so shared links and search engines get the right address.
- [ ] Replace film posters and Netflix art with a licensed source if the site will earn money (see `docs/maintaining.md`).
- [ ] Add the site to Google Search Console (put its code in `GOOGLE_SITE_VERIFICATION`) and submit `/sitemap.xml`.
- [ ] Add it to Bing Webmaster Tools too. It can import from Search Console.
- [ ] Add visitor counting that works without cookies, such as Cloudflare Web Analytics or Plausible.
- [ ] Create a hosted database for visitor votes and set `VOTES_DATABASE_URL` and `VOTES_DATABASE_TOKEN` (see `docs/maintaining.md`).
- [ ] Make an email address for corrections and show it on `/how-we-rank`.

## 2. Pages that should bring people from search

New sites rarely rank for "ChatGPT alternatives". Start with narrower searches, then work up.

| Page type | Example search | Where |
| --- | --- | --- |
| Less crowded alternatives | "Sejda alternatives", "Qobuz alternatives" | `/alternatives/…` |
| Match-ups | "RustDesk vs TeamViewer", "TIDAL vs Qobuz" | `/compare/…` |
| Free | "free PDF editor", "free budgeting app" | `/free`, `/best/…` |
| World lists | "highest grossing Indian movies", "Indian states by GDP" | `/…` |

- [ ] After four weeks, open Search Console and sort by impressions. Pages at positions 8 to 20 are nearly there: improve those first.
- [ ] Add 200 to 300 honest words to the ten best pages: who each tool suits and what it's bad at. This is the biggest weakness today, as most pages are numbers only.
- [ ] Use some of the tools yourself and say so on their pages. Nobody else can copy that.

## 3. Launch week

One place a day, so you can answer every comment. Post as yourself and say that you made it.

- [ ] **Day 1, Show HN** (Hacker News): title "Show HN: I score apps on public data, with the formula on the page". Explain how it works, not how good it is.
- [ ] **Day 2, Product Hunt**: gallery pictures of the home page, a comparison and a tool page.
- [ ] **Day 3, Reddit**: r/SideProject and r/InternetIsBeautiful. Read each group's rules on self-promotion first.
- [ ] **Day 4, Peerlist and Indie Hackers**: write about how you built it.
- [ ] **Day 5, LinkedIn and X**: one surprising number with a chart, link in the first reply.

## 4. Every week after that (about two hours)

- [ ] **One chart post.** The data refreshes by itself, so there's always one: "The 5 Mac apps climbing fastest this month". Each tool and list already has its own share picture.
- [ ] **One short video** (Reels, Shorts): "3 free apps that replace paid ones", from `/free`. Show the list on screen.
- [ ] **One "three taps" video.** Film `/find` answering a real question, such as "a free video editor for my phone". There are 31 categories to repeat it with.
- [ ] **One "learn this next" post.** Three first steps for one skill, such as drawing or coding, with a link to `/next/skill`.
- [ ] **Three useful answers** on Reddit or Quora to people asking for a tool. Answer properly, and link only when the page truly helps.
- [ ] **Tell two small app makers** that they rank first in something. They often share it. Good ones to try: open source projects such as RustDesk, Organic Maps and Kdenlive.

## 5. Links worth making

Put a tag on every link you post so you can tell what worked:
`/free?utm_source=reddit&utm_medium=post&utm_campaign=launch`

| Where | utm_source | utm_campaign |
| --- | --- | --- |
| Hacker News | hackernews | launch |
| Product Hunt | producthunt | launch |
| Reddit | reddit | launch |
| LinkedIn, X | linkedin, x | weekly-chart |
| Video | youtube, instagram | free-apps |
| App makers | makers | number-one |

## Tracker

Fill this in every Monday.

| Week of | Visitors | From search | Search impressions | Pages on Google's first page | Sites linking here | Best post | Change next week |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |

### Posts

| Date | Where | Link | What it said | Clicks | Worth repeating? |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
| | | | | | |

### App makers contacted

| Date | App | Who | Reply | Shared? |
| --- | --- | --- | --- | --- |
| | | | | |

**When to change course:** if a channel brings nothing after four honest tries, drop it and put the time into the one that did best.
Don't pay for ads until you know which pages people stay on.

## Don't

- Buy links, votes or reviews, or use several accounts to upvote. Sites ban for it, and trust is the whole product.
- Publish hundreds of machine-written articles. Search engines treat that as spam.
- Take money for a higher place. If you add affiliate links later, label them and keep them out of the score.
