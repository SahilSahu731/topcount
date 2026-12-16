import { SITE_NAME, SITE_URL } from "@/lib/site";

/** Structured data for search engines. "<" is escaped so list names cannot close the script. */
export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />
);

/** Where a page sits on the site, as [name, path] steps after the home page. */
export const Trail = ({ steps }: { steps: [name: string, path: string][] }) => (
  <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [[SITE_NAME, ""], ...steps].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })) }} />
);
