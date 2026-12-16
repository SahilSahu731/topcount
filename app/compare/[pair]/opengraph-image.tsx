import { notFound } from "next/navigation";
import { findPair } from "@/lib/compare";
import { LENS } from "@/lib/lens";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";
import { faceOff, toolStats } from "@/lib/tool-stats";

export const dynamic = "force-dynamic";
export const alt = "Two tools compared side by side";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ pair: string }> }) {
  const pair = findPair((await params).pair);
  if (!pair) notFound();
  const faces = faceOff(pair.job, pair.a, pair.b, await toolStats()).filter((f) => f.a && f.b);
  const face = faces[0];
  const both = face ? [face.a!, face.b!] : [];
  if (face?.winner === "b") both.reverse();
  const rows = both.map((t) => ({ name: t.name, display: face.lens === "web" ? `${t.display} in the world` : `${t.display} ${LENS[face.lens].row}` }));
  return shareImage({ title: `${pair.a.name} vs ${pair.b.name}`, rows });
}
