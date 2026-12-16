import type { Lens, Tool } from "./tools";
import type { View } from "./tool-stats";

export type Place = { lens: Lens; place: number; of: number; /** Another tool shows the same number. */ joint: boolean };

const ORDINAL = new Intl.PluralRules("en", { type: "ordinal" });
const ENDING: Record<string, string> = { one: "st", two: "nd", few: "rd" };
export const ordinal = (n: number) => `${n}${ENDING[ORDINAL.select(n)] ?? "th"}`;

/** Where a tool comes in each of its category's rankings. Tools that show the same number share a place. */
export const placesOf = (tool: Tool, views: View[]): Place[] => views.flatMap(({ lens, tools }) => {
  const me = tools.find((t) => t.name === tool.name);
  if (!me) return [];
  const place = tools.findIndex((t) => t.display === me.display) + 1;
  return [{ lens, place, of: tools.length, joint: tools.filter((t) => t.display === me.display).length > 1 }];
});
