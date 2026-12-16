# Contributing

Thanks for helping. Small fixes are as welcome as big ones.

## Suggest a tool or fix a fact

You don't need to write code. [Open an issue](https://github.com/SahilSahu731/topcount/issues/new/choose) and include a link to an official page that shows the fact.

## Change the code

1. Fork the repository and make a branch.
2. Run `npm install`, then `npm run dev`.
3. Make one change at a time.
4. Run `npm run lint` and `npm run typecheck`. Both must pass.
5. Open a pull request that says what changed and why. Add a picture if it changes how something looks.

For a big change, open an issue first so nobody's work is wasted.

## Where things are

- **Tools, prices and devices:** `lib/tools.ts`
- **The score:** `lib/score.ts`
- **App kits:** `lib/kits.ts`
- **Skills and languages:** `lib/topics.ts` and `lib/starts.ts`
- **World rankings:** `lib/lists.ts`

[The notes](docs/maintaining.md) explain how to add a category or a list.

## House rules

- Nobody can pay for a place, and no tool is moved by hand. To change an order, change the score for every tool.
- Never guess a number. If there's no public source, leave it out.
- "Free" means the main tool costs nothing. If it has limits that only a paid plan lifts, it's "Free plan".
- Say so if you work for a tool you suggest. It can still be added.
- Be kind. Comments that insult or harass people are removed.

Your contributions are shared under the project's [MIT licence](LICENSE).
