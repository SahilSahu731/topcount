import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const dynamic = "force-dynamic";
export const alt = "TopCount: find the best tool for the job";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({ title: "Find the best tool for the job" });
}
