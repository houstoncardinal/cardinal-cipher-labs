// Server-side Google integration for /admin: OAuth tokens, Search Console, Analytics 4 and the
// sync that stores organized data and insights in Supabase. Used by the google-* functions.
//
// Netlify → Site configuration → Environment variables (functions scope):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET   optional; the OAuth client. Normally pasted into /admin/connections
//                                             instead (stored encrypted in public.google_app)
//   SUPABASE_SERVICE_ROLE_KEY                 already set for visitor tracking
//   GOOGLE_TOKEN_SECRET                       optional; encrypts the stored refresh token
//                                             (defaults to a key derived from the service role key)
//   GA4_MEASUREMENT_ID                        optional; picks the GA4 property automatically (default G-5WQGDP322T)
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { ga4Insights, gscInsights } from "../../src/lib/search-intel/engine";
import type { Ga4Snapshot, GaMetrics, GaRow, GscSnapshot, Inspection, Metrics, Realtime, Row } from "../../src/lib/search-intel/types";

export const SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
];
export const CALLBACK_PATH = "/.netlify/functions/google-oauth-callback";

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const env = (k: string) => process.env[k];
export const supabaseUrl = () => env("SUPABASE_URL") ?? env("VITE_SUPABASE_URL") ?? "";
const anonKey = () => env("SUPABASE_ANON_KEY") ?? env("VITE_SUPABASE_PUBLISHABLE_KEY") ?? "";
const serviceKey = () => env("SUPABASE_SERVICE_ROLE_KEY") ?? "";
export const serverReady = () => !!(serviceKey() && supabaseUrl());

/** The Google OAuth client: Netlify env vars if set, otherwise the keys saved in /admin. */
export async function appCreds(): Promise<{ id: string; secret: string } | null> {
  if (env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET")) return { id: env("GOOGLE_CLIENT_ID")!, secret: env("GOOGLE_CLIENT_SECRET")! };
  if (!serverReady()) return null;
  const rows = await db("google_app?id=eq.1&select=client_id,client_secret_enc").catch(() => null);
  const row = rows?.[0];
  if (!row) return null;
  try {
    return { id: row.client_id, secret: decrypt(row.client_secret_enc) };
  } catch {
    return null;
  }
}
export const googleConfigured = async () => !!(await appCreds());
async function needCreds() {
  const c = await appCreds();
  if (!c) throw new HttpError(503, "Add your Google keys on the Connections page first.");
  return c;
}

// ── Admin check: the caller's Supabase session must belong to an admin ─────────────────────────────
export async function requireAdmin(req: Request) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token || !supabaseUrl()) throw new HttpError(401, "Sign in again.");
  const res = await fetch(`${supabaseUrl()}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: { apikey: anonKey(), authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: "{}",
  });
  if (!res.ok || (await res.json()) !== true) throw new HttpError(401, "Sign in again.");
}

// ── Secrets ──────────────────────────────────────────────────────────────────────────────────────
const secret = (purpose: string) => createHash("sha256").update(`${env("GOOGLE_TOKEN_SECRET") ?? serviceKey()}:${purpose}`).digest();

export function encrypt(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", secret("token"), iv);
  const data = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
export function decrypt(blob: string) {
  const [iv, tag, data] = blob.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = createDecipheriv("aes-256-gcm", secret("token"), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}

/** HMAC of `value` for a purpose (public audit tokens, visitor fingerprints). Not reversible. */
export const sign = (purpose: string, value: string) => createHmac("sha256", secret(purpose)).update(value).digest("base64url");

/** OAuth state: signed, expires in 10 minutes, remembers the site origin for the redirect URI. */
export function signState(origin: string) {
  const body = Buffer.from(JSON.stringify({ o: origin, e: Date.now() + 10 * 60_000, n: randomBytes(8).toString("hex") })).toString("base64url");
  return `${body}.${createHmac("sha256", secret("state")).update(body).digest("base64url")}`;
}
export function readState(state: string): { origin: string } | null {
  const [body, sig] = state.split(".");
  if (!body || !sig) return null;
  const want = createHmac("sha256", secret("state")).update(body).digest();
  const got = Buffer.from(sig, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  const v = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  return v.e > Date.now() ? { origin: v.o } : null;
}

export async function authUrl(origin: string) {
  const { id } = await needCreds();
  const p = new URLSearchParams({
    client_id: id,
    redirect_uri: origin + CALLBACK_PATH,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state: signState(origin),
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

// ── Supabase (service role) ──────────────────────────────────────────────────────────────────────
export async function db(path: string, init: RequestInit & { prefer?: string } = {}) {
  const res = await fetch(`${supabaseUrl()}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey(),
      authorization: `Bearer ${serviceKey()}`,
      "content-type": "application/json",
      ...(init.prefer ? { prefer: init.prefer } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Database: ${res.status} ${(await res.text()).slice(0, 300)}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export type Connection = {
  google_email: string | null;
  refresh_token_enc: string;
  scopes: string | null;
  gsc_site: string | null;
  ga4_property: string | null;
  ga4_property_name: string | null;
  connected_at: string;
  last_sync_at: string | null;
  last_sync_status: string | null;
  last_sync_error: string | null;
};

export async function getConnection(): Promise<Connection | null> {
  const rows = await db("google_connection?id=eq.1&select=*");
  return rows?.[0] ?? null;
}
export const saveConnection = (patch: Partial<Connection>) => db("google_connection?id=eq.1", { method: "PATCH", body: JSON.stringify(patch) });

// ── Google tokens & requests ─────────────────────────────────────────────────────────────────────
let cached: { token: string; exp: number; for: string } | null = null;

export async function exchangeCode(code: string, origin: string) {
  const app = await needCreds();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: app.id,
      client_secret: app.secret,
      redirect_uri: origin + CALLBACK_PATH,
      grant_type: "authorization_code",
    }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error_description ?? body.error ?? "Token exchange failed");
  return body as { access_token: string; refresh_token?: string; id_token?: string; scope: string; expires_in: number };
}

