// When each page's main content last changed in a meaningful way (YYYY-MM-DD).
//
// Drives the sitemap's <lastmod> and the `dateModified` in each page's structured data.
// Google only trusts these dates if they are consistently accurate, and its spam guidance warns
// against changing dates to look fresh. So:
//   • Bump a page's date when you change its main content, its structured data or its links.
//   • Don't bump it for typo fixes, styling, the header/footer, or "to look fresh".
// Never compute these from the build date: every deploy would claim every page just changed.
// Blog posts don't belong here; they use `date` / `updated` in the blog data.
import { articles } from "./blog-data";

/** Exact paths. Checked before the page families below. */
const PAGES: Record<string, string> = {
  "/": "2026-12-10",
  "/services": "2026-12-10",
  "/services/graphic-design": "2026-12-10",
  "/about": "2026-12-09",
  "/about/hunain-qureshi": "2026-12-10",
  "/portfolio": "2026-10-29",
  "/contact": "2026-10-30",
  "/careers": "2026-10-30",
  "/pricing": "2026-12-10",
  "/website-cost-calculator": "2026-11-25",
  "/seo-audit": "2026-12-15",
  "/review": "2026-11-25",
  "/privacy-policy": "2026-12-15",
  "/terms-of-service": "2026-11-01",
  "/print": "2026-12-10",
};

/** Page families that share one data file and layout. First match wins. */
const FAMILIES: [RegExp, string][] = [
  [/^\/services\//, "2026-11-25"],
  [/^\/print\//, "2026-12-10"],
  [/^\/houston-/, "2026-12-09"],
  [/^\/industry\//, "2026-12-09"],
  [/^\/start\//, "2026-11-25"],
  [/^\/portfolio\//, "2026-11-01"],
];

/** Fallback for a page not listed above. Add new pages explicitly rather than relying on it. */
const FALLBACK = "2026-11-01";

const articleDate = (a: { date: string; updated?: string }) => a.updated ?? a.date;

/** Last meaningful update of the page at `path` (a site path such as "/pricing"). */
export function pageUpdated(path: string): string {
  const clean = path.replace(/[?#].*$/, "").replace(/(.)\/$/, "$1") || "/";
  const post = articles.find((a) => `/blog/${a.slug}` === clean);
  if (post) return articleDate(post);
  // The blog index changes whenever a post is published or updated
  if (clean === "/blog") return articles.map(articleDate).sort().at(-1) ?? FALLBACK;
  return PAGES[clean] ?? FAMILIES.find(([re]) => re.test(clean))?.[1] ?? FALLBACK;
}
