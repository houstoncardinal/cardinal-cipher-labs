// POST /.netlify/functions/seo-audit  { action, ... }   (public: the free SEO audit at /seo-audit)
//
// A visitor's audit runs as a short series of calls, all tied to one row in public.seo_audits:
//   begin → probe / map / search → start → poll … → finish → unlock (name + email, the lead)
// "begin" enforces the limits set in /admin/seo-analyzer (on/off, audits per day, per visitor,
// pages per audit) and returns a signed token; every later call must carry it and can only touch
// the site registered at "begin" (plus the competitors its search returned). That keeps this from
// being usable as a general-purpose scraper on the site owner's Firecrawl credits.
import { HttpError, db, json, serverReady, sign } from "../lib/google";
import { batchResult, loadKey, loadPageSpeedKey, mapSite, publicUrl, searchWeb, startBatch } from "../lib/firecrawl";
import { probe } from "../lib/seo-probe";

/** Must match REPORT_VERSION in src/lib/seo-analyzer/analyze.ts: only reuse results from the current engine */
const REPORT_VERSION = 2;

type Settings = { public_enabled: boolean; daily_limit: number; per_visitor_limit: number; max_pages: number; allow_keyword: boolean };
type AuditRow = { id: string; url: string; domain: string; keyword: string | null; status: string; job_id: string | null; serp: { url: string }[] | null; created_at: string; report?: unknown };

const DEFAULTS: Settings = { public_enabled: true, daily_limit: 20, per_visitor_limit: 3, max_pages: 10, allow_keyword: true };
const bare = (h: string) => h.toLowerCase().replace(/^www\./, "");
const enc = encodeURIComponent;

async function settings(): Promise<Settings> {
  const row = (await db("seo_tool_settings?id=eq.1&select=public_enabled,daily_limit,per_visitor_limit,max_pages,allow_keyword").catch(() => null))?.[0];
  return { ...DEFAULTS, ...(row ?? {}) };
}

async function count(filter: string, cap: number) {
  const rows = (await db(`seo_audits?select=id&source=eq.public&${filter}&limit=${cap + 1}`)) as unknown[];
  return rows.length;
}

const token = (id: string) => sign("seo-audit", id);

async function loadAudit(body: Record<string, unknown>, maxAgeMin = 45): Promise<AuditRow> {
  const id = String(body.id ?? "");
  const t = String(body.token ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id) || !t || t !== token(id)) throw new HttpError(403, "This audit link isn't valid. Start a new audit.");
  const row = (await db(`seo_audits?id=eq.${id}&source=eq.public&select=id,url,domain,keyword,status,job_id,serp,created_at`))?.[0] as AuditRow | undefined;
  if (!row) throw new HttpError(404, "This audit wasn't found. Start a new audit.");
  if (Date.now() - new Date(row.created_at).getTime() > maxAgeMin * 60_000) throw new HttpError(410, "This audit expired. Start a new one.");
  return row;
}

