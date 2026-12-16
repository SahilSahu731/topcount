import Link from "next/link";
import type { CSSProperties } from "react";
import { toolPath } from "@/lib/compare";
import type { RankedTool } from "@/lib/tool-stats";
import { ToolLogo } from "./tool-bits";

const PLINTHS = 5;

/** The page's leaders on plinths, the winner in the middle. Gaps in score are drawn larger than they are, so each plinth also says its score. */
export function Podium({ heading, tools }: { heading: string; tools: RankedTool[] }) {
  const top = tools.filter((t) => t.score !== undefined).slice(0, PLINTHS);
  const high = top[0]?.score ?? 0, low = top.at(-1)?.score ?? 0;
  return (
    <header className="podium">
      <h1>{heading}</h1>
      {top.length > 2 && (
        <ol>
          {top.map((t, i) => (
            <li key={t.name} style={{ "--place": i, "--h": ((t.score! - low) / Math.max(high - low, 1)).toFixed(3) } as CSSProperties}>
              <Link href={toolPath(t.name)} prefetch={false}><ToolLogo site={t.site} /><span><strong>{t.name}</strong><small>{t.score} of 100</small></span></Link>
            </li>
          ))}
        </ol>
      )}
    </header>
  );
}
