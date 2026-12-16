"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { because, BUDGETS, choose, costs, placeName, PLACES, worksOn, type Budget, type Place } from "@/lib/choose";
import { toolPath } from "@/lib/compare";
import { VERBS } from "@/lib/verbs";
import type { JobCard } from "./jobs-board";
import { Score } from "./score";
import { Segments } from "./segments";
import { ShareButton } from "./share-button";
import { ToolLogo } from "./tool-bits";

/** Logos shown while the choice narrows. */
const CROWD = 18;
const BACKUPS = 2;

type Area = { id: string; title: string; slugs: string[] };

/** Three questions on the left, one answer on the right. The answer is always the highest score that fits. */
export function Guide({ jobs, areas, heading: Heading = "h2", title = "Your next best app", keep = false }: { jobs: JobCard[]; areas: Area[]; heading?: "h1" | "h2"; title?: string; /** Keeps the answers in the page's address, so a result can be shared. */ keep?: boolean }) {
  const [area, setArea] = useState(areas[0].id);
  const [slug, setSlug] = useState<string | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const answer = useRef<HTMLDivElement>(null);

  const job = jobs.find((j) => j.slug === slug);
  const step = !job ? 0 : !place ? 1 : !budget ? 2 : 3;
  const query = job && place && budget ? `?do=${job.slug}&on=${place}&price=${budget}` : "";

  // Someone may arrive from a shared answer.
  useEffect(() => {
    if (!keep) return;
    const from = setTimeout(() => {
      const asked = new URLSearchParams(window.location.search);
      const found = jobs.find((j) => j.slug === asked.get("do") && j.tools.length);
      if (!found) return;
      setSlug(found.slug);
      setPlace(PLACES.find(([p]) => p === asked.get("on"))?.[0] ?? null);
      setBudget(BUDGETS.find(([b]) => b === asked.get("price"))?.[0] ?? null);
    }, 0);
    return () => clearTimeout(from);
  }, [jobs, keep]);

  const settle = (b: Budget) => {
    setBudget(b);
    if (keep) window.history.replaceState(null, "", `/find?do=${slug}&on=${place}&price=${b}`);
    // On a phone the answer sits below the questions.
    if (matchMedia("(max-width: 1000px)").matches) setTimeout(() => answer.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }), 60);
  };
  const back = (to: number) => {
    if (to < 1) setSlug(null);
    if (to < 2) setPlace(null);
    setBudget(null);
    if (keep) window.history.replaceState(null, "", "/find");
  };

  const open = jobs.filter((j) => j.tools.length);
  const pool = job?.tools ?? open.map((j) => j.tools[0]);
  const fitting = job ? pool.filter((t) => worksOn(t, place ?? "any") && costs(t, budget ?? "any")) : pool;
  const verdict = job && place && budget ? choose(job.tools, place, budget) : null;
  const best = verdict?.tools[0];
  const chosen = [job && VERBS[job.slug], place && PLACES.find(([p]) => p === place)![1], budget && BUDGETS.find(([b]) => b === budget)![1]];

  return (
    <section className="guide" aria-label="Find your next best app">
      <div className="guide-ask">
        <Heading>{title}</Heading>
        <p>Three quick questions, one clear answer.</p>
        <ol className="guide-trail" aria-label="Your answers">
          {["What for", "Where", "Price"].map((name, i) => (
            <li key={name} data-now={i === step || undefined}>{chosen[i] ? <button type="button" onClick={() => back(i)} aria-label={`Change ${name.toLowerCase()}: ${chosen[i]}`}>{chosen[i]}</button> : <span>{name}</span>}</li>
          ))}
        </ol>
        {step === 0 && (
          <div className="guide-step" key="job">
            <h3>What do you want to do?</h3>
            <Segments label="Area" options={areas.map((a) => [a.id, a.title] as const)} value={area} onChange={setArea} />
            <div className="guide-jobs">
              {areas.find((a) => a.id === area)!.slugs.flatMap((s) => open.find((j) => j.slug === s) ?? []).map((j, i) => (
                <button type="button" key={j.slug} style={{ "--i": i } as CSSProperties} onClick={() => setSlug(j.slug)}><ToolLogo site={j.tools[0].site} />{VERBS[j.slug]}</button>
              ))}
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="guide-step" key="place">
            <h3>Where will you use it?</h3>
            <div className="guide-picks">{PLACES.map(([p, label], i) => <button type="button" key={p} style={{ "--i": i } as CSSProperties} onClick={() => setPlace(p)}>{label}</button>)}</div>
          </div>
        )}
        {step === 2 && (
          <div className="guide-step" key="price">
            <h3>What about the price?</h3>
            <div className="guide-prices">{BUDGETS.map(([b, label, note], i) => <button type="button" key={b} style={{ "--i": i } as CSSProperties} onClick={() => settle(b)}><strong>{label}</strong><small>{note}</small></button>)}</div>
          </div>
        )}
        {step === 3 && job && (
          <div className="guide-step" key="done">
            <h3>That&apos;s your answer</h3>
            <p className="guide-said">Chosen by score from {job.tools.length} apps. Nobody can pay to be picked.</p>
            <div className="guide-end">
              <button type="button" className="btn" onClick={() => back(0)}>Find another</button>
              <ShareButton title={best ? `My next best app: ${best.name}` : "Your next best app"} path={`/find${query}`} />
            </div>
          </div>
        )}
      </div>
      <div className="guide-answer" ref={answer} aria-live="polite">
        {best && verdict && job && place ? (
          <div className="guide-best" key={query}>
            {verdict.gave && <p className="guide-gave">{verdict.gave === "price" ? `Nothing here is ${budget === "free" ? "completely free" : "free to start"} on ${placeName(place)}. This is the best one that works there.` : `We don't list one for ${placeName(place)} yet. This is the best on other devices.`}</p>}
            <div className="guide-win"><ToolLogo site={best.site} /><span><small>{VERBS[job.slug]}</small><strong>{best.name}</strong></span><Score value={best.score} /></div>
            <p>{best.note}</p>
            <ul>{because(best, verdict.gave === "place" ? "any" : place, verdict.tools.length).map((r) => <li key={r}><svg className="line-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.5 3.5L13 4.5" /></svg>{r}</li>)}</ul>
            <Link className="btn" href={toolPath(best.name)} prefetch={false}>{`See ${best.name}`}</Link>
            {verdict.tools.length > 1 && (
              <div className="guide-next"><small>Also good</small>
                {verdict.tools.slice(1, 1 + BACKUPS).map((t) => <Link key={t.name} href={toolPath(t.name)} prefetch={false}><ToolLogo site={t.site} /><strong>{t.name}</strong><b aria-label={`Score ${t.score} out of 100`}>{t.score}</b></Link>)}
              </div>
            )}
          </div>
        ) : (
          <div className="guide-crowd">
            <p><b key={job ? fitting.length : "all"}>{job ? fitting.length : open.reduce((n, j) => n + j.tools.length, 0)}</b><span>{job ? (fitting.length === 1 ? "app fits so far" : "apps fit so far") : "apps to choose from"}</span></p>
            <div aria-hidden="true">{pool.slice(0, CROWD).map((t) => <span key={t.name} data-out={!fitting.includes(t) || undefined}><ToolLogo site={t.site} /></span>)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