export async function accessToken(conn: Connection) {
  if (cached && cached.for === conn.refresh_token_enc && cached.exp > Date.now() + 60_000) return cached.token;
  const app = await needCreds();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: decrypt(conn.refresh_token_enc),
      client_id: app.id,
      client_secret: app.secret,
      grant_type: "refresh_token",
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    throw new HttpError(
      409,
      body.error === "invalid_grant" ? "Google access expired or was revoked. Reconnect your Google account." : (body.error_description ?? "Couldn't refresh Google access."),
    );
  }
  cached = { token: body.access_token, exp: Date.now() + body.expires_in * 1000, for: conn.refresh_token_enc };
  return cached.token;
}

export async function google<T = any>(token: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    headers: { authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg: string = data?.error?.message ?? `${res.status}`;
    if (/has not been used|is disabled/i.test(msg)) throw new HttpError(424, `A Google API is turned off in your Google Cloud project: ${msg.split(". ")[0]}.`);
    throw new HttpError(res.status === 403 ? 403 : 502, msg);
  }
  return data as T;
}

// ── Properties ───────────────────────────────────────────────────────────────────────────────────
const GSC = "https://searchconsole.googleapis.com/webmasters/v3";
const ADMIN = "https://analyticsadmin.googleapis.com/v1beta";
const DATA = "https://analyticsdata.googleapis.com/v1beta";

export async function listProperties(token: string): Promise<{ gsc: { site: string; permission: string }[]; ga4: { property: string; name: string }[]; errors: string[] }> {
  const [sites, accounts] = await Promise.all([
    google(token, `${GSC}/sites`).catch((e) => ({ error: e.message })),
    google(token, `${ADMIN}/accountSummaries?pageSize=200`).catch((e) => ({ error: e.message })),
  ]);
  return {
    gsc: (sites.siteEntry ?? [])
      .filter((s: any) => s.permissionLevel !== "siteUnverifiedUser")
      .map((s: any) => ({ site: s.siteUrl as string, permission: s.permissionLevel as string })),
    ga4: (accounts.accountSummaries ?? []).flatMap((a: any) =>
      (a.propertySummaries ?? []).map((p: any) => ({ property: p.property as string, name: `${p.displayName} (${a.displayName})` })),
    ),
    errors: [sites.error, accounts.error].filter(Boolean) as string[],
  };
}

