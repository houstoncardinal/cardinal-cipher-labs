// Firecrawl API access shared by the admin analyzer (firecrawl-api) and the public audit tool
// (seo-audit). The key comes from FIRECRAWL_API_KEY or the encrypted copy saved in /admin.
import { HttpError, db, decrypt } from "./google";
import { trimHtml } from "./seo-probe";

const FC = "https://api.firecrawl.dev/v2";

// ── Key ──────────────────────────────────────────────────────────────────────────────────────────
let cached: { key: string; source: "env" | "saved"; hint: string } | null | undefined;
export async function loadKey(fresh = false) {
  if (cached !== undefined && !fresh) return cached;
  const env = process.env.FIRECRAWL_API_KEY?.trim();
  if (env) return (cached = { key: env, source: "env", hint: env.slice(-4) });
  const row = (await db("api_keys?provider=eq.firecrawl&select=key_enc,key_hint").catch(() => null))?.[0];
  if (!row) return (cached = null);
  try {
    return (cached = { key: decrypt(row.key_enc), source: "saved", hint: row.key_hint ?? "" });
  } catch {
    return (cached = null);
  }
}
export async function needKey() {
  const k = await loadKey();
  if (!k) throw new HttpError(412, "Add your Firecrawl API key first.");
  return k.key;
}

