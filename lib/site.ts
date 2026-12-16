import type { Metadata } from "next";

/** Public address of the site. Set SITE_URL once there is a domain; Vercel fills in its own. */
const address = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "http://localhost:3210";
export const SITE_URL = (/^https?:\/\//.test(address) ? address : `https://${address}`).replace(/\/+$/, "");

export const SITE_NAME = "TopCount";

/** Where people can star the project. */
export const REPO_URL = "https://github.com/SahilSahu731/topcount";

/** Where people can support the project with money. */
export const COFFEE_URL = "https://buymeacoffee.com/sahil_sahu";

/** The picture for pages that have none of their own. */
const SHARE = [{ url: "/opengraph-image", width: 1200, height: 630, alt: "TopCount: find the best tool for the job" }];

/** Titles, canonical address and share cards for one page. */
export function pageMeta({ title, description, path, absolute = false, share = false }: { title: string; description: string; path: string; absolute?: boolean; /** Uses the site's own picture, for pages without an opengraph-image file. */ share?: boolean }): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title, description, url: path, ...(share && { images: SHARE }) },
    twitter: { card: "summary_large_image", title, description, ...(share && { images: SHARE }) },
  };
}