/** Picks the Search Console property and GA4 property for this website automatically. */
export async function autoSelect(token: string, origin: string) {
  const props = await listProperties(token);
  const host = new URL(origin).hostname.replace(/^www\./, "");
  const gsc =
    props.gsc.find((s) => s.site === `sc-domain:${host}`) ??
    props.gsc.find((s) => s.site.includes(`//www.${host}`)) ??
    props.gsc.find((s) => s.site.includes(host)) ??
    null;
  const measurementId = env("GA4_MEASUREMENT_ID") ?? "G-5WQGDP322T";
  let ga4: { property: string; name: string } | null = null;
  for (const p of props.ga4.slice(0, 25)) {
    const streams = await google(token, `${ADMIN}/${p.property}/dataStreams`).catch(() => null);
    if (streams?.dataStreams?.some((s: any) => s.webStreamData?.measurementId === measurementId)) {
      ga4 = p;
      break;
    }
  }
  if (!ga4 && props.ga4.length === 1) ga4 = props.ga4[0];
  return { gsc_site: gsc?.site ?? null, ga4_property: ga4?.property ?? null, ga4_property_name: ga4?.name ?? null };
}

// ── Search Console sync ──────────────────────────────────────────────────────────────────────────
const day = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);
const m = (r: any): Metrics => ({ clicks: r?.clicks ?? 0, impressions: r?.impressions ?? 0, ctr: r?.ctr ?? 0, position: r?.position ?? 0 });

async function searchAnalytics(token: string, site: string, body: Record<string, unknown>) {
  const res = await google(token, `${GSC}/sites/${encodeURIComponent(site)}/searchAnalytics/query`, { type: "web", dataState: "final", ...body });
  return (res.rows ?? []) as ({ keys: string[] } & Metrics)[];
}

function merge<K extends string>(key: K, cur: ({ keys: string[] } & Metrics)[], prev: ({ keys: string[] } & Metrics)[]): Row<K>[] {
  const before = new Map(prev.map((r) => [r.keys[0], m(r)]));
  return cur.map((r) => ({ [key]: r.keys[0], ...m(r), prev: before.get(r.keys[0]) }) as Row<K>);
}

