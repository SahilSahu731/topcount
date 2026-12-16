import { flushSync } from "react-dom";

const running = new WeakMap<Element, ViewTransition>();

/** Makes a change and lets every card inside `box` glide from its old place to its new one. */
export async function glide(box: HTMLElement | null, change: () => void, after?: () => void) {
  const apply = () => { flushSync(change); after?.(); };
  if (!box || !document.startViewTransition || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  box.dataset.gliding = "";
  const move = document.startViewTransition(apply);
  running.set(box, move);
  move.ready.catch(() => {}); // a newer move replaced this one
  await move.finished.catch(() => {});
  if (running.get(box) === move) delete box.dataset.gliding;
}
