import type { MetadataRoute } from "next";
import { ALTERNATIVES } from "@/lib/alternatives";
import { PAIRS, toolPath } from "@/lib/compare";
import { CATEGORIES, isLive, LISTS } from "@/lib/lists";
import { KITS } from "@/lib/kits";
import { SITE_URL } from "@/lib/site";
import { TOPICS } from "@/lib/topics";
import { JOBS } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...JOBS.map((j) => ({ url: `${SITE_URL}/best/${j.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    ...JOBS.flatMap((j) => j.tools.map((t) => ({ url: `${SITE_URL}${toolPath(t.name)}`, changeFrequency: "daily" as const, priority: 0.8 }))),
    { url: `${SITE_URL}/free`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/find`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/kits`, changeFrequency: "weekly", priority: 0.8 },
    ...KITS.map((k) => ({ url: `${SITE_URL}/kits/${k.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    ...TOPICS.map((t) => ({ url: `${SITE_URL}/next/${t.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${SITE_URL}/compare`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/alternatives`, changeFrequency: "weekly", priority: 0.8 },
    ...ALTERNATIVES.map((s) => ({ url: `${SITE_URL}/alternatives/${s.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    { url: `${SITE_URL}/how-we-rank`, changeFrequency: "monthly", priority: 0.4 },
    ...PAIRS.map((p) => ({ url: `${SITE_URL}/compare/${p.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${SITE_URL}/rankings`, changeFrequency: "always", priority: 0.8 },
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/rankings?c=${c.id}`, changeFrequency: "hourly" as const, priority: 0.8 })),
    ...LISTS.map((l) => ({ url: `${SITE_URL}/${l.slug}`, changeFrequency: isLive(l) ? ("hourly" as const) : ("daily" as const), priority: 0.7 })),
  ];
}
