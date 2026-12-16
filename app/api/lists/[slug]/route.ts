import { getList } from "@/lib/get-list";
import { findList } from "@/lib/lists";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const list = findList((await params).slug);
  if (!list) return Response.json({ error: "No such list" }, { status: 404 });
  try {
    return Response.json(await getList(list));
  } catch (error) {
    console.error(list.slug, error);
    return Response.json({ error: "The data source is not responding" }, { status: 502 });
  }
}
