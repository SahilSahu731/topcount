import { inflateRawSync } from "node:zlib";
import { USER_AGENT } from "./http";

/** World popularity ranks for these domains, from Tranco's daily list of one million sites. */
export async function siteRanks(domains: string[]): Promise<Record<string, number>> {
  const res = await fetch("https://tranco-list.eu/top-1m.csv.zip", { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(60_000), cache: "no-store" });
  if (!res.ok) throw new Error(`tranco-list.eu answered ${res.status}`);
  const wanted = new Set(domains);
  const ranks: Record<string, number> = {};
  for (const line of unzipOnly(Buffer.from(await res.arrayBuffer())).split("\n")) {
    const comma = line.indexOf(",");
    const domain = line.slice(comma + 1).trim();
    if (wanted.has(domain)) ranks[domain] = Number(line.slice(0, comma));
  }
  return ranks;
}

/** Text of the first file in a zip. Sizes are read from the directory at the end, where they are always filled in. */
function unzipOnly(zip: Buffer): string {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (end < 0) throw new Error("tranco-list.eu did not send a zip");
  const entry = zip.readUInt32LE(end + 16);
  const local = zip.readUInt32LE(entry + 42);
  const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
  const data = zip.subarray(start, start + zip.readUInt32LE(entry + 20));
  return (zip.readUInt16LE(entry + 10) === 0 ? data : inflateRawSync(data)).toString("utf8");
}
