// The SEO analysis engine: turns crawled page facts, the plain-HTTP probe, PageSpeed and the SERP
// snapshot into scored issues, passes and summaries. Pure functions, no network.
import type { SpeedResult } from "@/lib/search-intel/types";
import { bareHost, normalize, parsePage } from "./parse";
import type { CategoryId, Competitor, Issue, KeywordRow, PageFacts, PageSummary, Pass, Probe, Report, SerpResult, Severity } from "./types";

export const CATEGORIES: { id: CategoryId; label: string; weight: number }[] = [
  { id: "indexing", label: "Crawling & indexing", weight: 18 },
  { id: "onpage", label: "On-page SEO", weight: 16 },
  { id: "content", label: "Content quality", weight: 14 },
  { id: "links", label: "Internal linking", weight: 10 },
  { id: "schema", label: "Structured data", weight: 10 },
  { id: "performance", label: "Speed & mobile", weight: 10 },
  { id: "ai", label: "AI search readiness", weight: 8 },
  { id: "media", label: "Images", weight: 6 },
  { id: "trust", label: "Trust, security & local", weight: 5 },
  { id: "social", label: "Social sharing", weight: 3 },
];
const SEV_WEIGHT: Record<Severity, number> = { critical: 35, high: 18, medium: 9, low: 4 };
export const SEV_ORDER: Severity[] = ["critical", "high", "medium", "low"];
/** 2: audits the redirect target and dedupes pages (2026-12-15) */
export const REPORT_VERSION = 2;

/** Crawlers that decide whether a site can appear in AI answers. Training-only bots are informational. */
const AI_BOTS = [
  { bot: "Googlebot", purpose: "Google Search and AI Overviews", critical: true },
  { bot: "Bingbot", purpose: "Bing, Copilot and ChatGPT search results", critical: true },
  { bot: "OAI-SearchBot", purpose: "ChatGPT search", critical: true },
  { bot: "ChatGPT-User", purpose: "ChatGPT browsing on request", critical: false },
  { bot: "PerplexityBot", purpose: "Perplexity answers", critical: true },
  { bot: "Claude-SearchBot", purpose: "Claude search", critical: false },
  { bot: "GPTBot", purpose: "OpenAI model training (optional)", critical: false },
  { bot: "Google-Extended", purpose: "Gemini training (optional; doesn't affect Search)", critical: false },
  { bot: "ClaudeBot", purpose: "Anthropic model training (optional)", critical: false },
];

const STOP = new Set(
  "a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our ours out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours us get got new one two use using may need make like well way see etc per via within without across every many much need". split(" "),
);

// ── robots.txt ───────────────────────────────────────────────────────────────────────────────────
/** Is `path` allowed for `agent` under robots.txt? Longest match wins; Allow wins ties (Google's rules). */
export function robotsAllows(txt: string, agent: string, path = "/") {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let cur: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const line of txt.split(/\r?\n/)) {
    const m = line.replace(/#.*/, "").trim().match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const [, k, v] = m;
    const key = k.toLowerCase();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(v.trim().toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === "allow" || key === "disallow")) cur.rules.push({ allow: key === "allow", path: v.trim() });
    }
  }
  const a = agent.toLowerCase();
  const group = groups.find((g) => g.agents.some((x) => x !== "*" && a.includes(x))) ?? groups.find((g) => g.agents.includes("*"));
  if (!group) return true;
  let best: { allow: boolean; len: number } | null = null;
  for (const r of group.rules) {
    if (!r.path) continue; // "Disallow:" (empty) allows everything
    const re = new RegExp("^" + r.path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (re.test(path) && (!best || r.path.length > best.len || (r.path.length === best.len && r.allow))) best = { allow: r.allow, len: r.path.length };
  }
  return best ? best.allow : true;
}

// ── Helpers ──────────────────────────────────────────────────────────────────────────────────────
const tokens = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
const containsAll = (hay: string | null | undefined, kw: string[]) => {
  if (!hay || !kw.length) return false;
  const t = new Set(tokens(hay));
  return kw.every((k) => t.has(k) || [...t].some((x) => x.startsWith(k) && x.length - k.length <= 2));
};
const path = (u: string) => {
  try {
    return new URL(u).pathname || "/";
  } catch {
    return u;
  }
};
const grade = (s: number) => (s >= 90 ? "A" : s >= 80 ? "B" : s >= 70 ? "C" : s >= 60 ? "D" : "F");

function groupDuplicates(pages: PageFacts[], get: (p: PageFacts) => string | null | undefined) {
  const map = new Map<string, string[]>();
  for (const p of pages) {
    const v = get(p)?.trim().toLowerCase();
    if (!v) continue;
    map.set(v, [...(map.get(v) ?? []), p.url]);
  }
  return [...map.entries()].filter(([, urls]) => urls.length > 1);
}

