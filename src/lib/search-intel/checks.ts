// Checks that run in the admin's browser: a full site audit (crawls every page in the sitemap,
// same origin, so nothing leaves the site) and PageSpeed Insights / Core Web Vitals.
import type { CrawlPage, CrawlSnapshot, SpeedResult } from "./types";

const sameOrigin = (u: string) => {
  const url = new URL(u, location.origin);
  return location.origin + url.pathname + url.search;
};

async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>, onEach?: () => void) {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const n = i++;
        out[n] = await fn(items[n]);
        onEach?.();
      }
    }),
  );
  return out;
}

export async function sitemapUrls(): Promise<string[]> {
  const read = async (path: string): Promise<string[]> => {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`Couldn't read ${path} (${res.status})`);
    const doc = new DOMParser().parseFromString(await res.text(), "application/xml");
    const nested = [...doc.querySelectorAll("sitemap > loc")].map((l) => l.textContent!.trim());
    if (nested.length) return (await Promise.all(nested.map((u) => read(new URL(u).pathname)))).flat();
    return [...doc.querySelectorAll("url > loc")].map((l) => l.textContent!.trim());
  };
  return read("/sitemap.xml");
}

function parsePage(url: string, status: number, html: string, ms: number): CrawlPage {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const meta = (sel: string) => doc.querySelector(sel)?.getAttribute("content")?.trim() || null;
  const schemaTypes = new Set<string>();
  const collect = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(collect);
    else if (node && typeof node === "object") {
      const n = node as Record<string, unknown>;
      if (n["@type"]) [n["@type"]].flat().forEach((t) => schemaTypes.add(String(t)));
      if (n["@graph"]) collect(n["@graph"]);
    }
  };
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      collect(JSON.parse(s.textContent ?? ""));
    } catch {
      /* ignore invalid JSON-LD (reported by Google's tools) */
    }
  });
  const main = doc.querySelector("main") ?? doc.body;
  main?.querySelectorAll("script, style, noscript").forEach((n) => n.remove());
  const words = (main?.textContent ?? "").split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
  const links = new Set<string>();
  doc.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href")!;
    if (/^(mailto:|tel:|sms:|javascript:|#)/i.test(href)) return;
    try {
      const u = new URL(href, url);
      const site = new URL(url);
      if (u.hostname.replace(/^www\./, "") !== site.hostname.replace(/^www\./, "")) return;
      if (u.pathname.startsWith("/admin") || u.pathname.startsWith("/.netlify")) return;
      links.add(u.origin + u.pathname);
    } catch {
      /* ignore */
    }
  });
  return {
    url,
    status,
    title: doc.querySelector("title")?.textContent?.trim() || null,
    description: meta('meta[name="description"]'),
    h1: [...doc.querySelectorAll("h1")].map((h) => h.textContent!.trim().replace(/\s+/g, " ")).filter(Boolean),
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
    robots: meta('meta[name="robots"]'),
    words,
    imagesMissingAlt: [...doc.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length,
    schemaTypes: [...schemaTypes],
    internalLinks: [...links],
    ms,
  };
}

/** Crawls the sitemap, then checks every internal link found on those pages. */
export async function runCrawl(onProgress: (done: number, total: number, label: string) => void): Promise<CrawlSnapshot> {
  const urls = await sitemapUrls();
  let done = 0;
  const total = urls.length;
  onProgress(0, total, "Reading pages");
  const pages = await pool(
    urls,
    6,
    async (url) => {
      const t = performance.now();
      try {
        const res = await fetch(sameOrigin(url), { cache: "no-store", redirect: "manual" });
        const html = res.type === "opaqueredirect" ? "" : await res.text();
        return parsePage(url, res.type === "opaqueredirect" ? 301 : res.status, html, Math.round(performance.now() - t));
      } catch {
        return parsePage(url, 0, "", 0);
      }
    },
    () => onProgress(++done, total, "Reading pages"),
  );

  // Internal links not already crawled
  const known = new Map(pages.map((p) => [p.url.replace(/\/$/, ""), p.status]));
  const from = new Map<string, string[]>();
  for (const p of pages) for (const l of p.internalLinks) from.set(l, [...(from.get(l) ?? []), p.url]);
  const toCheck = [...from.keys()].filter((l) => !known.has(l.replace(/\/$/, "")));
  let checked = 0;
  const statuses = await pool(
    toCheck,
    8,
    async (l) => {
      try {
        const res = await fetch(sameOrigin(l), { method: "GET", cache: "no-store" });
        return res.status;
      } catch {
        return 0;
      }
    },
    () => onProgress(++checked, toCheck.length, "Checking links"),
  );
  const status = new Map(toCheck.map((l, i) => [l, statuses[i]]));
  const brokenLinks = [...from.entries()]
    .map(([url, src]) => ({ url, status: status.get(url) ?? known.get(url.replace(/\/$/, "")) ?? 200, from: src }))
    .filter((b) => b.status >= 400 || b.status === 0);
  return { pages, brokenLinks, finishedAt: new Date().toISOString() };
}

