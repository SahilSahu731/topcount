import Link from "next/link";
import type { CSSProperties } from "react";
import { evenRows } from "@/lib/even-rows";
import { ToolLogo } from "./tool-bits";

type Side = { name: string; site: string; score?: string };
export type Match = { slug: string; job: string; a: Side; b: Side; winner?: "a" | "b"; wins: number; of: number };

/** Two tools on a split card, the higher score on black. Small cards leave out the category and the tally. */
export const Versus = ({ matches, small = false }: { matches: Match[]; small?: boolean }) => {
  const spans = evenRows(matches.length, small ? 4 : 3);
  return (
    <ul className={small ? "bouts" : "bouts large"}>
      {matches.map((m, i) => (
        <li key={m.slug} style={{ "--c": spans[i] } as CSSProperties}>
          <Link href={`/compare/${m.slug}`} prefetch={false} aria-label={`${m.a.name} vs ${m.b.name}`}>
            {(["a", "b"] as const).map((side) => (
              <span key={side} className={m.winner === side ? "corner won" : "corner"}><ToolLogo site={m[side].site} />{m[side].score && <b>{m[side].score}</b>}<strong>{m[side].name}</strong></span>
            ))}
            {!small && <><i aria-hidden="true">vs</i><small>{m.job}<em>{m.winner ? `${m[m.winner].name} leads in ${m.wins} of ${m.of}` : "Even overall"}</em></small></>}
          </Link>
        </li>
      ))}
    </ul>
  );
};
