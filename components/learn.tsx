"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toolPath } from "@/lib/compare";
import type { Price } from "@/lib/tools";
import type { Choice } from "@/lib/topics";
import { ChoiceMark } from "./choice-mark";
import { Segments } from "./segments";
import { ToolLogo } from "./tool-bits";

export type LearnItem = { choice: Choice; goals: string[]; need: string; steps: string[]; apps?: { job: string; why: string; tools: { name: string; site: string; score: number; price: Price }[] } };

/** What someone could learn on the left, how to begin with it on the right. */
export function Learn({ items, goals, title, line, needs, heading: Heading = "h2", foot }: { items: LearnItem[]; goals: [string, string][]; title: string; line: string; /** Label above what is needed. */ needs: string; heading?: "h1" | "h2"; /** Shown at the end of the black panel. */ foot: (choice: Choice) => ReactNode }) {
  const [goal, setGoal] = useState("all");
  const [id, setId] = useState(items[0].choice.id);
  const panel = useRef<HTMLDivElement>(null);
  const shown = items.filter((i) => goal === "all" || i.goals.includes(goal));
  const { choice, need, steps, apps } = items.find((i) => i.choice.id === id)!;

  const aim = (g: string) => {
    setGoal(g);
    const left = items.filter((i) => g === "all" || i.goals.includes(g));
    if (!left.some((i) => i.choice.id === id)) setId(left[0].choice.id);
  };
  const open = (c: Choice) => {
    setId(c.id);
    // On a phone the panel sits below the choices.
    if (matchMedia("(max-width: 1000px)").matches) setTimeout(() => panel.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }), 60);
  };
  return (
    <section className="guide learn">
      <div className="guide-ask">
        <Heading>{title}</Heading>
        <p>{line}</p>
        <div className="learn-goals"><Segments label="Show" options={goals} value={goal} onChange={aim} /></div>
        <ul className="learn-grid" key={goal}>
          {shown.map(({ choice: c }, i) => (
            <li key={c.id} style={{ "--i": i } as CSSProperties}><button type="button" aria-pressed={c.id === id} onClick={() => open(c)}><ChoiceMark choice={c} /><strong>{c.name}</strong></button></li>
          ))}
        </ul>
      </div>
      <div className="guide-answer" ref={panel} aria-live="polite">
        <div className="learn-plan" key={id}>
          <header><ChoiceMark choice={choice} /><div><h3>{choice.name}</h3><p>{choice.note}</p></div></header>
          <p className="learn-need"><small>{needs}</small><strong lang={choice.lang}>{need}</strong></p>
          <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {apps && (
            <div className="guide-next learn-apps"><small>{apps.why}</small>
              {apps.tools.map((t) => <Link key={t.name} href={toolPath(t.name)} prefetch={false}><ToolLogo site={t.site} /><strong>{t.name}</strong><em>{t.price}</em><b aria-label={`Score ${t.score} out of 100`}>{t.score}</b></Link>)}
            </div>
          )}
          <div className="learn-foot">{foot(choice)}</div>
        </div>
      </div>
    </section>
  );
}
