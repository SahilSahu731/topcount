"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { inOrder, type Tally, type Topic } from "@/lib/topics";
import { ChoiceMark } from "./choice-mark";
import { Learn, type LearnItem } from "./learn";
import { ShareButton } from "./share-button";

/** Every choice with how to begin, and below it what visitors want most. */
export function VoteRoom({ topic, initial, items, goals }: { topic: Topic; initial: Tally["counts"]; items: LearnItem[]; goals: [string, string][] }) {
  const [tally, setTally] = useState<Tally>({ counts: initial, mine: [] });
  const [trouble, setTrouble] = useState("");

  useEffect(() => {
    let gone = false;
    // The page is the same for everyone, so this visitor's own votes come in afterwards.
    fetch(`/api/votes/${topic.slug}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then((t: Tally) => { if (!gone) setTally(t); })
      .catch(() => { if (!gone) setTrouble("Votes can't be loaded right now."); });
    return () => { gone = true; };
  }, [topic]);

  const send = async (choice: string, on: boolean) => {
    const before = tally;
    setTrouble("");
    setTally((t) => ({ ...t, mine: on ? [...new Set([...t.mine, choice])] : t.mine.filter((c) => c !== choice) }));
    try {
      const res = await fetch(`/api/votes/${topic.slug}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ choice, on }) });
      const said = await res.json();
      if (!res.ok) throw new Error(said.error);
      setTally(said);
    } catch (error) {
      setTally(before);
      setTrouble(error instanceof Error && error.message ? error.message : "That vote didn't go through. Try again.");
    }
  };

  const order = inOrder(topic, tally.counts);
  const most = Math.max(1, ...Object.values(tally.counts ?? {}));
  return (
    <>
      <Learn items={items} goals={goals} title={topic.heading} line={topic.line} needs={topic.slug === "language" ? "Thank you" : "You need"} heading="h1" foot={(c) => {
        const mine = tally.mine.includes(c.id);
        return <><button type="button" className="btn" aria-pressed={mine} onClick={() => send(c.id, !mine)}>{mine ? "Voted" : "I want to learn this"}</button><ShareButton title={`My next best ${topic.thing}: ${c.name}. What's yours?`} path={`/next/${topic.slug}`} /></>;
      }} />
      <section className="poll">
        <div className="head-row"><div><h2>{tally.counts ? `Most wanted ${topic.thing}s` : `Vote for the ${topic.thing}s you want`}</h2><p>{tally.counts ? "Visitor votes, most wanted first." : "This list is new, so it's in A to Z order. The ranking appears after 50 votes."}</p></div></div>
        <p className="poll-trouble" role="status">{trouble}</p>
        <ol>
          {order.map((c, i) => {
            const mine = tally.mine.includes(c.id), n = tally.counts?.[c.id] ?? 0;
            return (
              <li key={c.id} style={{ "--w": tally.counts ? n / most : 0 } as CSSProperties} data-first={(tally.counts && i === 0) || undefined}>
                {tally.counts && <i>{i + 1}</i>}
                <ChoiceMark choice={c} />
                <span><strong>{c.name}</strong><small>{c.note}</small></span>
                {tally.counts && <b>{n.toLocaleString("en-US")}<span className="sr"> votes</span></b>}
                <button type="button" aria-pressed={mine} aria-label={mine ? `Take back your vote for ${c.name}` : `Vote for ${c.name}`} onClick={() => send(c.id, !mine)}><svg className="line-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7" /></svg>{mine ? "Voted" : "Vote"}</button>
              </li>
            );
          })}
        </ol>
        <p className="fine">No account needed. Each visitor counts once for each {topic.thing}. We remember your votes with a cookie. To slow down cheating we also keep a scrambled form of your network address for up to a day. These are opinions, so they never change our app scores or world rankings.</p>
      </section>
    </>
  );
}
