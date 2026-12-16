import Link from "next/link";
import { toolPath } from "@/lib/compare";
import { ToolLogo } from "./tool-bits";

export type Leader = { name: string; site: string; job: string };

const LANES = 7;

/**
 * The best tools of every category, drifting behind the headline. It is scenery: the mouse can open
 * one, but keyboards and screen readers skip it because every tool is listed again below. Each lane
 * holds its tools twice so it can loop.
 */
export function LeaderWall({ leaders }: { leaders: Leader[] }) {
  return (
    <div className="wall" aria-hidden="true">
      {Array.from({ length: LANES }, (_, n) => (
        <div className="lane" key={n}>
          {[0, 1].map((copy) => (
            <ul key={copy}>
              {leaders.filter((_, i) => i % LANES === n).map((l) => (
                <li key={l.name}><Link href={toolPath(l.name)} prefetch={false} tabIndex={-1}><ToolLogo site={l.site} /><span><strong>{l.name}</strong><small>{l.job}</small></span></Link></li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  );
}
