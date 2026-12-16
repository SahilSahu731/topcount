import type { Item } from "@/lib/types";
import { Pic } from "./pic";
import { flagUrl, hasPhoto } from "./thumb";

/** Photos and posters fill a tile. Logos and flags stand on a plain one, or the number itself when there is no picture. */
export const fillsTile = (item: Item) => hasPhoto(item) || (item.image !== undefined && item.shape === "tall");

/** Wikimedia serves the same photo at set widths, so the link asks for one that suits a large picture. */
export function TilePic({ item }: { item: Item }) {
  const src = item.image ? item.image.replace(/\/500px-/, "/960px-") : item.flag && flagUrl(item.flag, 640);
  if (!src) return <span className="tile-mark tile-word" aria-hidden="true">{item.display}</span>;
  return <span className={fillsTile(item) ? "cover" : item.image ? "tile-mark" : "tile-mark tile-flag"}><Pic key={src} src={src} lazy sizes="(max-width: 760px) 50vw, 340px" /></span>;
}
