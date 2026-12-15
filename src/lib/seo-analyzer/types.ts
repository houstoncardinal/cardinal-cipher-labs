// SEO analyzer: data shapes shared by the Firecrawl client, the page parser, the analysis engine
// and the /admin/seo-analyzer page.
import type { SpeedResult } from "@/lib/search-intel/types";

export type FirecrawlStatus = {
  configured: boolean;
  source?: "env" | "saved";
  hint?: string;
  credits?: { remaining: number | null; plan: number | null; periodEnd: string | null } | null;
  error?: string | null;
};

/** Plain-HTTP checks made by the server (what non-rendering crawlers see). */
export type Probe = {
  origin: string;
  robots: { status: number; text: string; declaredSitemaps: string[] };
  sitemap: { url: string; status: number; valid: boolean; index: boolean; count: number; sample: string[]; newestLastmod: string | null; withLastmod: number };
  llms: { status: number; present: boolean };
  home: { status: number; finalUrl: string; ms: number; error?: string; headers: Record<string, string>; html: string };
  http: { status: number; location: string | null };
  altHost: { host: string; status: number; location: string | null };
  notFound: { status: number };
};

export type RawPage = { url: string; sourceURL: string; statusCode: number; error: string | null; contentType: string | null; html: string; htmlBytes: number; links: string[] };

export type PageRole = "site" | "competitor";

export type PageFacts = {
  url: string;
  requestedUrl: string;
  role: PageRole;
  status: number;
  error: string | null;
  isHtml: boolean;
  title: string | null;
  description: string | null;
  canonicals: string[];
  robots: string | null;
  noindex: boolean;
  nofollow: boolean;
  lang: string | null;
  viewport: string | null;
  charset: boolean;
  h1: string[];
  headings: { level: number; text: string }[];
  headingSkips: number;
  words: number;
  text: string;
  firstWords: string;
  readability: number | null;
  internalLinks: { href: string; text: string; nofollow: boolean }[];
  externalLinks: { href: string; nofollow: boolean }[];
  emptyAnchors: number;
  genericAnchors: string[];
  images: { total: number; missingAlt: string[]; noDimensions: number; lazy: number; modern: number; legacy: number };
  schema: { types: string[]; blocks: number; invalid: number; nodes: Record<string, unknown>[] };
  og: { title: string | null; description: string | null; image: string | null; type: string | null };
  twitterCard: string | null;
  hreflang: { lang: string; href: string }[];
  mixedContent: string[];
  scripts: { external: number; inlineBytes: number; blockingInHead: number };
  stylesheets: number;
  htmlBytes: number;
  hasTel: boolean;
  hasEmail: boolean;
  hasMap: boolean;
  author: string | null;
  depth: number;
  textHash: string;
};

export type Severity = "critical" | "high" | "medium" | "low";
export type CategoryId = "indexing" | "onpage" | "content" | "links" | "schema" | "performance" | "ai" | "media" | "trust" | "social";

export type Issue = {
  id: string;
  category: CategoryId;
  severity: Severity;
  title: string;
  why: string;
  fix: string;
  /** Affected URLs (page-level checks) */
  pages: string[];
  /** Pages the check ran on, for "x of y" */
  of?: number;
  /** Extra specifics (duplicate groups, blocked bots…) */
  detail?: string[];
};
export type Pass = { id: string; category: CategoryId; title: string };

export type PageSummary = {
  url: string;
  status: number;
  title: string | null;
  description: string | null;
  canonical: string | null;
  noindex: boolean;
  h1: string[];
  headings: { level: number; text: string }[];
  words: number;
  readability: number | null;
  internal: number;
  inbound: number;
  external: number;
  images: number;
  missingAlt: number;
  schema: string[];
  htmlKb: number;
  depth: number;
  og: boolean;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  issues: string[];
};

export type KeywordRow = { url: string; score: number; inTitle: boolean; inH1: boolean; inDescription: boolean; inUrl: boolean; inIntro: boolean; count: number; density: number };
export type Competitor = { url: string; domain: string; position: number; title: string | null; words: number; headings: number; h1: string | null; schema: string[]; images: number; internal: number; readability: number | null; error?: string | null };
export type SerpResult = { url: string; title: string; description: string; position: number };

export type Report = {
  /** Engine version. Bump when scoring or checks change, so cached public results from older engines aren't reused. */
  version: number;
  url: string;
  origin: string;
  domain: string;
  keyword: string | null;
  location: string | null;
  createdAt: string;
  durationMs: number;
  creditsUsed: number;
  score: number;
  grade: string;
  categories: { id: CategoryId; label: string; score: number | null; issues: number }[];
  issues: Issue[];
  passes: Pass[];
  pages: PageSummary[];
  discovered: number;
  stats: {
    pagesScanned: number;
    avgWords: number;
    withSchema: number;
    missingDescriptions: number;
    brokenPages: number;
    imagesMissingAlt: number;
    totalImages: number;
    jsDependence: { raw: number; rendered: number } | null;
  };
  site: {
    https: boolean;
    httpRedirect: string;
    altHost: string;
    robots: { present: boolean; blocksAll: boolean; bots: { bot: string; purpose: string; allowed: boolean }[] };
    sitemap: Probe["sitemap"];
    llms: boolean;
    softNotFound: boolean;
    serverMs: number;
    headers: Record<string, string>;
  };
  schemaInventory: { type: string; pages: number }[];
  topTerms: { term: string; count: number }[];
  keywordRows: KeywordRow[];
  serp: { results: SerpResult[]; ownPosition: number | null } | null;
  competitors: Competitor[];
  speed: SpeedResult | null;
};

export type AuditInput = { url: string; keyword?: string; location?: string; maxPages: number };
export type AuditStep = { id: "probe" | "map" | "search" | "scrape" | "speed" | "analyze"; label: string; state: "pending" | "running" | "done" | "skipped" | "error"; note?: string; progress?: number };
