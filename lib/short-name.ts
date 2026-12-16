import type { Item } from "./types";

/** "Mount Everest, Sagarmatha, Chomolungma" → "Mount Everest"; "org/model" → "model" */
export function shortName(item: Item, slug: string) {
  if (slug === "strongest-earthquakes") return item.name;
  if (slug === "most-downloaded-ai-models") return item.name.split("/").pop()!;
  if (slug === "most-spoken-languages") return item.name.replace(/ \(.*\)$/, "");
  if (slug === "longest-rivers") return item.name.split("–")[0];
  return item.name.split(", ")[0];
}
