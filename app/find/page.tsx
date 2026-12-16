import { Guide } from "@/components/guide";
import { Trail } from "@/components/json-ld";
import { KitCards } from "@/components/kit-cards";
import { Page } from "@/components/page";
import { GUIDE_AREAS, jobCards } from "@/lib/job-cards";
import { pageMeta } from "@/lib/site";
import { toolStats } from "@/lib/tool-stats";

// Built once and served from the cache, then refreshed in the background.
export const revalidate = 600;
export const metadata = pageMeta({
  title: "Find your next best app in three questions", path: "/find", share: true,
  description: "Say what you want to do, where you'll use it and what you'd pay. Get one clear answer, chosen by score, with two good backups.",
});

export default async function Find() {
  const jobs = jobCards(await toolStats());
  return (
    <Page>
      <Trail steps={[["Find your next best app", "/find"]]} />
      <Guide jobs={jobs} areas={GUIDE_AREAS} heading="h1" keep />
      <section><div className="head-row"><h2>Or take a whole kit</h2></div><KitCards jobs={jobs} /></section>
    </Page>
  );
}
