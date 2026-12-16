import Link from "next/link";
import type { Swap } from "@/lib/alternatives";
import { ToolLogo } from "./tool-bits";

/** Logos of tools to move away from. Each opens its alternatives. */
export const Leave = ({ swaps }: { swaps: Swap[] }) => (
  <ul className="leave">{swaps.map((s) => <li key={s.slug}><Link href={`/alternatives/${s.slug}`} prefetch={false} aria-label={`${s.tool.name} alternatives`}><ToolLogo site={s.tool.site} />{s.tool.name}</Link></li>)}</ul>
);
