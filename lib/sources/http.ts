export const USER_AGENT = "TopCount/0.1 (ranking website)";

/** Fetches JSON. Passing `body` sends it as a POST request. */
export async function getJson<T>(url: string, headers: Record<string, string> = {}, body?: unknown): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        method: body ? "POST" : "GET",
        body: body ? JSON.stringify(body) : undefined,
        headers: {
          "user-agent": USER_AGENT,
          accept: "application/json",
          ...(body ? { "content-type": "application/json" } : {}),
          ...headers,
        },
        signal: AbortSignal.timeout(20_000),
        cache: "no-store",
      });
      // Only the host goes in the message: query strings can hold API keys.
      if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
      return (await res.json()) as T;
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}
