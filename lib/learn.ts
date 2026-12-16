import type { LearnItem } from "@/components/learn";
import { jobCards } from "./job-cards";
import { appsFor, STARTS } from "./starts";
import type { Stats } from "./tool-stats";
import type { Topic } from "./topics";

const APPS = 3;

/** Each choice with its first steps and the highest scored apps that help with it. */
export function learnItems(topic: Topic, stats: Stats): LearnItem[] {
  const jobs = jobCards(stats);
  return topic.choices.map((choice) => {
    const { goals, need, steps } = STARTS[topic.slug][choice.id];
    const apps = appsFor(topic.slug, choice.id);
    const tools = apps ? jobs.find((j) => j.slug === apps[0])?.tools.slice(0, APPS) ?? [] : [];
    return { choice, goals, need, steps, apps: apps && tools.length ? { job: apps[0], why: apps[1], tools: tools.map(({ name, site, score, price }) => ({ name, site, score, price })) } : undefined };
  });
}