const patch = (id: string, values: Record<string, unknown>) => db(`seo_audits?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(values) });

export default async (req: Request, context?: { ip?: string }) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    if (!serverReady()) throw new HttpError(503, "The audit tool is temporarily unavailable.");
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = String(body.action ?? "");

    switch (action) {
      case "config": {
        const s = await settings();
        const ready = s.public_enabled && !!(await loadKey());
        // The PageSpeed key is a browser key restricted to this site, so it can be shared with the page
        const psi = await loadPageSpeedKey();
        return json({ enabled: ready, maxPages: s.max_pages, allowKeyword: s.allow_keyword, psiKey: psi?.key ?? null });
      }

      case "begin": {
        if (body.company_site) throw new HttpError(400, "Please try again."); // honeypot
        const s = await settings();
        if (!s.public_enabled || !(await loadKey())) throw new HttpError(503, "The free audit tool is taking a short break. Call us at (281) 901-7016 and we'll run one for you.");
        const u = publicUrl(body.url);
        const keyword = s.allow_keyword ? String(body.keyword ?? "").trim().slice(0, 120) || null : null;
        const location = String(body.location ?? "").trim().slice(0, 80);
        const ip = context?.ip ?? req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        const ipHash = sign("visitor", ip).slice(0, 32);
        const day = new Date(Date.now() - 24 * 3_600_000).toISOString();

        // A recent finished audit of the same page and keyword is reused (instant, and free).
        const kwFilter = keyword ? `keyword=eq.${enc(keyword)}` : "keyword=is.null";
        const recent = (await db(`seo_audits?select=report&status=eq.done&url=eq.${enc(u.href)}&${kwFilter}&created_at=gte.${enc(new Date(Date.now() - 12 * 3_600_000).toISOString())}&report->>version=eq.${REPORT_VERSION}&order=created_at.desc&limit=1`))?.[0];

        if ((await count(`ip_hash=eq.${ipHash}&created_at=gte.${enc(day)}`, s.per_visitor_limit)) >= s.per_visitor_limit) {
          throw new HttpError(429, `You've run ${s.per_visitor_limit} free audits today. Want a deeper review? Call (281) 901-7016 or book a free consultation and we'll walk through your site with you.`);
        }
        if (!recent && (await count(`created_at=gte.${enc(day)}`, s.daily_limit)) >= s.daily_limit) {
          throw new HttpError(429, "Our free audit tool has hit today's limit. Leave your details on the contact page and we'll send you a full audit personally.");
        }

        const row = (
          await db("seo_audits", {
            method: "POST",
            prefer: "return=representation",
            body: JSON.stringify({
              source: "public",
              status: recent ? "done" : "running",
              url: u.href,
              domain: bare(u.hostname),
              keyword,
              ip_hash: ipHash,
              ...(recent ? { report: recent.report, score: (recent.report as { score?: number })?.score ?? 0, issues: (recent.report as { issues?: unknown[] })?.issues?.length ?? 0, pages: (recent.report as { stats?: { pagesScanned?: number } })?.stats?.pagesScanned ?? 0 } : {}),
              serp: location ? { location } : null, // the search location, until "search" stores the results here
            }),
          })
        )[0] as { id: string };
        return json({ id: row.id, token: token(row.id), maxPages: s.max_pages, keyword, cached: recent?.report ?? null });
      }

      case "probe": {
        const a = await loadAudit(body);
        return json(await probe(new URL(a.url)));
      }

      case "map": {
        const a = await loadAudit(body);
        return json({ links: await mapSite(new URL(a.url).origin, 200) });
      }

      case "search": {
        const a = await loadAudit(body);
        if (!a.keyword) throw new HttpError(400, "No keyword for this audit.");
        const location = (a.serp as unknown as { location?: string } | null)?.location ?? "";
        const results = await searchWeb(a.keyword, location);
        await patch(a.id, { serp: results });
        return json({ results });
      }

      case "start": {
        const a = await loadAudit(body);
        if (a.job_id) throw new HttpError(409, "This audit is already running.");
        const s = await settings();
        const host = bare(new URL(a.url).hostname);
        const serpUrls = new Set((Array.isArray(a.serp) ? a.serp : []).map((r) => r.url));
        const urls = [...new Set((Array.isArray(body.urls) ? body.urls : []).map((x) => publicUrl(x).href))];
        const own = urls.filter((x) => bare(new URL(x).hostname) === host).slice(0, s.max_pages);
        const competitors = urls.filter((x) => serpUrls.has(x) && bare(new URL(x).hostname) !== host).slice(0, 3);
        if (!own.length) throw new HttpError(400, "No pages to scan.");
        const r = await startBatch([...own, ...competitors]);
        await patch(a.id, { job_id: r.id });
        return json({ ...r, accepted: [...own, ...competitors] });
      }

      case "poll": {
        const a = await loadAudit(body);
        if (!a.job_id) throw new HttpError(400, "This audit hasn't started.");
        return json(await batchResult(a.job_id));
      }

      case "finish": {
        const a = await loadAudit(body, 90);
        const report = body.report as { score?: number; issues?: unknown[]; stats?: { pagesScanned?: number }; domain?: string } | undefined;
        const size = JSON.stringify(report ?? null).length;
        if (!report || typeof report.score !== "number" || size > 1_500_000) throw new HttpError(400, "The report couldn't be saved.");
        await patch(a.id, { status: "done", report, score: Math.max(0, Math.min(100, Math.round(report.score))), issues: Math.min(report.issues?.length ?? 0, 999), pages: Math.min(report.stats?.pagesScanned ?? 0, 999) });
        return json({ ok: true });
      }

      case "failed": {
        const a = await loadAudit(body, 90);
        if (a.status === "running") await patch(a.id, { status: "failed" });
        return json({ ok: true });
      }

      case "view": {
        // Shared report links (/seo-audit?report=<id>&key=<token>) stay valid for 60 days
        const a = await loadAudit(body, 60 * 24 * 60);
        const row = (await db(`seo_audits?id=eq.${a.id}&select=report,unlocked_at,status`))?.[0];
        if (!row?.report || row.status !== "done") throw new HttpError(404, "This report isn't available.");
        return json({ report: row.report, unlocked: !!row.unlocked_at });
      }

      case "request": {
        // One-click follow-ups after unlocking: no forms, no obligation
        const a = await loadAudit(body, 60 * 24 * 60);
        const kind = String(body.kind ?? "");
        if (!["video", "quote", "recheck"].includes(kind)) throw new HttpError(400, "Unknown request.");
        const row = (await db(`seo_audits?id=eq.${a.id}&select=requests,lead_email`))?.[0];
        if (!row?.lead_email) throw new HttpError(400, "Unlock your report first.");
        const list = Array.isArray(row.requests) ? row.requests : [];
        if (!list.some((r: { kind: string }) => r.kind === kind)) {
          const due = kind === "recheck" ? new Date(Date.now() + 30 * 24 * 3_600_000).toISOString() : undefined;
          await patch(a.id, { requests: [...list, { kind, at: new Date().toISOString(), ...(due ? { due } : {}) }].slice(0, 10) });
        }
        return json({ ok: true });
      }

      case "unlock": {
        const a = await loadAudit(body, 24 * 60);
        const name = String(body.name ?? "").trim().slice(0, 200);
        const email = String(body.email ?? "").trim().slice(0, 320);
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, "Enter your name and a valid email.");
        await patch(a.id, {
          lead_name: name,
          lead_email: email,
          lead_phone: String(body.phone ?? "").trim().slice(0, 40) || null,
          lead_company: String(body.company ?? "").trim().slice(0, 200) || null,
          unlocked_at: new Date().toISOString(),
        });
        return json({ ok: true });
      }

      default:
        return json({ error: "Unknown action" }, 400);
    }
  } catch (e) {
    if (e instanceof HttpError) {
      // Firecrawl account problems are the site owner's, not the visitor's
      if ([402, 412].includes(e.status) || (e.status === 400 && /api key/i.test(e.message))) return json({ error: "The free audit tool is taking a short break. Call us at (281) 901-7016 and we'll run one for you." }, 503);
      return json({ error: e.message }, e.status);
    }
    console.error("seo-audit", e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
};
