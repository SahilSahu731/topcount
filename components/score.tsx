import type { CSSProperties } from "react";

/** The overall score as a number inside a ring that fills up. */
export const Score = ({ value, large = false }: { value: number; large?: boolean }) => (
  <span className={large ? "score large" : "score"} style={{ "--score": value } as CSSProperties} role="img" aria-label={`Score ${value} out of 100`}>
    <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" /><circle cx="20" cy="20" r="17" pathLength="100" /></svg>
    <b aria-hidden="true">{value}</b>
  </span>
);

export const Star = () => <svg className="star" width="15" height="15" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 1.5 2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" /></svg>;
