import type { Choice } from "@/lib/topics";

/** What stands for a choice: its greeting, or a line drawing. */
export const ChoiceMark = ({ choice }: { choice: Choice }) => (
  <span className="mark" aria-hidden="true">
    {choice.word ? <span lang={choice.lang} dir="auto">{choice.word}</span> : <svg className="line-icon" viewBox="0 0 24 24"><path d={choice.icon} /></svg>}
  </span>
);
