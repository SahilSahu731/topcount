import { notFound } from "next/navigation";
import { findTool } from "@/lib/compare";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";
import { toolStats, viewsFor } from "@/lib/tool-stats";

export const dynamic = "force-dynamic";
export const alt = "This tool's score next to the best in its category";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const found = findTool((await params).tool);
  if (!found) notFound();
  const tools = viewsFor(found.job, await toolStats()).find((v) => v.lens === "best")?.tools ?? [];
  const own = tools.find((t) => t.name === found.tool.name);
  return shareImage({ title: own ? `${found.tool.name}: ${own.display} out of 100` : found.tool.name });
}
