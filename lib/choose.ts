import type { BoardTool } from "@/components/jobs-board";

/** Where someone will use it. Phones are told apart because many apps are on only one of them. */
export const PLACES = [["any", "Anywhere"], ["Windows", "Windows"], ["Mac", "Mac"], ["Linux", "Linux"], ["android", "Android"], ["iphone", "iPhone"]] as const;
export const BUDGETS = [["free", "Completely free", "No paid upgrades for the main tool"], ["plan", "Free to start", "A free plan is fine"], ["any", "I'd pay for the best", "Price doesn't matter much"]] as const;
export type Place = (typeof PLACES)[number][0];
export type Budget = (typeof BUDGETS)[number][0];

const PHONE = { android: "A", iphone: "I" } as const;
const onPhone = (p: Place): p is "android" | "iphone" => p === "android" || p === "iphone";

/** A tool that runs in the browser works on any computer. Phones need the app. */
export const worksOn = (t: BoardTool, place: Place) =>
  place === "any" || (onPhone(place) ? t.phones.includes(PHONE[place]) : t.platforms.includes(place) || t.platforms.includes("Web"));
export const costs = (t: BoardTool, budget: Budget) => budget === "any" || t.price === "Free" || (budget === "plan" && t.price === "Free plan");

export const placeName = (p: Place) => (p === "any" ? "any device" : p === "android" ? "Android" : p === "iphone" ? "iPhone" : p);

export type Verdict = { tools: BoardTool[]; /** Set when nothing matched everything, and this was given up. */ gave?: "price" | "place" };

/** The tools that fit, best score first. When none do, price gives way first and then the device. */
export function choose(tools: BoardTool[], place: Place, budget: Budget): Verdict {
  const both = tools.filter((t) => worksOn(t, place) && costs(t, budget));
  if (both.length) return { tools: both };
  const here = tools.filter((t) => worksOn(t, place));
  if (here.length) return { tools: here, gave: "price" };
  const cheap = tools.filter((t) => costs(t, budget));
  return { tools: cheap.length ? cheap : tools, gave: "place" };
}

/** Why this one, only from what we hold about it. */
export function because(t: BoardTool, place: Place, of: number): string[] {
  const where = place === "any" ? `Works on ${t.platforms.map((p) => (p === "Web" ? "the web" : p === "Phone" ? "phones" : p)).join(", ")}`
    : onPhone(place) ? `Has an ${placeName(place)} app` : t.platforms.includes(place) ? `Works on ${place}` : `Runs in your browser on ${place}`;
  return [
    of > 1 ? `Highest score of the ${of} that fit` : "The only one that fits",
    ...(t.rating ? [`Rated ${t.rating.toFixed(1)} out of 5 in the app stores`] : []),
    where,
    t.price === "Free" ? "Free to use" : t.price === "Free plan" ? "Has a free plan" : "Paid",
  ];
}
