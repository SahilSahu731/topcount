"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { plain, prepare, search, type Entry, type Kind } from "@/lib/search";
import { logoUrl } from "@/lib/tools";
import { Logos, SubjectIcon } from "./menu-bits";
import { Pic } from "./pic";
import { Segments, useThumb } from "./segments";

/** Suggestions shown before anything is typed. */
export type StartGroup = { title: string; look: "tiles" | "rows" | "chips"; entries: Entry[] };

const TABS = [["All", "All"], ["Tools", "Tools"], ["Alternatives", "Alternatives"], ["Comparisons", "Comparisons"], ["World rankings", "World rankings"]] as const;
const ACTION: Record<Kind, string> = { Tools: "Open this tool", Alternatives: "See the alternatives", Categories: "See the ranking", Comparisons: "Compare them", Guides: "Open this", "World rankings": "See the top 10" };
const EVENT = "topcount-search";
const RECENT = "topcount-recent";

const recents = (): string[] => {
  try { return JSON.parse(localStorage.getItem(RECENT) ?? "[]"); } catch { return []; }
};

/** The list of everything on the site. It is fetched once, when someone first reaches for the search. */
let loading: Promise<ReturnType<typeof prepare>> | undefined;
const loadIndex = () => (loading ??= fetch("/search-index").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then(prepare).catch((error) => { loading = undefined; throw error; }));
const warmUp = () => void loadIndex().catch(() => {});

function Marked({ text, query }: { text: string; query: string }) {
  const word = plain(query).split(" ").find((w) => w.length > 1 && text.toLowerCase().includes(w));
  const at = word ? text.toLowerCase().indexOf(word) : -1;
  return !word || at < 0 ? text : <>{text.slice(0, at)}<mark>{text.slice(at, at + word.length)}</mark>{text.slice(at + word.length)}</>;
}

const Glass = () => <svg className="line-icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" /><path d="m13 13 5 5" /></svg>;

const Arrow = () => <svg className="line-icon" width="20" height="20" viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5" /></svg>;

function Ideas({ ideas }: { ideas: string[] }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setAt((n) => (n + 1) % ideas.length), 2600);
    return () => clearInterval(timer);
  }, [ideas.length]);
  return <span>I want to <b className="idea" key={at}>{ideas[at]}</b></span>;
}

/** Opens the search window, which lives in the top bar of every page. */
export const SearchButton = ({ className, children, ideas }: { className: string; children: string; /** Things to search for, shown one after another. */ ideas?: string[] }) => (
  <button type="button" className={className} aria-label={children} aria-haspopup="dialog" onPointerEnter={warmUp} onFocus={warmUp} onClick={() => window.dispatchEvent(new Event(EVENT))}><Glass />{ideas ? <Ideas ideas={ideas} /> : <span>{children}</span>}{ideas ? <i className="go" aria-hidden="true">Search<Arrow /></i> : <kbd aria-hidden="true">/</kbd>}</button>
);

