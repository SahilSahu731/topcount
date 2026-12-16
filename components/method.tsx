import Link from "next/link";
import { day } from "@/lib/day";
import type { Stats } from "@/lib/tool-stats";
import { CHECKED } from "@/lib/tools";

/** Says where every number on the tool pages comes from. */
export function Method({ stats }: { stats: Stats }) {
  return (
    <section className="method">
      <h2>Where the numbers come from</h2>
      <div>
        <div><h3>Ratings</h3><p>US ratings from <a href="https://play.google.com/store/apps" target="_blank" rel="noreferrer">Google Play</a> and the <a href="https://www.apple.com/app-store/" target="_blank" rel="noreferrer">App Store</a>. They judge the phone or tablet app, which can differ from the computer version.</p></div>
        <div><h3>Phones</h3><p>Total downloads on Google Play. They build up over years, so older apps and apps that come with the phone have a head start.</p></div>
        <div><h3>Web</h3><p>The <a href="https://tranco-list.eu/" target="_blank" rel="noreferrer">Tranco</a> daily ranking of one million websites. Tools that share a website with other products are left out.</p></div>
        <div><h3>Mac</h3><p>New installs{stats.mac && ` from ${day(stats.mac.from)} to ${day(stats.mac.to)}`} through <a href="https://formulae.brew.sh/analytics/" target="_blank" rel="noreferrer">Homebrew</a>, an installer popular with developers.</p></div>
      </div>
      <p>No fair public source counts Windows installs. We last checked prices and platforms on {day(CHECKED)}. They change often, so look at the tool&apos;s own site before you buy. <Link href="/how-we-rank" prefetch={false}>How we rank</Link></p>
    </section>
  );
}
