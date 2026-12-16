import type { ReactNode } from "react";
import { Film } from "./film";

/** A film of a mountain at dawn behind a page's heading. People who prefer less motion get the still picture. */
export const Summit = ({ children }: { children: ReactNode }) => (
  <header className="summit" data-night="1">
    {/* eslint-disable-next-line @next/next/no-img-element -- already the right size */}
    <img src="/art/summit.webp" alt="" fetchPriority="high" />
    <Film src="/art/summit.mp4" />
    <div>{children}</div>
  </header>
);
