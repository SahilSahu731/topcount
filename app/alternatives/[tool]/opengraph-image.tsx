import { notFound } from "next/navigation";
import { findSwap, swapViews } from "@/lib/alternatives";
import { LENS } from "@/lib/lens";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";
import { toolStats, viewsFor } from "@/lib/tool-stats";

export const dynamic = "force-dynamic";
export const alt = "The most used alternatives to this tool";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const swap = findSwap((await params).tool);
  if (!swap) notFound();
  const [view] = swapViews(swap, viewsFor(swap.job, await toolStats()));
  const rows = view ? view.tools.slice(0, 3).map((t) => ({ name: t.name, display: view.lens === "web" ? `${t.display} in the world` : `${t.display} ${LENS[view.lens].row}` })) : [];
  return shareImage({ title: `${swap.tool.name} alternatives`, rows });
}
