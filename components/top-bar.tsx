"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CategoryId } from "@/lib/lists";
import type { Answer } from "@/lib/answers";
import { Avatar } from "./thumb";
import { Logo } from "./logo";
import { Logos, SubjectIcon } from "./menu-bits";
import { Coffee, Star } from "./star";
import { useThumb } from "./segments";
import { SearchButton, SearchWindow, type StartGroup } from "./search-box";
import type { Entry } from "@/lib/search";

type Open = "tools" | "swaps" | "pairs" | "world";
export type Subject = { id: CategoryId; title: string; href: string };
export type Side = { free: number; pairs: number; kits: { href: string; name: string; sites: string[] }[]; topics: { href: string; name: string }[] };
export type Asked = { slug: string; question: string; subject: CategoryId };

const OPEN_AFTER = 70;
const CLOSE_AFTER = 240;

const Icon = ({ d }: { d: string }) => <svg className="line-icon" width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function TopBar({ start, areas, swaps, pairs, side, subjects, questions }: { start: StartGroup[]; areas: { title: string; jobs: Entry[] }[]; swaps: Entry[]; pairs: Entry[]; side: Side; subjects: Subject[]; questions: Asked[] }) {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Open | "all" | null>(null);
  const [over, setOver] = useState<Open | "free" | "find" | null>(null);
  const [scrolled, setScrolled] = useState(false);
  // The home page has its own search field, so the bar's one waits until that has scrolled away.
  const [pastSearch, setPastSearch] = useState(false);
  // Some pages open dark. The bar matches while it is over that part; data-night says how much of the block is dark.
  const [night, setNight] = useState(path === "/" || path === "/rankings");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asked = useRef(false);
  const home = path === "/";
  const close = () => { clearTimeout(timer.current); setOpen(null); };
  const toggle = (what: typeof open) => { clearTimeout(timer.current); setOpen(open === what ? null : what); };
  const soon = (what: typeof open, wait: number) => { clearTimeout(timer.current); timer.current = setTimeout(setOpen, wait, what); };

  /** Fetches the answers the first time someone comes near the menus. */
  const ask = () => {
    if (asked.current) return;
    asked.current = true;
    fetch("/api/answers").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then(setAnswers).catch(() => { asked.current = false; });
  };

  useEffect(() => {
    const outside = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(null); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    const scroll = () => setScrolled(window.scrollY > 24);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { window.removeEventListener("scroll", scroll); document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, []);

  useEffect(() => {
    const field = home ? document.querySelector(".hero-search") : null;
    if (!field) return;
    const watch = new IntersectionObserver(([e]) => setPastSearch(!e.isIntersecting), { rootMargin: "-70px 0px 0px" });
    watch.observe(field);
    return () => watch.disconnect();
  }, [home]);

  useEffect(() => {
    const picture = document.querySelector<HTMLElement>("[data-night]");
    const look = () => {
      const place = picture?.getBoundingClientRect();
      setNight(!!place && place.top + place.height * Number(picture!.dataset.night) > 50);
    };
    look();
    if (!picture) return;
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, [path]);

  const here: Open | "free" | "find" | undefined = path === "/free" ? "free" : path === "/find" ? "find"
    : path.startsWith("/alternatives") ? "swaps"
    : path.startsWith("/compare") ? "pairs"
    : path === "/" ? undefined : /^\/(best|tool)\//.test(path) ? "tools"
    : /^\/(how|kits|next)/.test(path) ? undefined : "world";
  // The soft highlight follows the mouse or the open menu. The current section is marked by itself.
  const lit = over ?? (open && open !== "all" ? open : undefined);
  const links = useThumb<HTMLElement>(lit);
  const tab = (what: Open, label: string) => (
    <button type="button" data-on={lit === what} data-here={here === what} aria-expanded={open === what} aria-controls={`menu-${what}`}
      onPointerEnter={(e) => { setOver(what); if (e.pointerType === "mouse") soon(what, open ? 0 : OPEN_AFTER); }}
      // A mouse has already opened it by hovering, so its click must not close it again.
      onClick={(e) => (e.detail > 0 && matchMedia("(hover: hover)").matches ? (clearTimeout(timer.current), setOpen(what)) : toggle(what))}>
      {label}<svg className="line-icon" width="11" height="7" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg>
    </button>
  );
  const picks = (id: Open, entries: Entry[], name: (e: Entry) => string, more: ReactNode) => (
    <div className="menu" id={`menu-${id}`}>
      <ul className="menu-grid">{entries.map((e) => <li key={e.href}><Link href={e.href} prefetch={false}><Logos sites={e.sites} /><span><strong>{name(e)}</strong><small>{e.hint}</small></span></Link></li>)}</ul>
      <div className="menu-side">{more}</div>
    </div>
  );
  // The menus stay in the page so they can ease in and out. Phones show tools and world rankings together.
  return (
    <header className="bar" ref={bar} data-open={open ?? undefined} data-scrolled={scrolled || undefined} data-dark={night || undefined} onFocus={ask}
      onPointerEnter={() => { ask(); }} onPointerLeave={(e) => { if (e.pointerType === "mouse" && open !== "all") soon(null, CLOSE_AFTER); }}>
      <div className="bar-in">
        <Link href="/" prefetch={false} className="logo" onClick={close}><Logo size={28} />TopCount</Link>
        <nav className="bar-links" aria-label="Main" ref={links} onPointerLeave={() => setOver(null)}>
          <Link href="/find" prefetch={false} data-on={lit === "find"} data-here={here === "find"} onPointerEnter={() => { setOver("find"); soon(null, CLOSE_AFTER); }} onClick={close}>Find my app</Link>
          {tab("tools", "Best tools")}{tab("swaps", "Alternatives")}{tab("pairs", "Compare")}
          <Link href="/free" prefetch={false} data-on={lit === "free"} data-here={here === "free"} onPointerEnter={() => { setOver("free"); soon(null, CLOSE_AFTER); }} onClick={close}>Free apps</Link>
          {tab("world", "World rankings")}
        </nav>
        <div className="bar-end"><Star className="bar-star" /><Coffee className="bar-star bar-coffee" /><div className="seek-box" data-away={(home && !pastSearch) || undefined}><SearchButton className="seek">Search</SearchButton></div></div>
      </div>
      <div className="menus" onPointerEnter={() => clearTimeout(timer.current)} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
        <div className="menu" id="menu-tools">
          <div className="menu-areas">
            {areas.map((area) => (
              <div key={area.title}>
                <h3>{area.title}</h3>
                <ul>{area.jobs.map((j) => <li key={j.href}><Link href={j.href} prefetch={false}><Logos sites={j.sites.slice(0, 1)} /><strong>{j.label}</strong></Link></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="menu-side">
            <h3>Not sure which one?</h3>
            <p>Three questions, one clear answer.</p>
            <Link className="menu-go" href="/find" prefetch={false}>Find my app</Link>
            <ul className="menu-kits">{side.kits.map((k) => <li key={k.href}><Link href={k.href} prefetch={false}><strong>{k.name} kit</strong><Logos sites={k.sites} /></Link></li>)}</ul>
            <p className="menu-more">{side.topics.map((t) => <Link key={t.href} href={t.href} prefetch={false}>{t.name}</Link>)}<Link href="/how-we-rank" prefetch={false}>How we rank</Link></p>
          </div>
        </div>
        {picks("swaps", swaps, (e) => e.label.replace(/ alternatives$/, ""), <>
          <b className="menu-big">{side.free}</b>
          <h3>apps that cost nothing</h3>
          <p>No trials, and no free plans with tight limits.</p>
          <Link className="menu-go" href="/free" prefetch={false}>Best free apps</Link>
          <p className="menu-more"><Link href="/alternatives" prefetch={false}>All alternatives</Link></p>
        </>)}
        {picks("pairs", pairs, (e) => e.label, <>
          <b className="menu-big">vs</b>
          <h3>Choose any two</h3>
          <p>{side.pairs} matchups are ready, or make your own.</p>
          <Link className="menu-go" href="/compare" prefetch={false}>Compare any two</Link>
        </>)}
        <div className="menu" id="menu-world">
          <ul className="menu-grid">
            {questions.map(({ slug, question, subject }) => {
              const answer = answers.find((a) => a.slug === slug);
              return (
                <li key={slug}><Link href={`/${slug}`} prefetch={false}>
                  {answer && (answer.image || answer.flag) ? <Avatar item={{ ...answer, value: 0 }} /> : <SubjectIcon id={subject} />}
                  <span><small>{question}</small><strong>{answer ? answer.name : "See the answer"}{answer && <b>{answer.display}</b>}</strong></span>
                </Link></li>
              );
            })}
          </ul>
          <div className="menu-side">
            <h3>Explore by subject</h3>
            <ul className="menu-subjects">{subjects.map((s) => <li key={s.id}><Link href={s.href} prefetch={false}><SubjectIcon id={s.id} /><strong>{s.title}</strong></Link></li>)}</ul>
            <Link className="menu-go" href="/rankings" prefetch={false}>All world rankings</Link>
          </div>
        </div>
      </div>
      <nav className="dock" aria-label="Quick links">
        <Link href="/" prefetch={false} data-on={path === "/" && !open} onClick={close}><Icon d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />Home</Link>
        <button type="button" data-on={open === "all"} aria-expanded={open === "all"} onClick={() => { ask(); toggle("all"); }}><Icon d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />Categories</button>
        <Link href="/alternatives" prefetch={false} data-on={path.startsWith("/alternatives") && !open} onClick={close}><Icon d="M4 8h14l-4-4M20 16H6l4 4" />Alternatives</Link>
        <Link href="/rankings" prefetch={false} data-on={path.startsWith("/rankings") && !open} onClick={close}><Icon d="M4 20v-7h4v7M10 20V5h4v15M16 20V10h4v10" />World</Link>
      </nav>
      <SearchWindow start={start} />
    </header>
  );
}