export async function syncGsc(token: string, site: string, tracked: string[]): Promise<GscSnapshot> {
  const end = addDays(new Date(), -3);
  const start = addDays(end, -27);
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -27);
  const cur = { startDate: day(start), endDate: day(end) };
  const prev = { startDate: day(prevStart), endDate: day(prevEnd) };
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const [totCur, totPrev, daily, qCur, qPrev, pCur, pPrev, qp, dCur, dPrev, cCur, cPrev, kw, sm] = await Promise.all([
    searchAnalytics(token, site, { ...cur }),
    searchAnalytics(token, site, { ...prev }),
    searchAnalytics(token, site, { startDate: day(addDays(end, -89)), endDate: day(end), dimensions: ["date"], rowLimit: 200 }),
    searchAnalytics(token, site, { ...cur, dimensions: ["query"], rowLimit: 500 }),
    searchAnalytics(token, site, { ...prev, dimensions: ["query"], rowLimit: 1000 }),
    searchAnalytics(token, site, { ...cur, dimensions: ["page"], rowLimit: 500 }),
    searchAnalytics(token, site, { ...prev, dimensions: ["page"], rowLimit: 1000 }),
    searchAnalytics(token, site, { ...cur, dimensions: ["query", "page"], rowLimit: 2500 }),
    searchAnalytics(token, site, { ...cur, dimensions: ["device"] }),
    searchAnalytics(token, site, { ...prev, dimensions: ["device"] }),
    searchAnalytics(token, site, { ...cur, dimensions: ["country"], rowLimit: 15 }),
    searchAnalytics(token, site, { ...prev, dimensions: ["country"], rowLimit: 50 }),
    tracked.length
      ? searchAnalytics(token, site, {
          startDate: day(addDays(end, -89)),
          endDate: day(end),
          dimensions: ["date", "query"],
          rowLimit: 5000,
          dimensionFilterGroups: [{ filters: [{ dimension: "query", operator: "includingRegex", expression: `^(${tracked.map(esc).join("|")})$` }] }],
        })
      : Promise.resolve([]),
    google(token, `${GSC}/sites/${encodeURIComponent(site)}/sitemaps`).catch(() => ({ sitemap: [] })),
  ]);

  return {
    site,
    range: { start: cur.startDate, end: cur.endDate, prevStart: prev.startDate, prevEnd: prev.endDate },
    totals: { cur: m(totCur[0]), prev: m(totPrev[0]) },
    daily: daily.map((r) => ({ date: r.keys[0], ...m(r) })),
    queries: merge("query", qCur, qPrev),
    pages: merge("page", pCur, pPrev),
    queryPages: qp.map((r) => ({ query: r.keys[0], page: r.keys[1], ...m(r) })),
    devices: merge("device", dCur, dPrev),
    countries: merge("country", cCur, cPrev),
    keywords: tracked.map((k) => ({
      keyword: k,
      daily: kw
        .filter((r) => r.keys[1].toLowerCase() === k.toLowerCase())
        .map((r) => ({ date: r.keys[0], position: r.position, clicks: r.clicks, impressions: r.impressions }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    })),
    sitemaps: (sm.sitemap ?? []).map((s: any) => ({
      path: s.path,
      lastSubmitted: s.lastSubmitted,
      lastDownloaded: s.lastDownloaded,
      isPending: s.isPending,
      errors: Number(s.errors ?? 0),
      warnings: Number(s.warnings ?? 0),
      submitted: (s.contents ?? []).reduce((n: number, c: any) => n + Number(c.submitted ?? 0), 0),
    })),
  };
}

// ── Analytics 4 sync ─────────────────────────────────────────────────────────────────────────────
const GA_METRICS = ["sessions", "totalUsers", "newUsers", "engagedSessions", "engagementRate", "keyEvents", "screenPageViews", "averageSessionDuration"];
const RANGES = [
  { startDate: "28daysAgo", endDate: "yesterday", name: "cur" },
  { startDate: "56daysAgo", endDate: "29daysAgo", name: "prev" },
];
const emptyGa = (): GaMetrics => ({ sessions: 0, users: 0, newUsers: 0, engagedSessions: 0, engagementRate: 0, keyEvents: 0, views: 0, avgDuration: 0 });
function gaMetrics(values: { value: string }[]): GaMetrics {
  const v = values.map((x) => Number(x.value) || 0);
  return { sessions: v[0], users: v[1], newUsers: v[2], engagedSessions: v[3], engagementRate: v[4], keyEvents: v[5], views: v[6], avgDuration: v[7] };
}
/** Rows of a two-range report → one row per dimension value with `prev`. */
function gaCompare<K extends string>(key: K, report: any): GaRow<K>[] {
  const cur = new Map<string, GaMetrics>();
  const prev = new Map<string, GaMetrics>();
  for (const r of report?.rows ?? []) {
    const dims = r.dimensionValues.map((d: any) => d.value);
    const range = dims[dims.length - 1];
    (range === "prev" ? prev : cur).set(dims[0], gaMetrics(r.metricValues));
  }
  return [...cur.entries()]
    .map(([k, v]) => ({ [key]: k, ...v, prev: prev.get(k) }) as GaRow<K>)
    .sort((a, b) => b.sessions - a.sessions);
}

export async function syncGa4(token: string, property: string): Promise<Ga4Snapshot> {
  const compare = (dimension: string, limit = 250) => ({
    dateRanges: RANGES,
    dimensions: [{ name: dimension }],
    metrics: GA_METRICS.map((name) => ({ name })),
    orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    limit,
  });
  const [a, b] = await Promise.all([
    google(token, `${DATA}/${property}:batchRunReports`, {
      requests: [
        { dateRanges: RANGES, metrics: GA_METRICS.map((name) => ({ name })) },
        { dateRanges: [{ startDate: "90daysAgo", endDate: "yesterday" }], dimensions: [{ name: "date" }], metrics: GA_METRICS.map((name) => ({ name })), orderBys: [{ dimension: { dimensionName: "date" } }], limit: 200 },
        compare("sessionDefaultChannelGroup", 50),
        compare("landingPage", 500),
        compare("sessionSource", 200),
      ],
    }),
    google(token, `${DATA}/${property}:batchRunReports`, {
      requests: [
        compare("deviceCategory", 10),
        { dateRanges: [RANGES[0]], dimensions: [{ name: "city" }], metrics: GA_METRICS.map((name) => ({ name })), orderBys: [{ metric: { metricName: "sessions" }, desc: true }], limit: 20 },
        { dateRanges: [RANGES[0]], dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }, { name: "keyEvents" }], orderBys: [{ metric: { metricName: "eventCount" }, desc: true }], limit: 50 },
        {
          dateRanges: [RANGES[0]],
          dimensions: [{ name: "pagePath" }],
          metrics: [{ name: "screenPageViews" }],
          dimensionFilter: { filter: { fieldName: "pageTitle", stringFilter: { matchType: "CONTAINS", value: "not found", caseSensitive: false } } },
          orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
          limit: 50,
        },
      ],
    }),
  ]);
  const [tot, daily, channels, landing, sources] = a.reports;
  const [devices, cities, events, notFound] = b.reports;
  const totals = { cur: emptyGa(), prev: emptyGa() };
  for (const r of tot?.rows ?? []) {
    const range = r.dimensionValues?.[0]?.value ?? "cur";
    totals[range === "prev" ? "prev" : "cur"] = gaMetrics(r.metricValues);
  }
  const gaDate = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  return {
    property,
    range: { start: day(addDays(new Date(), -28)), end: day(addDays(new Date(), -1)), prevStart: day(addDays(new Date(), -56)), prevEnd: day(addDays(new Date(), -29)) },
    totals,
    daily: (daily?.rows ?? []).map((r: any) => ({ date: gaDate(r.dimensionValues[0].value), ...gaMetrics(r.metricValues) })),
    channels: gaCompare("channel", channels),
    landingPages: gaCompare("page", landing).filter((r) => r.page && r.page !== "(not set)"),
    sources: gaCompare("source", sources),
    devices: gaCompare("device", devices),
    cities: (cities?.rows ?? []).map((r: any) => ({ city: r.dimensionValues[0].value, ...gaMetrics(r.metricValues) })),
    events: (events?.rows ?? []).map((r: any) => ({ event: r.dimensionValues[0].value, count: Number(r.metricValues[0].value), keyEvents: Number(r.metricValues[1].value) })),
    notFound: (notFound?.rows ?? []).map((r: any) => ({ path: r.dimensionValues[0].value, views: Number(r.metricValues[0].value) })),
  };
}

