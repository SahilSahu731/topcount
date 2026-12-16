"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Choice } from "@/lib/compare";
import { Pick } from "./pick";

export function ComparePicker({ tools, start }: { tools: Choice[]; start?: [string, string] }) {
  const router = useRouter();
  const [a, setA] = useState(start?.[0] ?? tools[0].name);
  const [b, setB] = useState(start?.[1] ?? tools[1].name);
  const pages = tools.find((t) => t.name === a)!.pages;
  const options = tools.map(({ name, site }) => ({ value: name, label: name, site }));
  const go = (e: FormEvent) => {
    e.preventDefault();
    router.push(`/compare/${pages[b]}`);
  };
  return (
    <form className="compare-pick" onSubmit={go}>
      <Pick label="First tool" options={options} value={a} onChange={(v) => { if (v === b) setB(a); setA(v); }} />
      <i aria-hidden="true">vs</i>
      <Pick label="Second tool" options={options.filter((o) => o.value !== a)} value={b} onChange={setB} />
      <button type="submit" className="btn">Compare</button>
    </form>
  );
}
