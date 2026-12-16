import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import Link from "next/link";
import { Star } from "@/components/star";
import { TopBar } from "@/components/top-bar";
import { CATEGORIES, LISTS } from "@/lib/lists";
import { QUESTIONS } from "@/lib/questions";
import { AREAS, MENU_SIDE, PAIR_MENU, START, SUBJECTS, SWAP_MENU } from "@/lib/entries";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { JOBS } from "@/lib/tools";
import { TOPICS } from "@/lib/topics";
import { sentence } from "@/lib/tiles";
import "./globals.css";
import "./pages.css";
import "./next.css";
import "./menus.css";

const instrument = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  // Google Search Console gives this code when you add the site there.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport: Viewport = { themeColor: "#f7f1e4" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={instrument.variable}>
      <body>
        {/* Most app icons come from these two hosts. */}
        <link rel="preconnect" href="https://is1-ssl.mzstatic.com" />
        <link rel="preconnect" href="https://t1.gstatic.com" />
        {/* Keeps only the coloured parts of a logo, so black and white ones don't cast a grey light. */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id="colour" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" values="0 1 0 0 0  0 0 1 0 0  1 0 0 0 0  0 0 0 1 0" result="turned" />
            <feBlend in="SourceGraphic" in2="turned" mode="difference" result="gap" />
            <feColorMatrix in="gap" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 1.6 1.6 0 -0.2" result="mask" />
            <feComposite in="SourceGraphic" in2="mask" operator="in" />
          </filter>
        </svg>
        <TopBar start={START} areas={AREAS} swaps={SWAP_MENU} pairs={PAIR_MENU} side={MENU_SIDE} subjects={SUBJECTS} questions={QUESTIONS.slice(0, 12).map(({ slug, question, list }) => ({ slug, question, subject: list.category }))} />
        {children}
        <footer className="site-foot">
          <div className="support"><p><strong>Like TopCount?</strong> Support it with a star. It&apos;s free and helps more people find it.</p><Star className="btn" /></div>
          <nav aria-label="All pages">
            <div>
              <h2><Link href="/" prefetch={false}>Best tools</Link></h2>
              <ul>{JOBS.map((j) => <li key={j.slug}><Link href={`/best/${j.slug}`} prefetch={false}>{j.title}</Link></li>)}</ul>
            </div>
            {CATEGORIES.map((c) => (
              <div key={c.id}>
                <h2><Link href={`/rankings?c=${c.id}`} prefetch={false}>{c.name}</Link></h2>
                <ul>{LISTS.filter((l) => l.category === c.id).map((l) => <li key={l.slug}><Link href={`/${l.slug}`} prefetch={false}>{sentence(l.title)}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
          <p className="foot-links"><Link href="/find" prefetch={false}>Find your next best app</Link><Link href="/kits" prefetch={false}>App kits</Link>{TOPICS.map((t) => <Link key={t.slug} href={`/next/${t.slug}`} prefetch={false}>{`Next best ${t.thing}`}</Link>)}<Link href="/free" prefetch={false}>Best free apps</Link><Link href="/compare" prefetch={false}>All comparisons</Link><Link href="/alternatives" prefetch={false}>All alternatives</Link><Link href="/how-we-rank" prefetch={false}>How we rank</Link></p>
          <p>Every ranking names its source. Product names, logos, posters and cover art belong to their owners. Other photos are from Wikimedia Commons, with author and licence linked on each list page.</p>
        </footer>
      </body>
    </html>
  );
}
