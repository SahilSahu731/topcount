import Link from "next/link";
import { KITS, kitTools } from "@/lib/kits";
import type { JobCard } from "./jobs-board";
import { ToolLogo } from "./tool-bits";

/** Each kit as a black card with the apps inside it. */
export const KitCards = ({ jobs, except }: { jobs: JobCard[]; except?: string }) => (
  <ul className="kits">
    {KITS.filter((k) => k.slug !== except).map((kit) => {
      const tools = kitTools(kit, jobs);
      return (
        <li key={kit.slug}>
          <Link href={`/kits/${kit.slug}`} prefetch={false}>
            <span className="kit-logos" aria-hidden="true">{tools.slice(0, 8).map((t) => <ToolLogo key={t.name} site={t.site} />)}</span>
            <strong>{kit.name}</strong><small>{kit.line}</small><b>{kit.parts.length} apps</b>
          </Link>
        </li>
      );
    })}
  </ul>
);