type Audit = { id: string; title: string; details?: { type?: string; overallSavingsMs?: number } };

// ── PageSpeed Insights ───────────────────────────────────────────────────────────────────────────
// Without a key, requests share Google's anonymous daily quota (usually used up). The key saved in
// /admin/connections is a browser key restricted to this site; the public audit config hands it out.
let psiKey: Promise<string | null> | null = null;
function pageSpeedKey() {
  if (!psiKey)
    psiKey = fetch("/.netlify/functions/seo-audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "config" }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j?.psiKey as string | null) ?? null)
      .catch(() => null);
  return psiKey;
}

export async function runSpeed(url: string, strategy: "mobile" | "desktop"): Promise<SpeedResult> {
  const p = new URLSearchParams({ url, strategy });
  const key = await pageSpeedKey();
  if (key) p.set("key", key);
  for (const c of ["performance", "seo", "accessibility", "best-practices"]) p.append("category", c);
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${p}`);
    const j = await res.json();
    if (!res.ok) throw new Error(res.status === 429 ? (key ? "Google's PageSpeed limit was reached. Try again in a few minutes." : "Google's shared PageSpeed quota is used up. Add a free PageSpeed API key in Admin → Connections.") : (j.error?.message ?? `PageSpeed error ${res.status}`));
    const lh = j.lighthouseResult;
    const a = lh.audits;
    const exp = j.loadingExperience?.metrics ? j.loadingExperience : j.originLoadingExperience;
    const fm = exp?.metrics ?? {};
    return {
      url,
      strategy,
      scores: {
        performance: lh.categories.performance?.score,
        seo: lh.categories.seo?.score,
        accessibility: lh.categories.accessibility?.score,
        bestPractices: lh.categories["best-practices"]?.score,
      },
      field: exp?.metrics
        ? {
            lcp: fm.LARGEST_CONTENTFUL_PAINT_MS?.percentile,
            inp: fm.INTERACTION_TO_NEXT_PAINT?.percentile,
            cls: fm.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile != null ? fm.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile / 100 : undefined,
            fcp: fm.FIRST_CONTENTFUL_PAINT_MS?.percentile,
            ttfb: fm.EXPERIMENTAL_TIME_TO_FIRST_BYTE?.percentile,
            category: exp.overall_category,
            origin: exp === j.originLoadingExperience,
          }
        : undefined,
      lab: {
        lcp: a["largest-contentful-paint"]?.numericValue,
        cls: a["cumulative-layout-shift"]?.numericValue,
        tbt: a["total-blocking-time"]?.numericValue,
        si: a["speed-index"]?.numericValue,
      },
      opportunities: Object.values(a as Record<string, Audit>)
        .filter((x) => x.details?.type === "opportunity" && (x.details.overallSavingsMs ?? 0) > 100)
        .sort((x, y) => (y.details?.overallSavingsMs ?? 0) - (x.details?.overallSavingsMs ?? 0))
        .slice(0, 6)
        .map((x) => ({ id: x.id, title: x.title, savingsMs: Math.round(x.details?.overallSavingsMs ?? 0) })),
    };
  } catch (e) {
    return { url, strategy, scores: {}, opportunities: [], error: (e as Error).message };
  }
}
