"use client";

import { useState } from "react";
import type { Item } from "@/lib/types";
import { Avatar } from "./thumb";

export type Pool = { question: string; items: Item[] };
type Round = { question: string; pair: [Item, Item] };

const BEST = "topcount-best";
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function deal(pools: Pool[]): Round {
  const { question, items } = any(pools);
  const a = any(items);
  const b = any(items.filter((i) => i.value !== a.value && i.display !== a.display));
  return { question, pair: [a, b] };
}

function savedBest() {
  try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; }
}

export function Game({ pools }: { pools: Pool[] }) {
  const [round, setRound] = useState<Round | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  const next = () => { setRound(deal(pools)); setPicked(null); };
  const winner = round && (round.pair[0].value > round.pair[1].value ? 0 : 1);

  const choose = (index: number) => {
    if (picked !== null) return;
    setPicked(index);
    const score = index === winner ? streak + 1 : 0;
    setStreak(score);
    if (score > best) {
      setBest(score);
      try { localStorage.setItem(BEST, String(score)); } catch { /* Private mode: the best score lasts for this visit. */ }
    }
  };

  if (!round) {
    return (
      <section className="game game-start">
        <h2>Which one ranks higher?</h2>
        <p>Two names, one tap. See how many you can get right in a row.</p>
        <button type="button" className="btn play" onClick={() => { setBest(savedBest()); next(); }}>Play</button>
      </section>
    );
  }
  return (
    <section className="game">
      <div className="game-top"><h2>{round.question}</h2><p>Streak {streak}, best {best}</p></div>
      <div className="duel">
        {round.pair.map((item, i) => (
          <button key={item.name} type="button" disabled={picked !== null} onClick={() => choose(i)}
            className={picked === null ? undefined : i === winner ? "right" : "wrong"}>
            <Avatar item={item} />
            <strong>{item.name.split(", ")[0]}</strong>
            <b>{picked === null ? " " : item.display}</b>
          </button>
        ))}
      </div>
      <div className="game-end" aria-live="polite">
        {picked === null ? <p>Tap your answer</p> : (
          <><p>{picked === winner ? "Correct!" : "Not this time."}</p><button type="button" className="btn play" onClick={next}>Next</button></>
        )}
      </div>
    </section>
  );
}
