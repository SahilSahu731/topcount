import { getLive } from "@/lib/live";

export const dynamic = "force-dynamic";

export const GET = async () => Response.json(await getLive(8000));
