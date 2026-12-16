"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { toolPath } from "@/lib/compare";
import type { JobCard } from "./jobs-board";
import { Score, Star } from "./score";
import { ToolLogo } from "./tool-bits";

type Choice = { job: string; words: string; label: string; /** A picture in public/art. Without one the circle shows its category's winner. */ art?: string };
/** Every category on three rings, the inner one first: the words that finish the heading, and a short label. */
const RINGS: Choice[][] = [
  [
    { job: "ai-assistants", words: "chat with AI", label: "AI", art: "ai" },
    { job: "design", words: "design anything", label: "Design", art: "design" },
    { job: "music-streaming", words: "stream music", label: "Music", art: "music" },
    { job: "photo-editing", words: "edit photos", label: "Photos", art: "photo" },
    { job: "password-managers", words: "keep passwords safe", label: "Passwords", art: "lock" },
    { job: "coding", words: "write code", label: "Code", art: "code" },
    { job: "video-editing", words: "edit videos", label: "Video", art: "video" },
    { job: "note-taking", words: "take notes", label: "Notes", art: "notes" },
  ],
  [
    { job: "web-browsers", words: "browse the web", label: "Browsers" },
    { job: "messaging", words: "message friends", label: "Messaging" },
    { job: "email", words: "handle email", label: "Email" },
    { job: "fitness", words: "get fit", label: "Fitness" },
    { job: "cloud-storage", words: "store files", label: "Storage" },
    { job: "vpn", words: "browse privately", label: "VPNs" },
    { job: "ai-images", words: "make AI images", label: "AI images" },
    { job: "language-learning", words: "learn a language", label: "Languages" },
    { job: "maps", words: "find your way", label: "Maps" },
    { job: "office", words: "write documents", label: "Documents" },
  ],
  [
    { job: "to-do-and-productivity", words: "get things done", label: "To-do" },
    { job: "video-calls", words: "hold video calls", label: "Calls" },
    { job: "media-players", words: "play videos", label: "Players" },
    { job: "pdf-tools", words: "edit PDFs", label: "PDFs" },
    { job: "reading", words: "read books", label: "Books" },
    { job: "budgeting", words: "track money", label: "Money" },
    { job: "ai-coding", words: "code with AI", label: "AI coding" },
    { job: "writing", words: "write better", label: "Writing" },
    { job: "website-builders", words: "build a website", label: "Websites" },
    { job: "screen-recording", words: "record your screen", label: "Recording" },
    { job: "music-audio", words: "make music", label: "Audio" },
    { job: "3d-and-games", words: "make games", label: "3D and games" },
    { job: "remote-desktop", words: "control a far computer", label: "Remote" },
  ],
];
/** Long enough that a mouse passing over a circle does not change the tools. */
const REST = 90;
/** How long each category has its turn, and how long one stays after someone chose it. */
const TURN = 3000;
const CHOSEN = 8000;

/** The top three tools of one category, with all the others circling them on three rings. A new one takes its turn every few seconds; pointing at a circle or a tool holds everything still. */
export function Trio({ jobs }: { jobs: JobCard[] }) {
  const ready = RINGS.flatMap((ring, r) => ring.flatMap((c, i) => {
    const tools = jobs.find((j) => j.slug === c.job)?.tools ?? [];
    return tools.length >= 3 ? [{ ...c, tools, ring: r, angle: (i / ring.length) * 360 - 150 }] : [];
  }));
  const [picked, setPicked] = useState(ready[0]?.job);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const chosen = useRef(false);
  const section = useRef<HTMLElement>(null);
  const orbit = useRef<HTMLUListElement>(null);
  const choice = ready.find((c) => c.job === picked);

  useEffect(() => {
    if (!section.current) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    watch.observe(section.current);
    return () => { watch.disconnect(); clearTimeout(timer.current); };
  }, []);

  // Takes turns: the next circle that is on screen, since some are always out of view.
  useEffect(() => {
    const row = orbit.current, box = section.current;
    if (!seen || held || !row || !box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = chosen.current ? CHOSEN : TURN;
    chosen.current = false;
    const turn = setTimeout(() => {
      const circles = [...row.querySelectorAll("button")];
      const at = circles.findIndex((b) => b.dataset.job === picked);
      const frame = box.getBoundingClientRect();
      const inARow = getComputedStyle(row).display === "flex";
      const next = [...circles.slice(at + 1), ...circles.slice(0, at)].find((b) => {
        const place = b.getBoundingClientRect();
        return inARow || (place.left >= 0 && place.right <= innerWidth && place.top >= frame.top + 60 && place.bottom <= frame.bottom - 40);
      });
      if (next?.dataset.job) setPicked(next.dataset.job);
    }, wait);
    return () => clearTimeout(turn);
  }, [picked, seen, held]);

  // On small screens the circles are a row that scrolls to the current one.
  useEffect(() => {
    const row = orbit.current, on = row?.querySelector<HTMLElement>("[aria-pressed=true]")?.parentElement;
    if (row && on && getComputedStyle(row).display === "flex") row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }, [picked]);

  if (!choice) return null;
  const hold = { onPointerEnter: (e: PointerEvent) => { if (e.pointerType === "mouse") setHeld(true); }, onPointerLeave: () => setHeld(false) };
  return (
    <section className="trio" aria-label="Top three tools" ref={section} data-still={!seen || held || undefined}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setHeld(true); }} onBlur={() => setHeld(false)}>
      <svg className="trio-rings" viewBox="-800 -720 1600 1440" aria-hidden="true"><ellipse rx="505" ry="455" /><ellipse rx="640" ry="580" /><ellipse rx="780" ry="705" /></svg>
      <ul className="orbit" ref={orbit} {...hold}>
        {ready.map((c) => (
          <li key={c.job} className={`ring-${c.ring}`} style={{ "--at": `${c.angle}deg` } as CSSProperties}>
            <button type="button" data-job={c.job} aria-pressed={c === choice}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") timer.current = setTimeout(setPicked, REST, c.job); }}
              onPointerLeave={() => clearTimeout(timer.current)}
              onClick={() => { clearTimeout(timer.current); chosen.current = true; setPicked(c.job); }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already the right size */}
              <span className="disc">{c.art ? <img src={`/art/${c.art}.webp`} alt="" loading="lazy" /> : <ToolLogo site={c.tools[0].site} />}</span>
              {c.label}
            </button>
          </li>
        ))}
      </ul>
      <div className="trio-main">
        <h2>The top 3 tools to <span key={picked}>{choice.words}</span></h2>
        <ol key={picked} {...hold}>
          {choice.tools.slice(0, 3).map((t, i) => (
            <li key={t.name} style={{ "--i": i } as CSSProperties}>
              <Link href={toolPath(t.name)} prefetch={false}>
                <b className="rank">{i + 1}</b>
                <ToolLogo site={t.site} />
                <strong>{t.name}</strong>
                <small className="trio-note">{t.note}</small>
                <small className="trio-facts">{t.rating && <span><Star />{t.rating.toFixed(1)}</span>}<span>{t.price}</span></small>
                <Score value={t.score} large={!i} />
              </Link>
            </li>
          ))}
        </ol>
        <Link className="btn" href={`/best/${choice.job}`} prefetch={false}>{`See all ${choice.tools.length}`}</Link>
      </div>
    </section>
  );
}
