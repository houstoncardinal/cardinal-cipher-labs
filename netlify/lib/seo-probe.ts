// Plain-HTTP checks for the SEO analyzer (no JavaScript, like most crawlers): robots.txt, sitemap,
// llms.txt, http→https and www redirects, soft 404s, server timing and headers, and the raw homepage
// HTML (compared in the browser with Firecrawl's rendered HTML to detect JavaScript-only content).
const UA = "Mozilla/5.0 (compatible; CardinalSEOAudit/1.0; +https://www.visitcardinal.com)";

// ── Plain HTTP checks (no JavaScript): what crawlers that don't render see ──────────────────────
async function get(url: string, opts: { redirect?: RequestRedirect; maxBytes?: number; timeout?: number } = {}) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { redirect: opts.redirect ?? "follow", headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.8" }, signal: AbortSignal.timeout(opts.timeout ?? 4500) });
    const ms = Date.now() - t0;
    let body = "";
    if (opts.redirect !== "manual" && res.body) {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      const max = opts.maxBytes ?? 600_000;
      while (body.length < max) {
        const { done, value } = await reader.read();
        if (done) break;
        body += dec.decode(value, { stream: true });
      }
      reader.cancel().catch(() => {});
    }
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => (headers[k] = v));
    return { ok: res.ok, status: res.status, url: res.url || url, location: res.headers.get("location"), headers, body, ms };
  } catch (e) {
    return { ok: false, status: 0, url, location: null, headers: {} as Record<string, string>, body: "", ms: Date.now() - t0, error: (e as Error).name === "TimeoutError" ? "timed out" : "unreachable" };
  }
}

export async function probe(u: URL) {
  // Follow redirects first: "example.com" often redirects to "https://www.example.com/", and every
  // other check (www duplicate, http redirect, robots, sitemap) must run against the real site.
  const home = await get(u.href, { maxBytes: 900_000 });
  let final = u;
  try {
    const f = new URL(home.url);
    if (f.hostname.replace(/^www\./, "") === u.hostname.replace(/^www\./, "")) final = f;
  } catch {
    /* keep what was entered */
  }
  const origin = final.origin;
  const host = final.hostname;
  const altHost = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
  const [robots, llms, httpHome, altHome, missing] = await Promise.all([
    get(`${origin}/robots.txt`, { maxBytes: 60_000 }),
    get(`${origin}/llms.txt`, { maxBytes: 4_000 }),
    get(`http://${host}/`, { redirect: "manual", timeout: 3500 }),
    get(`${final.protocol}//${altHost}/`, { redirect: "manual", timeout: 3500 }),
    get(`${origin}/cardinal-audit-${Math.random().toString(36).slice(2, 10)}`, { maxBytes: 2_000, timeout: 3500 }),
  ]);
  const robotsText = robots.ok && !/<html/i.test(robots.body.slice(0, 500)) ? robots.body : "";
  const declared = [...robotsText.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  const sitemapUrl = declared[0] ?? `${origin}/sitemap.xml`;
  const sm = await get(sitemapUrl, { maxBytes: 1_500_000, timeout: 4000 });
  const isXml = sm.ok && /<(urlset|sitemapindex)/i.test(sm.body.slice(0, 3000));
  const locs = isXml ? [...sm.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]) : [];
  const lastmods = isXml ? [...sm.body.matchAll(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/gi)].map((m) => m[1]).sort() : [];
  const pick = (h: Record<string, string>, keys: string[]) => Object.fromEntries(keys.filter((k) => h[k]).map((k) => [k, h[k]]));
  return {
    origin,
    robots: { status: robots.status, text: robotsText.slice(0, 20_000), declaredSitemaps: declared },
    sitemap: {
      url: sitemapUrl,
      status: sm.status,
      valid: isXml,
      index: isXml && /<sitemapindex/i.test(sm.body.slice(0, 3000)),
      count: locs.length,
      sample: locs.slice(0, 500),
      newestLastmod: lastmods.at(-1) ?? null,
      withLastmod: lastmods.length,
    },
    llms: { status: llms.status, present: llms.ok && !/<html/i.test(llms.body.slice(0, 300)) && llms.body.trim().length > 20 },
    home: {
      status: home.status,
      finalUrl: home.url,
      ms: home.ms,
      error: (home as { error?: string }).error,
      headers: pick(home.headers, ["content-type", "x-robots-tag", "strict-transport-security", "cache-control", "content-encoding", "server", "x-powered-by", "link", "content-security-policy", "x-frame-options"]),
      html: trimHtml(home.body),
    },
    http: { status: httpHome.status, location: httpHome.location },
    altHost: { host: altHost, status: altHome.status, location: altHome.location },
    notFound: { status: missing.status },
  };
}

/** Keep everything SEO-relevant (head, structure, text, links, images, JSON-LD); drop script and style bodies. */
export function trimHtml(html: string, max = 500_000) {
  if (!html) return "";
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs: string, inner: string) => (/application\/ld\+json/i.test(attrs) ? m : `<script${attrs}${inner.trim() ? ` data-inline-bytes="${inner.length}"` : ""}></script>`))
    .replace(/<style\b([^>]*)>[\s\S]*?<\/style>/gi, "<style$1></style>")
    .replace(/<svg\b([^>]*)>[\s\S]*?<\/svg>/gi, "<svg$1></svg>")
    .replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{100,}/gi, "data:truncated")
    // Styling attributes carry no SEO signal and can be most of a page's weight (utility CSS classes).
    // Images keep theirs: the analyzer reads aspect-ratio classes as reserved dimensions.
    .replace(/<(?!img\b)([a-z][a-z0-9-]*)\b([^>]*)>/gi, (_m, tag: string, attrs: string) => `<${tag}${attrs.replace(/\s(?:class|style|data-(?!inline-bytes)[\w-]+)\s*=\s*(?:"[^"]*"|'[^']*')/gi, "")}>`)
    .slice(0, max);
}

