import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const dynamic = "force-dynamic";
export const alt = "TopCount: who's number one right now?";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({ title: "Who’s number one right now?" });
}
