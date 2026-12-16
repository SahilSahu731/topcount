import type { ReactNode } from "react";

/** A black panel that opens a page: its name on the left, its main numbers on the right. */
export const Banner = ({ title, facts = [], lead, children }: { title: string; facts?: [number | string, string][]; /** Picture before the name. */ lead?: ReactNode; children: ReactNode }) => (
  <header className="banner">
    {lead}
    <div><h1>{title}</h1>{children}</div>
    {facts.length > 0 && <dl>{facts.map(([n, words]) => <div key={words}><dd>{n}</dd><dt>{words}</dt></div>)}</dl>}
  </header>
);