export async function realtime(token: string, property: string): Promise<Realtime> {
  const run = (dimension?: string, metric = "activeUsers", limit = 10) =>
    google(token, `${DATA}/${property}:runRealtimeReport`, {
      ...(dimension ? { dimensions: [{ name: dimension }] } : {}),
      metrics: [{ name: metric }],
      limit,
    });
  const [total, minutes, pages, devices, countries, cities] = await Promise.all([
    run(),
    run("minutesAgo", "activeUsers", 30),
    run("unifiedScreenName"),
    run("deviceCategory"),
    run("country"),
    run("city", "activeUsers", 8),
  ]);
  const list = (r: any) => (r?.rows ?? []).map((x: any) => ({ name: x.dimensionValues[0].value, users: Number(x.metricValues[0].value) }));
  const perMinute = Array(30).fill(0);
  for (const x of minutes?.rows ?? []) {
    const ago = Number(x.dimensionValues[0].value);
    if (ago >= 0 && ago < 30) perMinute[29 - ago] = Number(x.metricValues[0].value);
  }
  return {
    activeUsers: Number(total?.rows?.[0]?.metricValues?.[0]?.value ?? 0),
    perMinute,
    pages: list(pages),
    devices: list(devices),
    countries: list(countries),
    cities: list(cities).filter((c: any) => c.name !== "(not set)"),
    events: [],
  };
}

