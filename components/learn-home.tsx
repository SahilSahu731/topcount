"use client";

import Link from "next/link";
import { Learn, type LearnItem } from "./learn";

/** The skills on the home page. Voting happens on the page it leads to. */
export const LearnHome = ({ items, goals }: { items: LearnItem[]; goals: [string, string][] }) => (
  <Learn items={items} goals={goals} title="Your next best skill" line="Choose one and see how to start today." needs="You need" foot={() => <><Link className="btn" href="/next/skill" prefetch={false}>Most wanted skills</Link><Link className="btn dim" href="/next/language" prefetch={false}>Or a language</Link></>} />
);
