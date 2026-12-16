import { Trail } from "@/components/json-ld";
import { KitCards } from "@/components/kit-cards";
import { Page } from "@/components/page";
import { jobCards } from "@/lib/job-cards";
import { pageMeta } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const metadata = pageMeta({
  title: "Ready-made app kits for students, creators and work", path: "/kits", share: true,
  description: "Whole sets of free apps that cover everything: for students, YouTubers, freelancers and new laptops. Each app is chosen by score, never by payment.",
});

export default async function Kits() {
  return (
    <Page>
      <Trail steps={[["Kits", "/kits"]]} />
      <header className="page-head mid"><h1>Ready-made kits</h1><p>Everything you need in one go. We choose what each kit covers, and the score chooses the apps.</p></header>
      <KitCards jobs={jobCards(await toolStats())} />
    </Page>
  );
}
