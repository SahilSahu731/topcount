import { ENTRIES } from "@/lib/entries";

export const dynamic = "force-static";

/** Everything the search window can find. Kept out of the pages so they stay small. */
export const GET = () => Response.json(ENTRIES, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
