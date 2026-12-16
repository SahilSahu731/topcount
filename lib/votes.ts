import "server-only";
import { createClient, type Client } from "@libsql/client";
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { ENOUGH, type Tally } from "./topics";

// One vote per visitor for each choice. A visitor is a random cookie, stored only as a hash.
// Network addresses are kept for a day at most and scrambled with a secret key, to slow down repeat voting.
const HOUR = 3600_000;
const DAY = 24 * HOUR;
/** New votes one network may send. Homes, colleges and phone networks share an address, so there is room for many people. */
const PER_HOUR = 120;
const PER_CHOICE_DAY = 25;

const TABLES = [
  "CREATE TABLE IF NOT EXISTS votes (topic TEXT NOT NULL, choice TEXT NOT NULL, voter TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (topic, choice, voter))",
  "CREATE TABLE IF NOT EXISTS recent (net TEXT NOT NULL, choice TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS recent_net ON recent (net, at)",
  "CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)",
];

type Store = { db: Client; key: string };
let opening: Promise<Store> | undefined;

async function connect(): Promise<Store> {
  const url = process.env.VOTES_DATABASE_URL || "file:data/votes.db";
  if (url.startsWith("file:data/")) mkdirSync("data", { recursive: true });
  const db = createClient({ url, authToken: process.env.VOTES_DATABASE_TOKEN || undefined });
  if (url.startsWith("file:")) await db.execute("PRAGMA busy_timeout = 4000");
  await db.batch(TABLES, "write");
  await db.execute({ sql: "INSERT OR IGNORE INTO settings VALUES ('key', ?)", args: [randomBytes(32).toString("hex")] });
  const { rows } = await db.execute("SELECT value FROM settings WHERE name = 'key'");
  return { db, key: String(rows[0].value) };
}
const store = () => (opening ??= connect().catch((error) => { opening = undefined; throw error; }));

const hash = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 32);

/** The counts for one topic, and what this visitor picked. */
export async function tally(topic: string, voter?: string): Promise<Tally> {
  const { db } = await store();
  const [all, own] = await Promise.all([
    db.execute({ sql: "SELECT choice, COUNT(*) AS n FROM votes WHERE topic = ? GROUP BY choice", args: [topic] }),
    voter ? db.execute({ sql: "SELECT choice FROM votes WHERE topic = ? AND voter = ?", args: [topic, hash(voter)] }) : null,
  ]);
  const counts = Object.fromEntries(all.rows.map((r) => [String(r.choice), Number(r.n)]));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return { counts: total >= ENOUGH ? counts : null, mine: own ? own.rows.map((r) => String(r.choice)) : [] };
}

/** Adds a vote, or takes the visitor's own one back. Returns false when their network has sent too many. */
export async function vote({ topic, choice, voter, address, on }: { topic: string; choice: string; voter: string; address: string; on: boolean }): Promise<boolean> {
  const { db, key } = await store();
  const who = hash(voter);
  if (!on) {
    await db.execute({ sql: "DELETE FROM votes WHERE topic = ? AND choice = ? AND voter = ?", args: [topic, choice, who] });
    return true;
  }
  const now = Date.now();
  const net = hash(`${key} ${address}`);
  const spot = `${topic}/${choice}`;
  await db.execute({ sql: "DELETE FROM recent WHERE at < ?", args: [now - DAY] });
  const { rows } = await db.execute({
    sql: "SELECT COALESCE(SUM(at > ?), 0) AS hour, COALESCE(SUM(choice = ?), 0) AS same FROM recent WHERE net = ?", args: [now - HOUR, spot, net],
  });
  if (Number(rows[0].hour) >= PER_HOUR || Number(rows[0].same) >= PER_CHOICE_DAY) return false;
  await db.batch([
    { sql: "INSERT OR IGNORE INTO votes VALUES (?, ?, ?, ?)", args: [topic, choice, who, now] },
    { sql: "INSERT INTO recent VALUES (?, ?, ?)", args: [net, spot, now] },
  ], "write");
  return true;
}
