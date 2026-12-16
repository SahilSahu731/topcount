<p align="center">
  <img src="public/icon-192.png" width="72" alt="TopCount logo">
</p>
<h1 align="center">TopCount</h1>
<p align="center">Find your next best app. 290 tools in 31 categories, each scored out of 100 on public numbers.</p>
<p align="center">
  <a href="https://github.com/SahilSahu731/topcount/actions/workflows/checks.yml"><img src="https://github.com/SahilSahu731/topcount/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-black" alt="MIT licence"></a>
</p>

![TopCount home page](docs/home.webp)

Searching for "best app for notes" gives you ten articles with ten different answers, and it's hard to tell which ones were paid for. TopCount gives one answer and shows how it got there.

## What it does

- **Find my app:** three questions, one clear answer, with the reasons and up to two backups.
- **Rankings:** every category in score order, with filters for device and price.
- **Alternatives and comparisons:** what to use instead of an app, or two apps side by side.
- **App kits:** ready-made sets for students, YouTubers, freelancers and new laptops.
- **Next skill or language:** what to learn next, how to start, and which apps help. Visitors can upvote.
- **World rankings:** 42 lists, such as the richest people, tallest buildings and most played games.

| | |
| --- | --- |
| ![Three questions and one answer](docs/find.webp) | ![A category with its best five](docs/category.webp) |
| ![How a score is made](docs/score.webp) | ![Two apps compared](docs/compare.webp) |
| ![The student kit](docs/kit.webp) | ![Choosing a skill to learn](docs/skill.webp) |

![TopCount on a phone](docs/phones.webp)

## How the score works

| Part | Points | Where it comes from |
| --- | --- | --- |
| Store ratings | 40 | Google Play and the App Store |
| How many use it | 35 | Android downloads, Tranco website rank, Homebrew installs |
| Price | 15 | Checked by hand |
| Devices | 10 | Windows, Mac, Linux, web and phone |

Apps with few ratings are pulled towards a typical score, so a handful of perfect votes can't win. When a number is missing, the part gets its category's average and the page says so. Votes never change a score, and nobody can pay for a place.

The score sums up public numbers. It isn't a hands-on review.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/SahilSahu731/topcount.git
cd topcount
npm install
npm run dev
```

Then open http://localhost:3000. It works without any keys. The first visit to a page can be slow while it collects its numbers.

### Settings

All of these are optional. To use them, copy `.env.example` to `.env.local`.

| Setting | What it does |
| --- | --- |
| `SITE_URL` | The site's public address, for search engines and shared links. Set it before building. |
| `VOTES_DATABASE_URL`, `VOTES_DATABASE_TOKEN` | Where votes are kept. Empty uses a file on your computer. A hosted site needs a libSQL database, such as Turso. |
| `YOUTUBE_API_KEY` | Exact YouTube counts. |
| `GOOGLE_SITE_VERIFICATION` | The code from Google Search Console. |

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site while you work on it |
| `npm run build` and `npm start` | Builds and runs the real site |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |

## Built with

Next.js 16 (App Router), React 19, TypeScript, plain CSS and libSQL.

| Folder | What's inside |
| --- | --- |
| `app/` | Pages, styles and API routes |
| `components/` | The parts pages are made of |
| `lib/` | Tools, scores, search, votes and world lists |
| `lib/sources/` | One file for each outside data source |
| `docs/` | Pictures and [notes for running the site](docs/maintaining.md) |

## Help out

Know a tool that's missing, or a price that's wrong? [Open an issue](https://github.com/SahilSahu731/topcount/issues/new/choose). To change the code, read [CONTRIBUTING.md](CONTRIBUTING.md) first.

If TopCount helped you, a star helps other people find it.

## Licence

The code is under the [MIT licence](LICENSE). App names, logos, film posters, photos and data belong to their owners and aren't covered by it. The app and ranking data comes from the sources listed in [the notes](docs/maintaining.md), each with its own terms.

Made by [Sahil Sahu](https://sahillsahu.com).
