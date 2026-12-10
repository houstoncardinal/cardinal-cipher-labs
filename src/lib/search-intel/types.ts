// Shapes of the data synced from Google Search Console and Google Analytics 4, shared by the
// Netlify functions (which build them) and the /admin pages (which show them).

export type Metrics = { clicks: number; impressions: number; ctr: number; position: number };
export type Row<K extends string> = Record<K, string> & Metrics & { prev?: Metrics };

export type GscSnapshot = {
  site: string;
  range: { start: string; end: string; prevStart: string; prevEnd: string };
  totals: { cur: Metrics; prev: Metrics };
  daily: ({ date: string } & Metrics)[];
  queries: Row<"query">[];
  pages: Row<"page">[];
  queryPages: ({ query: string; page: string } & Metrics)[];
  devices: Row<"device">[];
  countries: Row<"country">[];
  keywords: { keyword: string; daily: { date: string; position: number; clicks: number; impressions: number }[] }[];
  sitemaps: {
    path: string;
    lastSubmitted?: string;
    lastDownloaded?: string;
    isPending?: boolean;
    errors: number;
    warnings: number;
    submitted: number;
  }[];
};

export type GaMetrics = {
  sessions: number;
  users: number;
  newUsers: number;
  engagedSessions: number;
  engagementRate: number;
  keyEvents: number;
  views: number;
  avgDuration: number;
};
export type GaRow<K extends string> = Record<K, string> & GaMetrics & { prev?: GaMetrics };

export type Ga4Snapshot = {
  property: string;
  range: { start: string; end: string; prevStart: string; prevEnd: string };
  totals: { cur: GaMetrics; prev: GaMetrics };
  daily: ({ date: string } & GaMetrics)[];
  channels: GaRow<"channel">[];
  landingPages: GaRow<"page">[];
  sources: GaRow<"source">[];
  devices: GaRow<"device">[];
  cities: GaRow<"city">[];
  events: { event: string; count: number; keyEvents: number }[];
  notFound: { path: string; views: number }[];
};

export type Realtime = {
  activeUsers: number;
  perMinute: number[]; // index 0 = 29 minutes ago … 29 = this minute
  pages: { name: string; users: number }[];
  devices: { name: string; users: number }[];
  countries: { name: string; users: number }[];
  cities: { name: string; users: number }[];
  events: { name: string; count: number }[];
};

export type CrawlPage = {
  url: string;
  status: number;
  title: string | null;
  description: string | null;
  h1: string[];
  canonical: string | null;
  robots: string | null;
  words: number;
  imagesMissingAlt: number;
  schemaTypes: string[];
  internalLinks: string[];
  ms: number;
};
export type CrawlSnapshot = { pages: CrawlPage[]; brokenLinks: { url: string; status: number; from: string[] }[]; finishedAt: string };

export type SpeedResult = {
  url: string;
  strategy: "mobile" | "desktop";
  scores: { performance?: number; seo?: number; accessibility?: number; bestPractices?: number };
  field?: { lcp?: number; inp?: number; cls?: number; fcp?: number; ttfb?: number; category?: string; origin?: boolean };
  lab?: { lcp?: number; cls?: number; tbt?: number; si?: number };
  opportunities: { id: string; title: string; savingsMs?: number }[];
  error?: string;
};
export type SpeedSnapshot = { results: SpeedResult[]; finishedAt: string };

export type Inspection = {
  url: string;
  verdict?: string;
  coverageState?: string;
  indexingState?: string;
  robotsTxtState?: string;
  pageFetchState?: string;
  lastCrawlTime?: string;
  googleCanonical?: string;
  userCanonical?: string;
  crawledAs?: string;
  richResults?: { type: string; verdict: string; issues: string[] }[];
  error?: string;
};
export type InspectionSnapshot = { results: Inspection[]; finishedAt: string };

export type InsightSource = "gsc" | "ga4" | "crawl" | "pagespeed" | "inspection";
export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type InsightDraft = {
  key: string;
  category: "problem" | "opportunity" | "win";
  kind: string;
  severity: Severity;
  title: string;
  detail: string;
  fix: string[];
  page?: string | null;
  query?: string | null;
  metrics?: Record<string, number | string | null>;
  impact?: number | null;
};
