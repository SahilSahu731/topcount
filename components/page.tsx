import { ViewTransition, type ReactNode } from "react";

/** The body of a page. Moving between pages fades one into the next. */
export const Page = ({ children }: { children: ReactNode }) => (
  <ViewTransition enter="page-in" exit="page-out" default="none"><main>{children}</main></ViewTransition>
);
