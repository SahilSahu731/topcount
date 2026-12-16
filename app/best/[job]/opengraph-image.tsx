import { notFound } from "next/navigation";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";
import { heading } from "@/lib/headings";
import { LENS } from "@/lib/lens";
import { toolStats, viewsFor } from "@/lib/tool-stats";
import { findJob } from "@/lib/tools";

export const dynamic = "force-dynamic";
export const alt = "The three most popular tools for this job";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ job: string }> }) {
  const job = findJob((await params).job);
  if (!job) notFound();
  const [view] = viewsFor(job, await toolStats());
  const rows = view ? view.tools.slice(0, 3).map((t) => ({ name: t.name, display: view.lens === "web" ? `${t.display} in the world` : `${t.display} ${LENS[view.lens].row}` })) : [];
  return shareImage({ title: heading(job), rows });
}
