import type { Item } from "@/lib/types";
import { Pic } from "./pic";

export const flagUrl = (code: string, width = 160) => `https://flagcdn.com/w${width}/${code.toLowerCase()}.png`;

const isLogo = (item: Item) => item.image !== undefined && (item.shape === "logo" || !item.shape);
const isPoster = (item: Item) => item.image !== undefined && item.shape === "tall";

/** Round picture for an entry: a photo, logo or cover, or else the country's flag. */
export function Avatar({ item }: { item: Item }) {
  const src = item.image ? item.image : item.flag && flagUrl(item.flag);
  if (!src) return null;
  return <span className={`avatar${isLogo(item) ? " avatar-logo" : isPoster(item) ? " avatar-poster" : ""}`}><Pic key={src} src={src} lazy sizes="96px" /></span>;
}

/** True when the entry has a picture that can fill a whole card. */
export const hasPhoto = (item: Item) => item.image !== undefined && !isLogo(item) && !isPoster(item);
