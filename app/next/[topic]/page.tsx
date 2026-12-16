import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, Trail } from "@/components/json-ld";
import { Page } from "@/components/page";
import { ChoiceMark } from "@/components/choice-mark";
import { VoteRoom } from "@/components/vote-room";
import { learnItems } from "@/lib/learn";
import { pageMeta } from "@/lib/site";
import { GOALS } from "@/lib/starts";
import { toolStats } from "@/lib/tool-stats";
import { findTopic, inOrder, TOPICS } from "@/lib/topics";
import { tally } from "@/lib/votes";

// Built on the first visit and served from the cache. Each visitor's own votes and the newest counts are loaded by VoteRoom.
export const revalidate = 300;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = findTopic((await params).topic);
  if (!topic) return { title: "Page not found" };
  return pageMeta({ title: topic.title, description: topic.description, path: `/next/${topic.slug}`, share: true });
}

export default async function TopicPage({ params }: Props) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const counts = await tally(topic.slug).then((t) => t.counts, (error): null => { console.error("votes", error); return null; });
  return (
    <Page>
      <Trail steps={[[topic.heading, `/next/${topic.slug}`]]} />
      {counts && <JsonLd data={{ "@type": "ItemList", name: topic.title, itemListElement: inOrder(topic, counts).map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name })) }} />}
      <VoteRoom key={topic.slug} topic={topic} initial={counts} items={learnItems(topic, await toolStats())} goals={GOALS[topic.slug]} />
      {TOPICS.filter((t) => t !== topic).map((t) => (
        <section key={t.slug}>
          <Link className="other-topic" href={`/next/${t.slug}`} prefetch={false}>
            <span><strong>{t.heading}</strong><small>{t.line}</small></span>
            <span className="other-marks" aria-hidden="true">{t.choices.slice(0, 5).map((c) => <ChoiceMark key={c.id} choice={c} />)}</span>
          </Link>
        </section>
      ))}
    </Page>
  );
}