export async function firecrawl<T = any>(method: "GET" | "POST", path: string, body?: unknown, key?: string, timeoutMs = 8500): Promise<T> {
  const k = key ?? (await needKey());
  let res: Response;
  try {
    res = await fetch(path.startsWith("http") ? path : `${FC}${path}`, {
      method,
      headers: { authorization: `Bearer ${k}`, "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw new HttpError(504, (e as Error).name === "TimeoutError" ? "Firecrawl took too long to answer. Try again." : "Couldn't reach Firecrawl.");
  }
  const text = await res.text();
  let j: any = null;
  try {
    j = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok || j?.success === false) {
    if (res.status === 401) throw new HttpError(400, "Firecrawl rejected this API key. Check it in your Firecrawl dashboard.");
    if (res.status === 402) throw new HttpError(402, "Your Firecrawl account is out of credits. Add credits or upgrade at firecrawl.dev.");
    if (res.status === 429) throw new HttpError(429, "Firecrawl's rate limit was reached. Wait a minute and try again.");
    throw new HttpError(502, `Firecrawl: ${j?.error ?? `error ${res.status}`}`);
  }
  return j as T;
}

// ── URL safety: public http(s) sites only ────────────────────────────────────────────────────────
export function publicUrl(raw: unknown): URL {
  let s = String(raw ?? "").trim();
  if (!s) throw new HttpError(400, "Enter a website address.");
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    throw new HttpError(400, "That doesn't look like a website address.");
  }
  const h = u.hostname.toLowerCase();
  const privateIp = /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h.includes(":");
  if (!["http:", "https:"].includes(u.protocol) || !h.includes(".") || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || privateIp) {
    throw new HttpError(400, "Enter a public website address.");
  }
  u.hash = "";
  return u;
}


/** Poll a batch scrape; when it's done, return every page with its HTML trimmed to fit the response. */
export async function batchResult(id: string) {
  let r = await firecrawl<any>("GET", `/batch/scrape/${id}`, undefined, undefined, 8000);
  const head = { status: r.status as string, total: r.total ?? 0, completed: r.completed ?? 0, creditsUsed: r.creditsUsed ?? 0 };
  if (head.status === "failed") throw new HttpError(502, "Firecrawl couldn't finish the scan. Try again.");
  if (head.status !== "completed") return head;
  const data: any[] = [...(r.data ?? [])];
  for (let guard = 0; r.next && guard < 10; guard++) {
    r = await firecrawl<any>("GET", r.next, undefined, undefined, 6000);
    data.push(...(r.data ?? []));
  }
  // Netlify responses top out around 6 MB: share a 4.5 MB budget across the pages
  const perPage = Math.max(60_000, Math.floor(4_500_000 / Math.max(1, data.length)));
  const pages = data.map((d) => {
    const m = d.metadata ?? {};
    return {
      url: m.url ?? m.sourceURL ?? "",
      sourceURL: m.sourceURL ?? m.url ?? "",
      statusCode: m.statusCode ?? 0,
      error: m.error ?? null,
      contentType: m.contentType ?? null,
      html: trimHtml(d.rawHtml ?? d.html ?? "", perPage),
      htmlBytes: (d.rawHtml ?? "").length,
      links: Array.isArray(d.links) ? d.links.slice(0, 600) : [],
    };
  });
  return { ...head, pages };
}

export async function mapSite(origin: string, limit: number) {
  const r = await firecrawl<{ links: ({ url: string; title?: string; description?: string } | string)[] }>("POST", "/map", { url: origin, limit, sitemap: "include", ignoreQueryParameters: true, includeSubdomains: false, timeout: 8000 });
  return (r.links ?? []).map((l) => (typeof l === "string" ? { url: l } : l)).filter((l) => l?.url);
}

export async function searchWeb(query: string, location: string) {
  const r = await firecrawl<{ data: { web?: { url: string; title?: string; description?: string; position?: number }[] } }>("POST", "/search", { query, limit: 10, sources: [{ type: "web" }], country: "US", ...(location ? { location } : {}), timeout: 8000 });
  return (r.data?.web ?? []).map((w, i) => ({ url: w.url, title: w.title ?? "", description: w.description ?? "", position: w.position ?? i + 1 }));
}

export async function startBatch(urls: string[]) {
  const r = await firecrawl<{ id: string; invalidURLs?: string[] }>("POST", "/batch/scrape", {
    urls,
    formats: ["rawHtml", "links"],
    onlyMainContent: false,
    ignoreInvalidURLs: true,
    blockAds: true,
    removeBase64Images: true,
    maxAge: 600_000, // reuse a scrape from the last 10 minutes, otherwise fetch fresh
    timeout: 45_000,
    location: { country: "US", languages: ["en-US"] },
  });
  return { id: r.id, invalid: r.invalidURLs ?? [] };
}

// ── Google PageSpeed Insights key ────────────────────────────────────────────────────────────────
// A browser key (Google's intended use: restricted to this site's referrer and the PageSpeed API),
// handed to the audit page through the public config. Stored encrypted like the Firecrawl key.
let psiCached: { key: string; source: "env" | "saved"; hint: string } | null | undefined;
export async function loadPageSpeedKey(fresh = false) {
  if (psiCached !== undefined && !fresh) return psiCached;
  const env = process.env.PAGESPEED_API_KEY?.trim();
  if (env) return (psiCached = { key: env, source: "env", hint: env.slice(-4) });
  const row = (await db("api_keys?provider=eq.pagespeed&select=key_enc,key_hint").catch(() => null))?.[0];
  if (!row) return (psiCached = null);
  try {
    return (psiCached = { key: decrypt(row.key_enc), source: "saved", hint: row.key_hint ?? "" });
  } catch {
    return (psiCached = null);
  }
}

/** Quick check (no real test is run): Google rejects bad keys and disabled APIs before doing any work. */
export async function checkPageSpeedKey(key: string, referer: string) {
  let res: Response;
  try {
    res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=not-a-url&key=${encodeURIComponent(key)}`, { headers: { referer }, signal: AbortSignal.timeout(7000) });
  } catch {
    throw new HttpError(504, "Couldn't reach Google to check the key. Try again.");
  }
  const msg = ((await res.json().catch(() => ({}))) as { error?: { message?: string } }).error?.message ?? "";
  if (/API key not valid|API_KEY_INVALID/i.test(msg)) throw new HttpError(400, "Google says this API key isn't valid. Copy it again from Google Cloud → Credentials.");
  if (/has not been used|is disabled|SERVICE_DISABLED/i.test(msg)) throw new HttpError(400, "The PageSpeed Insights API isn't enabled for this key's project. Enable it in Google Cloud, wait a minute, then save again.");
  if (res.status === 403 && /referer|referrer/i.test(msg)) throw new HttpError(400, "This key is restricted to other websites. Add www.visitcardinal.com/* under Website restrictions, then save again.");
}