export function SearchWindow({ start }: { start: StartGroup[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("All");
  const [at, setAt] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  const [index, setIndex] = useState<ReturnType<typeof prepare> | null>(null);
  const [failed, setFailed] = useState(false);

  const typed = query.trim().length > 0;
  const wanted = (e: Entry) => tab === "All" || e.kind === tab || (tab === "Tools" && e.kind === "Categories");
  const found = typed && index ? search(index, query, tab === "All" ? 4 : 30, wanted) : { entries: [] };
  const popular = start.slice(0, 1);
  const kinds = [...new Set(found.entries.map((e) => e.kind))];
  const groups: StartGroup[] = !typed ? [{ title: "Recent", look: "chips" as const, entries: recent.flatMap((h) => index?.find((e) => e.entry.href === h)?.entry ?? []) }, ...start]
    : found.nearest ? (found.entries.length ? [{ title: "Closest matches", look: "rows", entries: found.entries }] : popular)
    : kinds.map((k) => ({ title: k, look: "rows" as const, entries: found.entries.filter((e) => e.kind === k) }));
  const shown = groups.flatMap((g) => g.entries);
  const current = shown[at];
  const list = useThumb<HTMLDivElement>(`${at}|${query}|${tab}|${recent.length}`);

  useEffect(() => {
    const open = () => {
      if (dialog.current?.open) return;
      setQuery(""); setAt(-1); setTab("All"); setRecent(recents());
      setFailed(false);
      loadIndex().then(setIndex, () => setFailed(true));
      dialog.current?.showModal();
      input.current?.focus();
    };
    const slash = (e: globalThis.KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input, select, textarea");
      if ((e.key === "/" && !typing) || (e.key === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); open(); }
    };
    window.addEventListener(EVENT, open);
    document.addEventListener("keydown", slash);
    return () => { window.removeEventListener(EVENT, open); document.removeEventListener("keydown", slash); };
  }, []);

  const leave = (e: Entry) => {
    try { localStorage.setItem(RECENT, JSON.stringify([e.href, ...recents().filter((h) => h !== e.href)].slice(0, 5))); } catch { /* Private mode: nothing is remembered. */ }
    dialog.current?.close();
  };
  const keys = (e: KeyboardEvent) => {
    // Left and right belong to the text once there is some.
    const step = { ArrowDown: 1, ArrowUp: -1, ...(typed ? null : { ArrowRight: 1, ArrowLeft: -1 }) }[e.key];
    if (step && shown.length) {
      e.preventDefault();
      const to = at < 0 ? (step > 0 ? 0 : shown.length - 1) : (at + step + shown.length) % shown.length;
      setAt(to);
      document.getElementById(`hit-${to}`)?.scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && current) { e.preventDefault(); leave(current); router.push(current.href); }
  };

  return (
    <dialog ref={dialog} className="finder" aria-label="Search" onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="finder-in">
        <div className="finder-top">
          <Glass />
          <input ref={input} id="site-search" type="text" role="combobox" value={query} placeholder="Search tools, jobs or any question" aria-label="Search tools and rankings" autoComplete="off" spellCheck={false}
            aria-expanded="true" aria-controls="finder-list" aria-activedescendant={current ? `hit-${at}` : undefined} onChange={(e) => { setQuery(e.target.value); setAt(e.target.value.trim() ? 0 : -1); }} onKeyDown={keys} />
          {query && <button type="button" className="clear" onClick={() => { setQuery(""); setAt(-1); input.current?.focus(); }}>Clear</button>}
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}><span>esc</span><svg className="line-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14" /></svg></button>
        </div>
        {typed && <Segments label="Search in" options={TABS} value={tab} onChange={(t) => { setTab(t); setAt(0); input.current?.focus(); }} />}
        <div className="finder-body" data-typed={typed || undefined}>
          <div className="finder-list" id="finder-list" role="listbox" aria-label="Results" ref={list}>
            {typed && found.meant && <p className="meant" role="status">Showing results for <button type="button" onClick={() => { setQuery(found.meant!); setAt(0); input.current?.focus(); }}>{found.meant}</button></p>}
            {typed && found.nearest && <p className="meant" role="status">Nothing is called “{query.trim()}”. {found.entries.length ? "Did you mean one of these?" : "These are popular instead."}</p>}
            {typed && !index && <p className="meant" role="status">{failed ? "Search didn’t load. Check your connection, then open it again." : "Loading…"}</p>}
            {groups.map(({ title, look, entries: group }) => group.length > 0 && (
              <div key={title} role="group" aria-label={title} className={`group-${look}`}>
                <h2>{title}</h2>
                <div>{group.map((e) => {
                  const i = shown.indexOf(e);
                  return (
                    <Link key={e.kind + e.href} id={`hit-${i}`} role="option" aria-selected={i === at} data-on={i === at} tabIndex={-1} href={e.href} prefetch={false} onClick={() => leave(e)} onPointerMove={() => i !== at && setAt(i)}>
                      {e.subject ? <SubjectIcon id={e.subject} /> : <Logos sites={e.sites.slice(0, 2)} />}
                      <span><strong><Marked text={e.label} query={found.meant ?? query} /></strong><small>{e.hint}</small></span>
                    </Link>
                  );
                })}</div>
              </div>
            ))}
                      </div>
          {typed && current && (
            <div className="finder-look" key={current.kind + current.href}>
              {current.sites[0] && <span className="glow"><Pic src={logoUrl(current.sites[0])} /></span>}
              <div className="look-pics">{current.subject ? <SubjectIcon id={current.subject} /> : current.sites.map((s) => <span key={s}><Pic src={logoUrl(s)} /></span>)}</div>
              <h3>{current.label}</h3>
              <p>{current.note}</p>
              <Link className="btn" href={current.href} prefetch={false} onClick={() => leave(current)}>{ACTION[current.kind]}</Link>
            </div>
          )}
        </div>
        <p className="finder-foot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd>Move</span><span><kbd>↵</kbd>Open</span><span><kbd>esc</kbd>Close</span></p>
      </div>
    </dialog>
  );
}
