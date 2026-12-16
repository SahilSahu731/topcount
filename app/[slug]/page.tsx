import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Wing } from "@/components/wing";
import { Page } from "@/components/page";
import { JsonLd } from "@/components/json-ld";
import { ListView } from "@/components/list-view";
import { getList } from "@/lib/get-list";
import { CATEGORIES, findList, isLive, type ListDef } from "@/lib/lists";
import { pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import { shortName } from "@/lib/short-name";
import { listsIn } from "@/lib/tiles";

// Built on the first visit and served from the cache, then refreshed in the background. ListView asks for newer numbers itself.
export const revalidate = 120;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const list = findList((await params).slug);
  if (!list) return { title: "List not found" };
  const title = `Top 10 ${list.title}`;
  // Naming the current leader makes a better search result, but is not worth a long wait.
  const data = await Promise.race([getList(list).catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
  const lead = data?.items[0];
  const description = lead
    ? `${shortName(lead, list.slug)} is number 1 with ${lead.display}. See the full ranking of the ${list.title}, by ${list.measure.toLowerCase()}, updated automatically.`
    : `The ${list.title}, ranked by ${list.measure.toLowerCase()} and updated automatically.`;
  // Every size of a list is the same page to a search engine.
  return pageMeta({ title, description, path: `/${list.slug}` });
}

export default async function ListPage({ params }: Props) {
  const list = findList((await params).slug);
  if (!list) notFound();
  const more = listsIn(list.category).filter((l) => l !== list);
  return (
    <Page>
      <Suspense key={list.slug} fallback={<><div className="page-head"><p className="h1">Top 10 {list.title}</p><p>Loading the latest numbers…</p></div><div className="card skeleton" /></>}>
        <Loaded list={list} />
      </Suspense>
      {more.length > 0 && (
        <nav aria-label="More lists">
          <Wing title={`More in ${CATEGORIES.find((c) => c.id === list.category)!.name.toLowerCase()}`} lists={more} />
        </nav>
      )}
    </Page>
  );
}

function Heading({ list, children }: { list: ListDef; children: React.ReactNode }) {
  return (
    <div className="page-head"><h1>Top 10 {list.title}</h1><p>{children}</p></div>
  );
}

async function Loaded({ list }: { list: ListDef }) {
  const data = await getList(list).catch((error) => {
    console.error(list.slug, error);
    return null;
  });
  if (!data) return <Heading list={list}>The source for this list isn&apos;t responding. Reload in a minute.</Heading>;
  const category = CATEGORIES.find((c) => c.id === list.category)!;
  return (
    <>
      <JsonLd data={{
        "@type": "ItemList", name: `Top 10 ${list.title}`, url: `${SITE_URL}/${list.slug}`, numberOfItems: 10,
        itemListElement: data.items.slice(0, 10).map((item, i) => ({ "@type": "ListItem", position: i + 1, name: `${item.name} (${item.display})` })),
      }} />
      <JsonLd data={{
        "@type": "BreadcrumbList",
        itemListElement: [[SITE_NAME, SITE_URL], [category.name, `${SITE_URL}/rankings?c=${category.id}`], [`Top 10 ${list.title}`, `${SITE_URL}/${list.slug}`]]
          .map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
      }} />
      <ListView slug={list.slug} title={list.title} measure={list.measure} refresh={list.refresh} live={isLive(list)} initialData={data} />
    </>
  );
}
