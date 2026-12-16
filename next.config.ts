import type { NextConfig } from "next";

// Cache Components is off on purpose: lists are cached with unstable_cache,
// which survives restarts and keeps serving the last good data if an API fails.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/art/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] }],
};

export default nextConfig;
