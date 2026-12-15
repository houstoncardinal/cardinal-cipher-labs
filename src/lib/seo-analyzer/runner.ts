// Runs an SEO audit step by step: plain-HTTP probe, page discovery and an optional search snapshot,
// Firecrawl rendering (a polled batch job), Google PageSpeed, then parsing and scoring in the browser.
// The transport decides which server function does the Firecrawl work (admin or the public tool).
import { runSpeed } from "@/lib/search-intel/checks";
import { ApiError } from "@/lib/search-intel/client";
import { analyze } from "./analyze";
import { bareHost, normalize, parsePage } from "./parse";
import type { AuditInput, AuditStep, PageFacts, Probe, RawPage, Report, SerpResult } from "./types";

export type PollResult = { status: string; total: number; completed: number; creditsUsed: number; pages?: RawPage[] };
export type AuditTransport = {
  probe: (url: string) => Promise<Probe>;
  map: (url: string) => Promise<string[]>;
  search?: (query: string, location: string | null) => Promise<SerpResult[]>;
  start: (urls: string[]) => Promise<{ id: string }>;
  poll: (id: string) => Promise<PollResult>;
};
export type StepLabels = Partial<Record<AuditStep["id"], string>>;

// ── Page selection ───────────────────────────────────────────────────────────────────────────────
const SKIP_EXT = /\.(pdf|jpe?g|png|gif|webp|avif|svg|ico|zip|gz|xml|txt|json|css|js|mp4|mp3|mov|webm|woff2?|ttf|docx?|xlsx?|pptx?|csv|rss|atom)(\?|$)/i;
const SKIP_PATH = /\/(wp-admin|wp-json|wp-login|admin|login|logout|signin|signup|register|account|cart|checkout|my-account|feed|cdn-cgi|xmlrpc)(\/|$)|\/(tag|author|page)\/|[?&](replytocom|share|utm_)/i;
const PRIORITY = /\/(about|services?|pricing|contact|products?|solutions|locations?|industries|portfolio|work|case-studies|team|faq)(\/|$)/i;

