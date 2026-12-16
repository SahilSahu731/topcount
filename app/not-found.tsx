import Link from "next/link";
import { Banner } from "@/components/banner";
import { Logos } from "@/components/menu-bits";
import { Page } from "@/components/page";
import { JOBS } from "@/lib/tools";

export default function NotFound() {
  return (
    <Page>
      <Banner title="That page doesn’t exist"><p>It may have moved. Try one of these, or start from the home page.</p><Link className="btn" href="/">See all the tools</Link></Banner>
      <nav className="others" aria-label="Popular categories">{JOBS.slice(0, 8).map((j) => <Link key={j.slug} href={`/best/${j.slug}`} prefetch={false}><Logos sites={j.tools.slice(0, 3).map((t) => t.site)} /><strong>{j.title}</strong></Link>)}</nav>
    </Page>
  );
}
