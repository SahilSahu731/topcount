import { notFound } from "next/navigation";
import { getList } from "@/lib/get-list";
import { findList } from "@/lib/lists";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";
import { shortName } from "@/lib/short-name";

export const dynamic = "force-dynamic";
export const alt = "The current top 3 of this TopCount list";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const list = findList((await params).slug);
  if (!list) notFound();
  const data = await getList(list).catch(() => null);
  const rows = data?.items.slice(0, 3).map((i) => ({ name: shortName(i, list.slug), display: i.display }));
  return shareImage({ title: `Top 10 ${list.title}`, rows });
}