export function choosePages(start: string, candidates: string[], max: number) {
  const host = bareHost(new URL(start).hostname);
  const seen = new Set<string>();
  const list: string[] = [];
  for (const c of candidates) {
    let u: URL;
    try {
      u = new URL(c);
    } catch {
      continue;
    }
    if (bareHost(u.hostname) !== host || SKIP_EXT.test(u.pathname) || SKIP_PATH.test(u.pathname + u.search)) continue;
    const n = normalize(u.href);
    if (seen.has(n)) continue;
    seen.add(n);
    list.push(u.href);
  }
  const score = (u: string) => {
    const p = new URL(u).pathname;
    const depth = p.split("/").filter(Boolean).length;
    return depth * 10 + p.length / 20 - (PRIORITY.test(p) ? 15 : 0) + (/\/(blog|news|articles?|posts?)\//i.test(p) ? 6 : 0);
  };
  const startN = normalize(start);
  const home = normalize(new URL(start).origin + "/");
  const sorted = list.filter((u) => ![startN, home].includes(normalize(u))).sort((a, b) => score(a) - score(b));
  // Keep a few deeper pages (articles etc.) so content checks see more than top-level pages
  const shallow = sorted.slice(0, Math.ceil(max * 0.75));
  const deep = sorted.slice(Math.ceil(max * 0.75)).filter((_, i, arr) => i % Math.max(1, Math.floor(arr.length / Math.max(1, max * 0.25))) === 0);
  return [...new Set([start, new URL(start).origin + "/", ...shallow, ...deep])].slice(0, max);
}

// ── Audit runner ─────────────────────────────────────────────────────────────────────────────────
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runAudit(input: AuditInput, onStep: (steps: AuditStep[]) => void, transport: AuditTransport, opts: { signal?: AbortSignal; labels?: StepLabels } = {}): Promise<Report> {
  const { signal, labels = {} } = opts;
  const startedAt = Date.now();
  let url = input.url.trim();
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  const start = new URL(url);
  start.hash = "";
  const keyword = (transport.search && input.keyword?.trim()) || null;
  const location = input.location?.trim() || null;

  const steps: AuditStep[] = [
    { id: "probe", label: labels.probe ?? "Checking robots.txt, sitemap, redirects and server", state: "pending" },
    { id: "map", label: labels.map ?? "Discovering pages with Firecrawl", state: "pending" },
    { id: "search", label: keyword ? (labels.search ?? `Searching Google-style results for "${keyword}"`) : "Search results (add a keyword to compare competitors)", state: keyword ? "pending" : "skipped" },
    { id: "scrape", label: labels.scrape ?? "Rendering and reading pages", state: "pending" },
    { id: "speed", label: labels.speed ?? "Measuring mobile speed (Google PageSpeed)", state: "pending" },
    { id: "analyze", label: labels.analyze ?? "Analyzing and scoring", state: "pending" },
  ];
  const set = (id: AuditStep["id"], patch: Partial<AuditStep>) => {
    Object.assign(steps.find((s) => s.id === id)!, patch);
    onStep(steps.map((s) => ({ ...s })));
  };
  const guard = () => {
    if (signal?.aborted) throw new ApiError(0, "Audit canceled.");
  };
  onStep(steps.map((s) => ({ ...s })));

  // 1. Probe + map + search in parallel
  set("probe", { state: "running" });
  set("map", { state: "running" });
  if (keyword) set("search", { state: "running" });
  const probeP = transport.probe(start.href).then(
    (r) => (set("probe", { state: "done" }), r),
    (e) => {
      set("probe", { state: "error", note: (e as Error).message });
      throw e;
    },
  );
  // Page discovery: a sitemap that lists plenty of pages is enough (fast and free). Firecrawl's map
  // runs only when the sitemap is missing, a sitemap index, or too short to choose from.
  const mapP = probeP.then(
    (pr) => {
      const enough = pr.sitemap.valid && !pr.sitemap.index && pr.sitemap.sample.length >= input.maxPages * 2;
      if (enough) {
        set("map", { state: "done", note: `${pr.sitemap.count} URLs in your sitemap` });
        return [] as string[];
      }
      return transport.map(start.href).then(
        (links) => (set("map", { state: "done", note: `${links.length} URLs found` }), links),
        (e) => (set("map", { state: "error", note: `${(e as Error).message} Using the sitemap instead.` }), [] as string[]),
      );
    },
    () => [] as string[],
  );
  const serpP: Promise<SerpResult[] | null> = keyword && transport.search
    ? transport.search(keyword, location).then(
        (results) => (set("search", { state: "done", note: `${results.length} results` }), results),
        (e) => (set("search", { state: "error", note: (e as Error).message }), null),
      )
    : Promise.resolve(null);
  const [probe, mapped, serp] = await Promise.all([probeP, mapP, serpP]);
  guard();

  // 2. Audit the address the site actually serves ("example.com" → "https://www.example.com/"), so a
  //    redirecting entry URL isn't scanned as a second copy of the homepage.
  let target = start;
  try {
    const f = new URL(probe.home.finalUrl);
    if (bareHost(f.hostname) === bareHost(start.hostname) && probe.home.status >= 200 && probe.home.status < 400) {
      f.hash = "";
      target = f;
    }
  } catch {
    /* keep what was entered */
  }
  const discovered = [...new Set([...mapped, ...probe.sitemap.sample])];
  const pages = choosePages(target.href, [target.href, ...discovered], input.maxPages);
  const host = bareHost(start.hostname);
  const competitorUrls = (serp ?? [])
    .filter((r) => {
      try {
        const h = bareHost(new URL(r.url).hostname);
        return h !== host && !/(yelp|facebook|linkedin|instagram|youtube|wikipedia|reddit|clutch\.co|upwork|indeed|glassdoor|bbb\.org|yellowpages|tripadvisor|amazon|x\.com|twitter)\./.test(h + ".");
      } catch {
        return false;
      }
    })
    .slice(0, 3)
    .map((r) => r.url);

  // 3. PageSpeed (runs in the browser while Firecrawl scrapes)
  set("speed", { state: "running" });
  const speedP = runSpeed(target.origin + "/", "mobile").then((r) => {
    set("speed", r.error ? { state: "error", note: r.error } : { state: "done", note: `Performance ${Math.round((r.scores.performance ?? 0) * 100)}/100` });
    return r.error ? null : r;
  });

  // 4. Scrape (Firecrawl batch job, polled)
  set("scrape", { state: "running", note: `${pages.length + competitorUrls.length} pages queued`, progress: 0 });
  const { id } = await transport.start([...pages, ...competitorUrls]);
  let result: PollResult | null = null;
  const deadline = Date.now() + 6 * 60_000;
  while (Date.now() < deadline) {
    guard();
    await wait(result ? 2500 : 1500);
    try {
      result = await transport.poll(id);
    } catch (e) {
      const st = (e as ApiError).status;
      if (st === 429 || st === 0 || (st >= 500 && st !== 502)) continue; // transient: keep polling
      throw e;
    }
    set("scrape", { note: `${result.completed} of ${result.total || pages.length + competitorUrls.length} pages`, progress: result.total ? result.completed / result.total : 0 });
    if (result.status === "completed" && result.pages) break;
  }
  if (!result?.pages) throw new ApiError(504, "The scan took too long. Try fewer pages.");
  set("scrape", { state: "done", note: `${result.pages.length} pages read · ${result.creditsUsed} credits`, progress: 1 });

  // 5. Analyze
  set("analyze", { state: "running" });
  const compSet = new Set(competitorUrls.map(normalize));
  const parsed: PageFacts[] = result.pages.map((p) => {
    const competitor = compSet.has(normalize(p.sourceURL)) || compSet.has(normalize(p.url));
    let own = host;
    try {
      if (competitor) own = bareHost(new URL(p.url || p.sourceURL).hostname); // competitors' internal links are relative to their own site
    } catch {
      /* keep host */
    }
    return parsePage(p, competitor ? "competitor" : "site", own);
  });
  // Two requested URLs that land on the same page (redirects) count once
  const seenFinal = new Set<string>();
  const facts = parsed.filter((f) => {
    const key = `${f.role}:${f.url}`;
    if (seenFinal.has(key)) return false;
    seenFinal.add(key);
    return true;
  });
  // Nothing readable (blocked, offline or not HTML): say so instead of scoring an empty site
  const readable = facts.filter((f) => f.role === "site" && f.status >= 200 && f.status < 300 && f.isHtml && f.words > 0);
  if (!readable.length) {
    set("analyze", { state: "error" });
    const codes = [...new Set(facts.filter((f) => f.role === "site").map((f) => f.status))].filter(Boolean);
    throw new ApiError(422, `We couldn't read any pages on this site${codes.length ? ` (it answered with status ${codes.join(", ")})` : ""}. It may be offline, password-protected or blocking automated visitors, which can also keep Google out.`);
  }
  const speed = await speedP;
  const report = analyze({ url: target.href, keyword, location, probe, pages: facts, discovered, speed, serp, creditsUsed: result.creditsUsed + 1 + (keyword ? 2 : 0), startedAt });
  set("analyze", { state: "done", note: `${report.issues.length} issues found` });
  return report;
}
