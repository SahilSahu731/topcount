import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { findTopic } from "@/lib/topics";
import { tally, vote } from "@/lib/votes";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ topic: string }> };
const COOKIE = "voter";
const YEAR = 365 * 24 * 3600;
const no = (status: number, error: string) => Response.json({ error }, { status });
const isId = (v?: string) => v !== undefined && /^[0-9a-f-]{36}$/.test(v);

export async function GET(_: Request, { params }: Context) {
  const topic = findTopic((await params).topic);
  if (!topic) return no(404, "No such topic");
  try {
    const voter = (await cookies()).get(COOKIE)?.value;
    return Response.json(await tally(topic.slug, isId(voter) ? voter : undefined), { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("votes", error);
    return no(503, "Voting is closed right now");
  }
}

export async function POST(request: Request, { params }: Context) {
  const topic = findTopic((await params).topic);
  if (!topic) return no(404, "No such topic");
  // Votes only count from our own pages.
  const from = request.headers.get("sec-fetch-site");
  if ((from && from !== "same-origin") || !request.headers.get("content-type")?.startsWith("application/json")) return no(403, "Vote on the website");
  const body: unknown = await request.json().catch(() => null);
  const { choice, on } = (body ?? {}) as { choice?: unknown; on?: unknown };
  if (typeof on !== "boolean" || !topic.choices.some((c) => c.id === choice)) return no(400, "No such choice");
  try {
    const jar = await cookies();
    const known = jar.get(COOKIE)?.value;
    const voter = isId(known) ? known! : randomUUID();
    const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    if (!(await vote({ topic: topic.slug, choice: choice as string, voter, address, on }))) return no(429, "Too many votes from your network. Try again later.");
    if (voter !== known) jar.set(COOKIE, voter, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: YEAR, path: "/api/votes" });
    return Response.json(await tally(topic.slug, voter), { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("votes", error);
    return no(503, "Voting is closed right now");
  }
}