// ── Engine ───────────────────────────────────────────────────────────────────────────────────────
export function analyze(input: {
  url: string;
  keyword: string | null;
  location: string | null;
  probe: Probe;
  pages: PageFacts[];
  discovered: string[];
  speed: SpeedResult | null;
  serp: SerpResult[] | null;
  creditsUsed: number;
  startedAt: number;
}): Report {
  const { probe, keyword } = input;
  const start = new URL(input.url);
  const siteHost = bareHost(start.hostname);
  const all = input.pages.filter((p) => p.role === "site");
  const ok = all.filter((p) => p.status >= 200 && p.status < 300 && p.isHtml);
  const n = ok.length || 1;
  const home = ok.find((p) => path(p.url) === "/") ?? ok[0];
  const issues: Issue[] = [];
  const passes: Pass[] = [];
  const checked = new Set<CategoryId>();

  const add = (i: Omit<Issue, "pages"> & { pages?: string[] }) => issues.push({ pages: [], ...i });
  /** Page-level rule: flags pages where `test` is true, or records a pass. */
  const rule = (id: string, category: CategoryId, severity: Severity | ((count: number) => Severity), title: string, passTitle: string, why: string, fix: string, test: (p: PageFacts) => boolean, scope: PageFacts[] = ok) => {
    checked.add(category);
    if (!scope.length) return;
    const hit = scope.filter(test).map((p) => p.url);
    if (hit.length) add({ id, category, severity: typeof severity === "function" ? severity(hit.length) : severity, title, why, fix, pages: hit, of: scope.length });
    else passes.push({ id, category, title: passTitle });
  };
  const site = (id: string, category: CategoryId, failing: boolean, issue: Omit<Issue, "id" | "category" | "pages"> & { pages?: string[] }, passTitle?: string) => {
    checked.add(category);
    if (failing) add({ id, category, ...issue });
    else if (passTitle) passes.push({ id, category, title: passTitle });
  };

  // ── Crawling & indexing ────────────────────────────────────────────────────────────────────────
  const robotsTxt = probe.robots.text;
  const robotsPresent = probe.robots.status === 200 && !!robotsTxt.trim();
  const blocksAll = robotsPresent && !robotsAllows(robotsTxt, "Googlebot", "/");
  site("robots-missing", "indexing", !robotsPresent, { severity: "low", title: "No robots.txt file", why: "Search engines look for /robots.txt first. Without one they crawl everything, and you can't point them to your sitemap.", fix: "Add a robots.txt at the site root that allows crawling and lists your sitemap (Sitemap: https://yoursite.com/sitemap.xml)." }, "robots.txt is present");
  site("robots-blocks-all", "indexing", blocksAll, { severity: "critical", title: "robots.txt blocks Google from the whole site", why: "A Disallow: / rule for Googlebot (or all bots) stops Google crawling every page. The site can drop out of search entirely.", fix: "Remove the site-wide Disallow rule. Block only private areas such as /admin or /cart." }, robotsPresent ? "robots.txt allows Google to crawl the site" : undefined);
  const sm = probe.sitemap;
  site("sitemap-missing", "indexing", !sm.valid, { severity: "medium", title: "No XML sitemap found", why: `We couldn't find a valid sitemap at ${sm.url}. Sitemaps help Google find new and updated pages faster, especially on larger or newer sites.`, fix: "Generate an XML sitemap of every indexable page, submit it in Google Search Console and reference it in robots.txt." }, `XML sitemap found (${sm.count.toLocaleString()} ${sm.index ? "child sitemaps" : "URLs"})`);
  if (sm.valid) {
    site("sitemap-not-declared", "indexing", robotsPresent && !probe.robots.declaredSitemaps.length, { severity: "low", title: "Sitemap isn't listed in robots.txt", why: "Listing the sitemap in robots.txt lets every search engine, not only Google, find it automatically.", fix: `Add this line to robots.txt: Sitemap: ${sm.url}` }, "Sitemap is declared in robots.txt");
    site("sitemap-lastmod", "indexing", !sm.index && sm.count > 0 && sm.withLastmod === 0, { severity: "low", title: "Sitemap has no last-modified dates", why: "Google uses accurate <lastmod> dates to decide which pages to recrawl first.", fix: "Include a <lastmod> date for each URL, updated only when the page content really changes." });
    if (sm.newestLastmod) {
      const age = (Date.now() - new Date(sm.newestLastmod).getTime()) / 86_400_000;
      site("stale-site", "content", age > 365, { severity: "low", title: "No page has been updated in over a year", why: `The newest sitemap date is ${sm.newestLastmod.slice(0, 10)}. Fresh, maintained content is a quality signal, and stale pages slowly lose ground to competitors.`, fix: "Refresh your most important pages with current information and publish new content regularly." });
    }
  }
  const broken = all.filter((p) => p.status >= 400 || p.status === 0);
  rule("broken-pages", "indexing", (c) => (c > 2 ? "high" : "medium"), "Pages return errors", "Every scanned page loads successfully", "These URLs were found on your site or sitemap but return an error (4xx/5xx). Visitors and Google hit dead ends, and links to them waste authority.", "Fix or restore the pages, or 301-redirect each one to its closest replacement, and update links pointing to them.", (p) => p.status >= 400 || p.status === 0, all);
  rule("redirected-urls", "indexing", "low", "Listed URLs redirect", "Listed URLs load directly without redirects", "These URLs (from your sitemap or site map) redirect somewhere else. Sitemaps and internal links should point straight at the final URL.", "Replace each redirecting URL in your sitemap and links with the final destination.", (p) => !!p.requestedUrl && p.requestedUrl !== p.url && normalize(p.requestedUrl) !== normalize(p.url), all.filter((p) => p.status < 400));
  rule("noindex", "indexing", (c) => (home && ok.some((p) => p.noindex && p.url === home.url) ? "critical" : c > 3 ? "high" : "medium"), "Pages are set to noindex", "No scanned page is blocked from Google's index", "A noindex robots tag tells Google to drop the page from search results. That's right for thank-you or private pages, but often left on by mistake.", "Confirm each page should be hidden. Remove the noindex tag from any page you want found.", (p) => p.noindex);
  const xRobots = probe.home.headers["x-robots-tag"] ?? "";
  site("x-robots-noindex", "indexing", /noindex/i.test(xRobots), { severity: "critical", title: "The server sends a noindex header", why: `The homepage response includes "X-Robots-Tag: ${xRobots}", which hides it from search results even if the HTML looks fine.`, fix: "Remove the X-Robots-Tag noindex header from your server or hosting configuration for public pages." });
  rule("canonical-missing", "indexing", (c) => (c / n > 0.5 ? "medium" : "low"), "Pages have no canonical tag", "Every page declares a canonical URL", "A canonical tag tells Google which URL is the main version of a page, which prevents duplicates from tracking parameters, www/non-www and trailing slashes.", 'Add <link rel="canonical" href="…"> to every page, pointing to its own clean, final URL.', (p) => !p.canonicals.length);
  rule("canonical-multiple", "indexing", "medium", "Pages have more than one canonical tag", "No page has conflicting canonical tags", "With conflicting canonical tags, Google may ignore all of them.", "Keep exactly one canonical tag per page.", (p) => new Set(p.canonicals).size > 1);
  rule("canonical-elsewhere", "indexing", "low", "Pages point their canonical at another URL", "Every page's canonical points to itself", "These pages tell Google that a different URL is the main version, so they won't rank themselves. That's correct for true duplicates and a costly mistake on unique pages.", "Check each one. Unique pages should use a self-referencing canonical.", (p) => !!p.canonicals[0] && normalize(p.canonicals[0]) !== normalize(p.url));
  rule("canonical-offsite", "indexing", "high", "Canonical tags point to another domain or to http", "Canonical tags stay on the secure site", "A canonical pointing to another domain or to an insecure http URL hands that page's ranking to the other address.", "Point canonicals at the https URL on your own domain.", (p) => !!p.canonicals[0] && (bareHost(new URL(p.canonicals[0]).hostname) !== siteHost || (start.protocol === "https:" && p.canonicals[0].startsWith("http:"))));
  const httpLoc = probe.http.location ?? "";
  const httpsOk = start.protocol === "https:";
  if (httpsOk) {
    const redirectsToHttps = [301, 308].includes(probe.http.status) && httpLoc.startsWith("https://");
    site("http-redirect", "indexing", probe.http.status !== 0 && !redirectsToHttps, { severity: [302, 307].includes(probe.http.status) ? "medium" : "high", title: [302, 307].includes(probe.http.status) ? "http:// uses a temporary redirect to https" : "http:// doesn't redirect to https", why: [302, 307].includes(probe.http.status) ? "A temporary (302/307) redirect may not pass full ranking value. Search engines expect a permanent one." : `http://${start.hostname}/ answers with status ${probe.http.status} instead of redirecting, creating a duplicate, insecure copy of the site.`, fix: "Permanently (301) redirect every http:// URL to its https:// version at the server or CDN." }, "http:// permanently redirects to https://");
  }
  const alt = probe.altHost;
  site("host-duplicate", "indexing", alt.status === 200, { severity: "medium", title: `Both ${start.hostname} and ${alt.host} load the site`, why: "Serving the same site on two hostnames splits links and ranking signals between two copies.", fix: `301-redirect ${alt.host} to ${start.hostname} (or the other way round). Pick one and use it everywhere.` }, alt.status >= 300 && alt.status < 400 ? `${alt.host} redirects to the main hostname` : undefined);
  site("soft-404", "indexing", probe.notFound.status === 200, { severity: "high", title: "Missing pages return 200 instead of 404", why: "A made-up URL on your site loaded with status 200. Google calls these soft 404s: junk URLs can be indexed as duplicates of real pages, and real errors go unnoticed.", fix: "Configure the server to return a real 404 status (with a helpful page) for URLs that don't exist." }, probe.notFound.status === 404 || probe.notFound.status === 410 ? "Missing pages correctly return 404" : undefined);
  rule("lang-missing", "indexing", "low", "Pages don't declare a language", "Every page declares its language", "The html lang attribute helps search engines and screen readers serve the page to the right audience.", 'Add lang="en" (or the right language) to the <html> tag.', (p) => !p.lang);
  rule("hreflang-self", "indexing", "low", "hreflang sets are missing a self-reference", "hreflang annotations are consistent", "Each page in an hreflang set must list itself, or Google may ignore the set.", "Include a self-referencing hreflang link (and an x-default) on every translated page.", (p) => p.hreflang.length > 0 && !p.hreflang.some((h) => normalize(h.href) === p.url), ok.filter((p) => p.hreflang.length));
  rule("url-hygiene", "indexing", "low", "URLs are long or messy", "URLs are short and clean", "Short, lowercase, hyphenated URLs are easier to read, share and click in results.", "Use lowercase words separated by hyphens, avoid underscores and parameters, and keep URLs under ~100 characters. Redirect old URLs when you change them.", (p) => {
    const u = new URL(p.url);
    return u.href.length > 115 || /[A-Z]/.test(u.pathname) || u.pathname.includes("_") || u.search.length > 0;
  });

  // ── On-page ──────────────────────────────────────────────────────────────────────────────────
  rule("title-missing", "onpage", "critical", "Pages have no title tag", "Every page has a title tag", "The title is the headline Google shows in results and one of the strongest on-page relevance signals.", "Write a unique title for every page: main keyword first, brand last, about 50–60 characters.", (p) => !p.title);
  rule("title-long", "onpage", "low", "Titles are too long (over 60 characters)", "Titles fit in search results", "Google cuts titles off at roughly 580 pixels (~60 characters), hiding the end of your message.", "Shorten titles to ~60 characters and put the keyword and offer first.", (p) => (p.title?.length ?? 0) > 62);
  rule("title-short", "onpage", "low", "Titles are too short (under 30 characters)", "Titles are descriptive", "Very short titles waste space that could describe the page, its location or its offer.", "Expand to 40–60 characters with the main keyword, a qualifier (city, service, benefit) and the brand.", (p) => !!p.title && p.title.length < 30);
  const dupTitles = groupDuplicates(ok, (p) => p.title);
  site("title-duplicate", "onpage", dupTitles.length > 0, { severity: dupTitles.reduce((s, [, u]) => s + u.length, 0) > 3 ? "high" : "medium", title: "Several pages share the same title", why: "Duplicate titles make pages compete with each other and leave Google guessing which one to rank.", fix: "Give every page a title describing its own topic.", pages: dupTitles.flatMap(([, u]) => u), detail: dupTitles.map(([t, u]) => `"${t}" — ${u.length} pages`) }, "Every title is unique");
  rule("desc-missing", "onpage", (c) => (c / n > 0.3 ? "medium" : "low"), "Pages have no meta description", "Every page has a meta description", "Without one, Google writes its own snippet from page text, which is often less persuasive and lowers clicks.", "Write a unique 120–155 character description per page: what it offers, who it's for and why to click.", (p) => !p.description);
  rule("desc-length", "onpage", "low", "Meta descriptions are too short or too long", "Meta descriptions are a good length", "Descriptions under ~70 characters undersell the page. Over ~160 they get cut off.", "Aim for 120–155 characters.", (p) => !!p.description && (p.description.length < 70 || p.description.length > 165));
  const dupDesc = groupDuplicates(ok, (p) => p.description);
  site("desc-duplicate", "onpage", dupDesc.length > 0, { severity: "medium", title: "Several pages share the same meta description", why: "Repeated descriptions tell searchers and Google nothing about how pages differ.", fix: "Write a specific description for each page.", pages: dupDesc.flatMap(([, u]) => u), detail: dupDesc.map(([d, u]) => `"${d.slice(0, 70)}…" — ${u.length} pages`) }, "Every meta description is unique");
  rule("h1-missing", "onpage", "high", "Pages have no H1 heading", "Every page has an H1", "The H1 is the page's main headline. It tells visitors and search engines what the page is about.", "Add one H1 per page that states the page topic, ideally including its main keyword.", (p) => !p.h1.length);
  rule("h1-multiple", "onpage", "low", "Pages have more than one H1", "Each page has a single H1", "Several H1s dilute the main topic signal and usually point to a heading structure built for looks, not meaning.", "Keep one H1 and turn the others into H2s.", (p) => p.h1.length > 1);
  const dupH1 = groupDuplicates(ok, (p) => p.h1[0]);
  site("h1-duplicate", "onpage", dupH1.length > 0, { severity: "low", title: "Several pages share the same H1", why: "Identical main headings make different pages look like the same topic.", fix: "Give each page its own H1.", pages: dupH1.flatMap(([, u]) => u), detail: dupH1.map(([h, u]) => `"${h}" — ${u.length} pages`) });
  rule("heading-skips", "onpage", "low", "Heading levels skip (e.g. H2 → H4)", "Heading levels are in order", "A logical H1 → H2 → H3 outline helps search engines and screen readers understand how the page is organised.", "Use heading levels in order. Style with CSS rather than picking a level for its size.", (p) => p.headingSkips > 0);
  rule("charset", "onpage", "low", "Pages don't declare a character set", "Pages declare their character set", "Without a charset, special characters can display incorrectly.", 'Add <meta charset="utf-8"> as the first tag in <head>.', (p) => !p.charset);

  // ── Keyword focus ────────────────────────────────────────────────────────────────────────────
  const kw = keyword ? tokens(keyword).filter((t) => !STOP.has(t) || tokens(keyword).length <= 2) : [];
  let keywordRows: KeywordRow[] = [];
  if (kw.length) {
    const phrase = kw.join(" ");
    keywordRows = ok
      .map((p) => {
        const body = tokens(p.text).join(" ");
        const count = phrase ? body.split(phrase).length - 1 : 0;
        const r = {
          url: p.url,
          inTitle: containsAll(p.title, kw),
          inH1: p.h1.some((h) => containsAll(h, kw)),
          inDescription: containsAll(p.description, kw),
          inUrl: containsAll(path(p.url).replace(/[-/_]/g, " "), kw),
          inIntro: containsAll(p.firstWords, kw),
          count,
          density: p.words ? Math.round(((count * kw.length) / p.words) * 1000) / 10 : 0,
        };
        return { ...r, score: (r.inTitle ? 30 : 0) + (r.inH1 ? 25 : 0) + (r.inUrl ? 15 : 0) + (r.inDescription ? 10 : 0) + (r.inIntro ? 10 : 0) + Math.min(10, count * 2) };
      })
      .sort((a, b) => b.score - a.score);
    const best = keywordRows[0];
    checked.add("onpage");
    if (!best || best.score < 40) {
      add({ id: "kw-no-target", category: "onpage", severity: "high", title: `No page clearly targets "${keyword}"`, why: "No scanned page uses the keyword in both its title and main heading. Google needs one obvious page to rank for a search.", fix: `Choose one page to own "${keyword}" (or create it). Put the phrase in its title, H1, URL, opening paragraph and meta description, and link to it from related pages.`, pages: best ? [best.url] : [] });
    } else {
      const miss = [!best.inTitle && "title", !best.inH1 && "H1", !best.inIntro && "first 100 words", !best.inDescription && "meta description", !best.inUrl && path(best.url) !== "/" && "URL"].filter(Boolean) as string[];
      if (miss.length) add({ id: "kw-gaps", category: "onpage", severity: miss.includes("title") || miss.includes("H1") ? "medium" : "low", title: `The best page for "${keyword}" is missing it in its ${miss.join(", ")}`, why: "Placing the exact topic in the title, H1, URL and opening lines is the clearest relevance signal you control.", fix: `Work "${keyword}" naturally into the page's ${miss.join(", ")}.`, pages: [best.url] });
      else passes.push({ id: "kw-ok", category: "onpage", title: `A page is fully optimized for "${keyword}"` });
      const stuffed = keywordRows.filter((r) => r.density > 3.5);
      if (stuffed.length) add({ id: "kw-stuffing", category: "content", severity: "medium", title: `"${keyword}" is repeated too often`, why: "Keyword density over ~3% reads as stuffing to visitors and to Google's spam systems.", fix: "Rewrite naturally. Use synonyms and related terms, and answer the questions the searcher has.", pages: stuffed.map((r) => r.url) });
    }
  }

  // ── Content ──────────────────────────────────────────────────────────────────────────────────
  const utility = /\/(contact|privacy|terms|legal|login|signup|cart|checkout|thank|404|search|sitemap|cookie)/i;
  rule("thin", "content", (c) => (c / n > 0.4 ? "high" : "medium"), "Pages have thin content (under 300 words)", "Pages have substantial content", "Short pages rarely satisfy a search well enough to rank against fuller competitors. Google's helpful-content systems reward pages that answer the whole question.", "Expand each page with specifics: what you offer, for whom, process, pricing, proof, FAQs. Merge pages that can't stand alone.", (p) => p.words < 300, ok.filter((p) => !utility.test(path(p.url)) && path(p.url) !== "/"));
  if (home) site("home-thin", "content", home.words < 400, { severity: "medium", title: "The homepage has little text", why: `The homepage has about ${home.words} words. It's usually your strongest page, and it needs enough text to say clearly what you do, where and for whom.`, fix: "Add a clear service summary, who you serve and where, proof (clients, results, reviews) and links to your key pages.", pages: [home.url] }, "The homepage has substantial content");
  rule("readability", "content", "low", "Text is hard to read", "Text is easy to read", "These pages score below 30 on the Flesch reading-ease scale (college-graduate level). Dense text loses visitors and is harder to quote in AI answers.", "Use shorter sentences and paragraphs, plain words, lists and subheadings.", (p) => p.readability != null && p.readability < 30);
  const dupContent = (() => {
    const m = new Map<string, string[]>();
    ok.forEach((p) => p.textHash && m.set(p.textHash, [...(m.get(p.textHash) ?? []), p.url]));
    return [...m.values()].filter((u) => u.length > 1);
  })();
  site("dup-content", "content", dupContent.length > 0, { severity: "high", title: "Pages have duplicate content", why: "These pages share the same main text. Google picks one to show and filters the rest, so the duplicates earn nothing.", fix: "Rewrite each page around its own topic, or consolidate them into one page with 301 redirects and canonicals.", pages: dupContent.flat(), detail: dupContent.map((u) => u.map(path).join("  ·  ")) }, "No duplicate content between pages");

  // ── Internal links ───────────────────────────────────────────────────────────────────────────
  const okUrls = new Set(ok.map((p) => p.url));
  const inbound = new Map<string, number>();
  ok.forEach((p) => new Set(p.internalLinks.map((l) => l.href)).forEach((h) => h !== p.url && inbound.set(h, (inbound.get(h) ?? 0) + 1)));
  rule("orphans", "links", "low", "No scanned page links to these pages", "Every page is linked from other pages", "Among the scanned pages, nothing links to these. Pages without internal links are hard for Google to find and get little authority.", "Link to them from related pages, your navigation or hub pages, with descriptive anchor text.", (p) => (inbound.get(p.url) ?? 0) === 0 && p.url !== home?.url, ok.length > 3 ? ok : []);
  const brokenSet = new Set(broken.map((p) => p.url).concat(broken.map((p) => p.requestedUrl)));
  const linksToBroken = ok.filter((p) => p.internalLinks.some((l) => brokenSet.has(l.href)));
  site("broken-links", "links", linksToBroken.length > 0, { severity: "high", title: "Internal links point to broken pages", why: "Links to error pages waste crawl budget and send visitors to dead ends.", fix: "Update or remove these links, or redirect the broken URLs.", pages: linksToBroken.map((p) => p.url), detail: [...brokenSet].filter(Boolean).slice(0, 15).map((u) => `Broken: ${u}`) }, ok.length > 1 ? "No internal links to broken pages (scanned set)" : undefined);
  rule("few-links", "links", "low", "Pages link to fewer than 3 other pages", "Pages link onward to related content", "Dead-end pages stop both visitors and crawlers. Links to related pages spread authority and keep people moving.", "Add contextual links to related services, articles and next steps.", (p) => new Set(p.internalLinks.map((l) => l.href)).size < 3);
  rule("generic-anchors", "links", "low", 'Links use vague text like "click here"', "Link text is descriptive", "Anchor text tells Google what the linked page is about. Generic text wastes that signal and is unclear for accessibility.", 'Replace vague link text with the destination\'s topic, e.g. "web design pricing" instead of "learn more".', (p) => p.genericAnchors.length > 2);
  rule("empty-anchors", "links", "low", "Links have no text", "Every link has readable text", "Links with no text or label (often icon links) give Google and screen readers nothing to go on.", "Add visible text, an aria-label or image alt text to every link.", (p) => p.emptyAnchors > 0);
  rule("internal-nofollow", "links", "low", "Internal links are marked nofollow", "Internal links pass authority normally", "nofollow on your own internal links tells Google not to follow them, cutting off authority to your own pages.", "Remove rel=nofollow from internal links.", (p) => p.internalLinks.some((l) => l.nofollow));

  // ── Structured data ──────────────────────────────────────────────────────────────────────────
  const withSchema = ok.filter((p) => p.schema.types.length);
  site("schema-none", "schema", withSchema.length === 0, { severity: "high", title: "No structured data on any page", why: "Schema.org markup helps Google and AI assistants understand who you are, what you offer and where, and unlocks rich results (stars, FAQs, breadcrumbs).", fix: "Add JSON-LD: Organization or LocalBusiness on the homepage, Service or Product on offer pages, Article on posts, BreadcrumbList site-wide and FAQPage where you have FAQs." }, `Structured data on ${withSchema.length} of ${ok.length} pages`);
  rule("schema-invalid", "schema", "high", "Structured data contains JSON errors", "All structured data parses correctly", "Invalid JSON-LD is ignored completely, so the markup on these pages does nothing.", "Fix the JSON syntax and validate with Google's Rich Results Test.", (p) => p.schema.invalid > 0);
  if (withSchema.length && home) {
    const ht = home.schema.types.map((t) => t.toLowerCase());
    const entity = ht.some((t) => /organization|localbusiness|professionalservice|corporation|store|restaurant|legalservice|medical|dentist|attorney|homeandconstructionbusiness|website/.test(t));
    site("schema-org", "schema", !entity, { severity: "medium", title: "Homepage has no Organization or LocalBusiness markup", why: "This markup is how Google connects your site to your brand, logo, contact details and Business Profile.", fix: "Add Organization (or the most specific LocalBusiness type) JSON-LD with name, logo, url, address, telephone and sameAs links to your profiles.", pages: [home.url] }, "Homepage identifies the business with schema");
    const lb = ok.flatMap((p) => p.schema.nodes).find((nd) => /localbusiness|professionalservice|store|restaurant|legalservice|attorney|dentist|medical/i.test(String(nd["@type"])));
    if (lb) site("schema-nap", "schema", !lb.address || !lb.telephone, { severity: "medium", title: "LocalBusiness markup is missing address or phone", why: "Name, address and phone (NAP) in schema should match your Google Business Profile exactly. It's a core local ranking signal.", fix: "Add a full PostalAddress and telephone to the LocalBusiness markup, matching the Business Profile." }, "LocalBusiness markup includes address and phone");
    const orgNode = ok.flatMap((p) => p.schema.nodes).find((nd) => /organization|localbusiness|professionalservice|corporation/i.test(String(nd["@type"])));
    if (orgNode) site("schema-sameas", "ai", !orgNode.sameAs, { severity: "low", title: "Business markup has no sameAs profile links", why: "sameAs links to your LinkedIn, Facebook, Google Business Profile and Wikidata entries help Google and AI systems confirm your brand identity.", fix: "Add a sameAs array listing your official profiles." }, "Business markup links to official profiles (sameAs)");
    const articles = ok.filter((p) => /\/(blog|news|articles?|insights|posts?|resources)\/.+/i.test(path(p.url)));
    rule("schema-article", "schema", "low", "Articles have no Article markup", "Articles use Article markup", "Article or BlogPosting markup with author and dates helps Google show your posts with bylines and in news surfaces.", "Add Article/BlogPosting JSON-LD with headline, author (Person with a profile URL), datePublished and dateModified.", (p) => !p.schema.types.some((t) => /article|posting|newsarticle/i.test(t)), articles);
    rule("schema-breadcrumbs", "schema", "low", "Inner pages have no breadcrumb markup", "Inner pages use breadcrumb markup", "BreadcrumbList markup replaces the raw URL in results with a readable path and clarifies site structure.", "Add BreadcrumbList JSON-LD (and visible breadcrumbs) to inner pages.", (p) => !p.schema.types.includes("BreadcrumbList"), ok.filter((p) => p.depth >= 2));
  }

  // ── Speed & mobile ───────────────────────────────────────────────────────────────────────────
  rule("viewport", "performance", "high", "Pages aren't set up for mobile (no viewport tag)", "Every page is mobile-ready (viewport set)", "Without a viewport tag phones render a shrunken desktop page. Google indexes the mobile version first.", 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.', (p) => !p.viewport);
  rule("heavy-html", "performance", "low", "Pages have very large HTML (over 500 KB)", "Page HTML is a reasonable size", "Bloated HTML slows the first render, especially on phones, and can be truncated by crawlers.", "Remove inline data and unused markup, and paginate or lazy-load long lists.", (p) => p.htmlBytes > 500_000);
  rule("blocking-scripts", "performance", "low", "Scripts block rendering in <head>", "No render-blocking scripts in <head>", "Synchronous scripts in <head> stop the browser drawing anything until they download and run, which hurts LCP.", "Add defer or async to scripts, or move them to the end of <body>.", (p) => p.scripts.blockingInHead > 2);
  rule("many-scripts", "performance", "low", "Pages load a lot of scripts (over 30)", "Script count is reasonable", "Every script costs download and main-thread time, which hurts INP and LCP on mobile.", "Audit third-party tags, remove unused ones and load the rest after interaction.", (p) => p.scripts.external > 30);
  site("slow-server", "performance", probe.home.ms > 1200, { severity: probe.home.ms > 2500 ? "high" : "medium", title: `The server is slow to respond (${(probe.home.ms / 1000).toFixed(1)}s for the homepage)`, why: "A slow first response delays everything else and caps your Core Web Vitals.", fix: "Use page caching or a CDN, upgrade hosting, and reduce server-side work for the homepage." }, probe.home.ms ? `Server responds quickly (${probe.home.ms} ms)` : undefined);
  site("no-compression", "performance", !!probe.home.html && !probe.home.headers["content-encoding"], { severity: "low", title: "Responses aren't compressed", why: "Without gzip or Brotli, text files are several times larger than they need to be.", fix: "Enable Brotli or gzip compression on your server or CDN." });
  const sp = input.speed;
  if (sp && !sp.error) {
    checked.add("performance");
    const perf = Math.round((sp.scores.performance ?? 0) * 100);
    if (perf < 90) add({ id: "psi-perf", category: "performance", severity: perf < 50 ? "high" : "medium", title: `Mobile performance score is ${perf}/100`, why: "Google's PageSpeed Insights (Lighthouse, mobile) rates the homepage below the 90 'good' threshold. Slow pages lose visitors and weaken Core Web Vitals.", fix: sp.opportunities.length ? `Biggest wins: ${sp.opportunities.slice(0, 4).map((o) => `${o.title}${o.savingsMs ? ` (~${(o.savingsMs / 1000).toFixed(1)}s)` : ""}`).join("; ")}.` : "Optimize images, defer non-critical JavaScript and reduce unused CSS.", pages: [sp.url] });
    else passes.push({ id: "psi-perf", category: "performance", title: `Mobile performance score ${perf}/100` });
    const lcp = sp.field?.lcp ?? sp.lab?.lcp;
    if (lcp && lcp > 2500) add({ id: "cwv-lcp", category: "performance", severity: lcp > 4000 ? "high" : "medium", title: `Largest Contentful Paint is ${(lcp / 1000).toFixed(1)}s (target ≤ 2.5s)`, why: `LCP measures how fast the main content appears and is one of Google's Core Web Vitals.${sp.field?.lcp ? " This is real-user data from Chrome." : " This is a lab measurement."}`, fix: "Serve the hero image in WebP/AVIF at the right size, preload it, avoid lazy-loading it, and cut render-blocking resources.", pages: [sp.url] });
    const cls = sp.field?.cls ?? sp.lab?.cls;
    if (cls != null && cls > 0.1) add({ id: "cwv-cls", category: "performance", severity: cls > 0.25 ? "high" : "medium", title: `Layout shift (CLS) is ${cls.toFixed(2)} (target ≤ 0.1)`, why: "Content jumping around while loading frustrates visitors and is a Core Web Vital.", fix: "Set width and height on images and embeds, and reserve space for ads, banners and late-loading content.", pages: [sp.url] });
    if (sp.field?.inp && sp.field.inp > 200) add({ id: "cwv-inp", category: "performance", severity: sp.field.inp > 500 ? "high" : "medium", title: `Interaction delay (INP) is ${sp.field.inp} ms (target ≤ 200 ms)`, why: "INP measures how quickly the page responds to taps and clicks for real users.", fix: "Break up long JavaScript tasks, remove heavy third-party scripts and defer non-essential work.", pages: [sp.url] });
  }

  // ── AI search readiness ──────────────────────────────────────────────────────────────────────
  let jsDependence: Report["stats"]["jsDependence"] = null;
  if (probe.home.html && home) {
    const raw = parsePage({ url: probe.home.finalUrl || input.url, sourceURL: input.url, statusCode: probe.home.status, error: null, contentType: "text/html", html: probe.home.html, htmlBytes: probe.home.html.length, links: [] }, "site", siteHost).words;
    jsDependence = { raw, rendered: home.words };
    site("js-content", "ai", home.words > 150 && raw < home.words * 0.35, { severity: "high", title: "Content only appears after JavaScript runs", why: `The raw HTML has about ${raw} words; after JavaScript it has about ${home.words}. Google renders JavaScript (with delays), but ChatGPT, Perplexity, Claude and most AI crawlers read only the raw HTML, so to them the page is nearly empty.`, fix: "Server-render or pre-render pages (SSR/SSG) so the HTML contains the full text, headings and links before any JavaScript runs.", pages: [home.url] }, "Content is in the HTML without needing JavaScript");
  }
  const bots = AI_BOTS.map((b) => ({ bot: b.bot, purpose: b.purpose, allowed: !robotsPresent || robotsAllows(robotsTxt, b.bot, "/"), critical: b.critical }));
  const blockedSearch = bots.filter((b) => b.critical && !b.allowed && b.bot !== "Googlebot");
  site("ai-bots-blocked", "ai", blockedSearch.length > 0, { severity: "high", title: `robots.txt blocks AI search crawlers (${blockedSearch.map((b) => b.bot).join(", ")})`, why: "Blocking these crawlers keeps the site out of ChatGPT search, Perplexity and Copilot answers. (Training bots like GPTBot are separate and optional.)", fix: `Allow ${blockedSearch.map((b) => b.bot).join(", ")} in robots.txt. You can still block training-only bots.`, detail: blockedSearch.map((b) => `${b.bot}: ${b.purpose}`) }, "AI search crawlers are allowed in robots.txt");
  site("llms-txt", "ai", !probe.llms.present, { severity: "low", title: "No llms.txt file", why: "llms.txt is an emerging, optional convention that gives AI tools a plain-language summary of your site and key pages. It's low effort but not a ranking factor.", fix: "Add /llms.txt with a short description of the business and links to your most important pages." }, "llms.txt is present");

  // ── Images ───────────────────────────────────────────────────────────────────────────────────
  const totalImages = ok.reduce((s, p) => s + p.images.total, 0);
  const missingAlt = ok.reduce((s, p) => s + p.images.missingAlt.length, 0);
  rule("img-alt", "media", (c) => (missingAlt / Math.max(1, totalImages) > 0.3 ? "medium" : "low"), "Images are missing alt text", "Every image has alt text", "Alt text describes images to Google Images, screen readers and AI systems. Missing alt is an accessibility failure and a lost relevance signal.", 'Add short, descriptive alt text to meaningful images and alt="" to decorative ones.', (p) => p.images.missingAlt.length > 0);
  rule("img-dimensions", "media", "low", "Images have no width and height", "Images reserve their space (width/height set)", "Without dimensions the browser can't reserve space, so content jumps as images load (layout shift).", "Set width and height attributes (or a CSS aspect ratio) on every image.", (p) => p.images.total > 0 && p.images.noDimensions / p.images.total > 0.5);
  rule("img-format", "media", "low", "Images use older formats (JPEG/PNG)", "Images use modern formats", "WebP and AVIF are typically 25–50% smaller than JPEG/PNG at the same quality.", "Convert images to WebP or AVIF (most CDNs and image plugins do this automatically).", (p) => p.images.legacy >= 3 && p.images.legacy > p.images.modern);
  rule("img-lazy", "media", "low", "Image-heavy pages don't lazy-load", "Image-heavy pages lazy-load below-the-fold images", 'Loading every image up front slows the page. loading="lazy" defers off-screen images.', 'Add loading="lazy" to images below the fold (never to the hero image).', (p) => p.images.total > 8 && p.images.lazy === 0);

  // ── Trust, security & local ──────────────────────────────────────────────────────────────────
  site("no-https", "trust", !httpsOk, { severity: "critical", title: "The site isn't served over HTTPS", why: "Browsers mark http sites 'Not secure', and HTTPS is a confirmed Google ranking signal.", fix: "Install an SSL certificate (free with Let's Encrypt or most hosts) and 301-redirect all http URLs to https." }, "Site is served over HTTPS");
  rule("mixed-content", "trust", "high", "Secure pages load insecure (http) files", "No mixed content", "https pages loading http images or scripts trigger browser warnings, and insecure scripts are blocked.", "Change every resource URL to https (or protocol-relative) and re-test.", (p) => p.mixedContent.length > 0);
  if (httpsOk && probe.home.status) site("hsts", "trust", !probe.home.headers["strict-transport-security"], { severity: "low", title: "No HSTS security header", why: "Strict-Transport-Security forces browsers to always use https, preventing downgrade attacks.", fix: "Send Strict-Transport-Security: max-age=31536000; includeSubDomains from your server or CDN." }, "HSTS security header is set");
  const known = [...new Set([...input.discovered, ...ok.map((p) => p.url)].map((u) => path(u).toLowerCase()))];
  const has = (re: RegExp) => known.some((p) => re.test(p));
  site("no-about", "trust", !has(/about|our-story|who-we-are|team|company/), { severity: "medium", title: "No About page found", why: "Google's quality raters look for who is behind a site (E-E-A-T). An About page with real people, credentials and history builds trust with visitors and search engines.", fix: "Publish an About page with the team, experience, credentials and story, and link it in the navigation." }, "About page found");
  site("no-contact", "trust", !has(/contact|get-in-touch|book|appointment|quote/), { severity: "medium", title: "No Contact page found", why: "Clear contact information is a basic trust signal for visitors and quality raters.", fix: "Add a Contact page with phone, email, address (if local) and a form, linked from every page." }, "Contact page found");
  site("no-privacy", "trust", !has(/privacy/), { severity: "low", title: "No privacy policy found", why: "A privacy policy is legally required in many places when you collect form data or use analytics, and it's a trust signal.", fix: "Publish a privacy policy and link it in the footer." }, "Privacy policy found");
  const anyTel = ok.some((p) => p.hasTel);
  site("no-tel", "trust", !anyTel, { severity: "low", title: "No click-to-call phone links", why: "On mobile, a tappable phone number turns local searchers into calls instantly.", fix: 'Wrap phone numbers in <a href="tel:+1…"> links, especially in the header and on contact pages.' }, "Click-to-call phone links present");
  const articlesAll = ok.filter((p) => /\/(blog|news|articles?|insights|posts?)\/.+/i.test(path(p.url)));
  rule("no-author", "trust", "low", "Articles don't name an author", "Articles name their author", "Bylines linked to an author bio show first-hand expertise, a core part of Google's E-E-A-T guidance.", "Add a visible byline linking to an author page, plus author in the Article schema.", (p) => !p.author, articlesAll);

  // ── Social sharing ───────────────────────────────────────────────────────────────────────────
  rule("og-missing", "social", (c) => (c / n > 0.5 ? "medium" : "low"), "Pages are missing Open Graph tags", "Pages have Open Graph tags", "og:title, og:description and og:image control how links look when shared on LinkedIn, Facebook, iMessage and Slack.", "Add og:title, og:description, og:image (1200×630) and og:url to every page.", (p) => !p.og.title || !p.og.image);
  rule("twitter-card", "social", "low", "No Twitter/X card tags", "Twitter/X card tags present", "Without twitter:card, links shared on X show as plain text.", 'Add <meta name="twitter:card" content="summary_large_image">.', (p) => !p.twitterCard);

  // Competitors (from the SERP snapshot)
  const competitors: Competitor[] = input.pages
    .filter((p) => p.role === "competitor")
    .map((p) => {
      const sr = input.serp?.find((s) => normalize(s.url) === p.requestedUrl || normalize(s.url) === p.url);
      let domain = "";
      try {
        domain = bareHost(new URL(p.url || p.requestedUrl).hostname);
      } catch {
        /* keep empty */
      }
      return { url: p.url, domain, position: sr?.position ?? 0, title: p.title, words: p.words, headings: p.headings.length, h1: p.h1[0] ?? null, schema: p.schema.types, images: p.images.total, internal: new Set(p.internalLinks.map((l) => l.href)).size, readability: p.readability, error: p.status >= 400 ? `HTTP ${p.status}` : p.error };
    })
    .sort((a, b) => a.position - b.position);
  const ownPosition = input.serp?.find((s) => {
    try {
      return bareHost(new URL(s.url).hostname) === siteHost;
    } catch {
      return false;
    }
  })?.position ?? null;
  if (keyword && input.serp) {
    checked.add("content");
    const target = ok.find((p) => p.url === keywordRows[0]?.url) ?? home;
    const valid = competitors.filter((c) => !c.error && c.words > 0);
    if (target && valid.length >= 2) {
      const avg = Math.round(valid.reduce((s, c) => s + c.words, 0) / valid.length);
      if (target.words < avg * 0.6) add({ id: "serp-depth", category: "content", severity: "medium", title: `Your page is much shorter than the pages ranking for "${keyword}"`, why: `Top results average about ${avg.toLocaleString()} words; your best page has about ${target.words.toLocaleString()}. Length isn't a ranking factor itself, but it usually means competitors answer more of the searcher's questions.`, fix: "Compare the competitor pages' sections and add what's missing: pricing, process, FAQs, examples, proof and local detail.", pages: [target.url] });
    }
  }

  // ── Scores ───────────────────────────────────────────────────────────────────────────────────
  const penalty = (i: Issue) => SEV_WEIGHT[i.severity] * (i.of && i.pages.length ? 0.45 + 0.55 * Math.min(1, i.pages.length / i.of) : 1);
  const categories = CATEGORIES.map((c) => {
    const list = issues.filter((i) => i.category === c.id);
    const has = checked.has(c.id) || list.length > 0;
    return { id: c.id, label: c.label, score: has ? Math.max(0, Math.round(100 - list.reduce((s, i) => s + penalty(i), 0))) : null, issues: list.length, weight: c.weight };
  });
  const scored = categories.filter((c) => c.score != null);
  // Weighted average, pulled toward the weakest area: one badly broken area (say, indexing) can't be
  // hidden by good scores elsewhere.
  const avg = scored.length ? scored.reduce((s, c) => s + c.score! * c.weight, 0) / scored.reduce((s, c) => s + c.weight, 0) : 0;
  const weakest = scored.length ? Math.min(...scored.map((c) => c.score!)) : 0;
  const score = scored.length ? Math.round(0.72 * avg + 0.28 * weakest) : 0;
  issues.sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity) || penalty(b) - penalty(a));

  // ── Summaries ────────────────────────────────────────────────────────────────────────────────
  const pageIssues = new Map<string, string[]>();
  issues.forEach((i) => i.pages.forEach((u) => pageIssues.set(u, [...(pageIssues.get(u) ?? []), i.id])));
  const pages: PageSummary[] = all.map((p) => ({
    url: p.url,
    status: p.status,
    title: p.title,
    description: p.description,
    canonical: p.canonicals[0] ?? null,
    noindex: p.noindex,
    h1: p.h1,
    headings: p.headings.slice(0, 40),
    words: p.words,
    readability: p.readability,
    internal: new Set(p.internalLinks.map((l) => l.href)).size,
    inbound: inbound.get(p.url) ?? 0,
    external: p.externalLinks.length,
    images: p.images.total,
    missingAlt: p.images.missingAlt.length,
    schema: p.schema.types,
    htmlKb: Math.round(p.htmlBytes / 1024),
    depth: p.depth,
    og: !!(p.og.title && p.og.image),
    ogTitle: p.og.title,
    ogDescription: p.og.description,
    ogImage: p.og.image,
    issues: pageIssues.get(p.url) ?? [],
  }));

  const inv = new Map<string, number>();
  ok.forEach((p) => new Set(p.schema.types).forEach((t) => inv.set(t, (inv.get(t) ?? 0) + 1)));

  const freq = new Map<string, number>();
  ok.forEach((p) => {
    const t = tokens(p.text).filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
    t.forEach((w, i) => {
      freq.set(w, (freq.get(w) ?? 0) + 1);
      if (i && !STOP.has(t[i - 1])) freq.set(`${t[i - 1]} ${w}`, (freq.get(`${t[i - 1]} ${w}`) ?? 0) + 1.5);
    });
  });
  const topTerms = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([term, count]) => ({ term, count: Math.round(count) }));

  return {
    version: REPORT_VERSION,
    url: input.url,
    origin: probe.origin,
    domain: siteHost,
    keyword,
    location: input.location,
    createdAt: new Date().toISOString(),
    durationMs: Date.now() - input.startedAt,
    creditsUsed: input.creditsUsed,
    score,
    grade: grade(score),
    categories: categories.map(({ weight: _w, ...c }) => c),
    issues,
    passes,
    pages,
    discovered: input.discovered.length,
    stats: {
      pagesScanned: all.length,
      avgWords: Math.round(ok.reduce((s, p) => s + p.words, 0) / n),
      withSchema: withSchema.length,
      missingDescriptions: ok.filter((p) => !p.description).length,
      brokenPages: broken.length,
      imagesMissingAlt: missingAlt,
      totalImages,
      jsDependence,
    },
    site: {
      https: httpsOk,
      httpRedirect: probe.http.status ? `${probe.http.status}${probe.http.location ? ` → ${probe.http.location}` : ""}` : "no response",
      altHost: alt.status ? `${alt.host}: ${alt.status}${alt.location ? ` → ${alt.location}` : ""}` : `${alt.host}: doesn't resolve`,
      robots: { present: robotsPresent, blocksAll, bots: bots.map(({ critical: _c, ...b }) => b) },
      sitemap: { ...sm, sample: sm.sample.slice(0, 50) },
      llms: probe.llms.present,
      softNotFound: probe.notFound.status === 200,
      serverMs: probe.home.ms,
      headers: probe.home.headers,
    },
    schemaInventory: [...inv.entries()].sort((a, b) => b[1] - a[1]).map(([type, pages]) => ({ type, pages })),
    topTerms,
    keywordRows: keywordRows.slice(0, 15),
    serp: input.serp ? { results: input.serp, ownPosition } : null,
    competitors,
    speed: input.speed,
  };
}
