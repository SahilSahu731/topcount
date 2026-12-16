import Link from "next/link";
import type { CSSProperties } from "react";
import { PART_NAMES, WEIGHTS, type PartKey } from "@/lib/score";

const WHY: Record<PartKey, string> = {
  ratings: "From Google Play and the App Store. A few perfect votes can't beat a million good ones.",
  use: "Downloads, website visits and Mac installs.",
  price: "Free apps get the most.",
  devices: "More places it works, more points.",
};

/** The four parts of a score, each as wide as the points it can give. */
export const Weights = () => (
  <section className="weights">
    <div className="head-row"><h2>How every score is made</h2><Link className="btn quiet" href="/how-we-rank" prefetch={false}>How we rank</Link></div>
    <ul>{(Object.keys(WEIGHTS) as PartKey[]).map((key) => <li key={key} style={{ "--part": WEIGHTS[key] } as CSSProperties}><b>{WEIGHTS[key]}</b><strong>{PART_NAMES[key]}</strong><p>{WHY[key]}</p></li>)}</ul>
  </section>
);