export async function inspect(token: string, site: string, urls: string[]): Promise<Inspection[]> {
  return Promise.all(
    urls.map(async (url) => {
      try {
        const r = await google(token, "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", { inspectionUrl: url, siteUrl: site, languageCode: "en-US" });
        const i = r.inspectionResult?.indexStatusResult ?? {};
        return {
          url,
          verdict: i.verdict,
          coverageState: i.coverageState,
          indexingState: i.indexingState,
          robotsTxtState: i.robotsTxtState,
          pageFetchState: i.pageFetchState,
          lastCrawlTime: i.lastCrawlTime,
          googleCanonical: i.googleCanonical,
          userCanonical: i.userCanonical,
          crawledAs: i.crawledAs,
          richResults: (r.inspectionResult?.richResultsResult?.detectedItems ?? []).map((d: any) => ({
            type: d.richResultType,
            verdict: r.inspectionResult.richResultsResult.verdict,
            issues: (d.items ?? []).flatMap((it: any) => (it.issues ?? []).map((x: any) => x.issueMessage)),
          })),
        };
      } catch (e) {
        return { url, error: (e as Error).message };
      }
    }),
  );
}

// ── Full sync: fetch, store, analyze ─────────────────────────────────────────────────────────────
export async function syncAll(only?: "gsc" | "ga4") {
  const conn = await getConnection();
  if (!conn) throw new HttpError(409, "Google isn't connected.");
  const token = await accessToken(conn);
  const tracked: string[] = ((await db("seo_keywords?select=keyword&order=created_at")) ?? []).map((r: any) => r.keyword);
  const errors: string[] = [];
  const done: string[] = [];

  const jobs: Promise<void>[] = [];
  if (conn.gsc_site && only !== "ga4") {
    jobs.push(
      syncGsc(token, conn.gsc_site, tracked)
        .then(async (snap) => {
          await db("seo_snapshots", { method: "POST", body: JSON.stringify({ source: "gsc", period_start: snap.range.start, period_end: snap.range.end, data: snap }) });
          if (snap.daily.length) {
            await db("seo_metrics_daily?on_conflict=date,source", {
              method: "POST",
              prefer: "resolution=merge-duplicates",
              body: JSON.stringify(snap.daily.map(({ date, ...metrics }) => ({ date, source: "gsc", metrics, updated_at: new Date().toISOString() }))),
            });
          }
          await db("rpc/apply_seo_insights", { method: "POST", body: JSON.stringify({ p_source: "gsc", p_items: gscInsights(snap, tracked) }) });
          done.push("Search Console");
        })
        .catch((e) => void errors.push(`Search Console: ${e.message}`)),
    );
  }
  if (conn.ga4_property && only !== "gsc") {
    jobs.push(
      syncGa4(token, conn.ga4_property)
        .then(async (snap) => {
          await db("seo_snapshots", { method: "POST", body: JSON.stringify({ source: "ga4", period_start: snap.range.start, period_end: snap.range.end, data: snap }) });
          if (snap.daily.length) {
            await db("seo_metrics_daily?on_conflict=date,source", {
              method: "POST",
              prefer: "resolution=merge-duplicates",
              body: JSON.stringify(snap.daily.map(({ date, ...metrics }) => ({ date, source: "ga4", metrics, updated_at: new Date().toISOString() }))),
            });
          }
          await db("rpc/apply_seo_insights", { method: "POST", body: JSON.stringify({ p_source: "ga4", p_items: ga4Insights(snap) }) });
          done.push("Analytics");
        })
        .catch((e) => void errors.push(`Analytics: ${e.message}`)),
    );
  }
  await Promise.all(jobs);

  // Keep four months of full snapshots; daily totals are kept forever.
  await db(`seo_snapshots?source=in.(gsc,ga4)&created_at=lt.${addDays(new Date(), -120).toISOString()}`, { method: "DELETE" }).catch(() => null);

  const status = !jobs.length ? "nothing to sync" : errors.length ? (done.length ? "partial" : "error") : "ok";
  await saveConnection({ last_sync_at: new Date().toISOString(), last_sync_status: status, last_sync_error: errors.join("\n") || null });
  return { status, synced: done, errors };
}
