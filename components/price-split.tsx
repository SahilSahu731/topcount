import type { Price } from "@/lib/tools";

const PRICES: [Price, string][] = [["Free", "free"], ["Free plan", "plan"], ["Paid", "paid"]];
export const countPrice = (tools: { price: Price }[], p: Price) => tools.filter((t) => t.price === p).length;

export const PriceKey = () => <p className="key">{PRICES.map(([p, c]) => <span key={p}><i className={c} />{p}</span>)}</p>;

/** How many tools are free, have a free plan or are paid, as one split bar. */
export const PriceBar = ({ tools, name }: { tools: { price: Price }[]; name: string }) => (
  <span className="stackbar">{PRICES.map(([p, c]) => { const n = countPrice(tools, p); return n > 0 && <span key={p} className={c} style={{ flexGrow: n }} title={`${name}: ${n} ${p.toLowerCase()}`}>{n}</span>; })}</span>
);
