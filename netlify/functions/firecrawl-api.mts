// POST /.netlify/functions/firecrawl-api  { action, ... }   (admin session required)
//
// Server side of the SEO analyzer (/admin/seo-analyzer). The Firecrawl API key is pasted in /admin,
// checked against Firecrawl, encrypted and stored in public.api_keys; it never reaches the browser.
// FIRECRAWL_API_KEY in Netlify's environment variables takes precedence if set.
//
// Every action finishes well inside Netlify's 10-second function limit: multi-page scraping runs as
// a Firecrawl batch job that the browser starts ("start") and then polls ("poll").
import { HttpError, db, encrypt, json, requireAdmin, serverReady } from "../lib/google";
import { batchResult, checkPageSpeedKey, firecrawl, loadKey, loadPageSpeedKey, mapSite, needKey, publicUrl, searchWeb, startBatch } from "../lib/firecrawl";
import { probe } from "../lib/seo-probe";

// ── Handler ──────────────────────────────────────────────────────────────────────────────────────
export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    if (!serverReady()) throw new HttpError(503, "The server isn't configured (Supabase keys missing).");
    await requireAdmin(req);
    const body = await req.json().catch(() => ({}));
    const action = String(body.action ?? "");

    switch (action) {
      case "status": {
        const k = await loadKey(true);
        if (!k) return json({ configured: false });
        let credits: { remaining: number | null; plan: number | null; periodEnd: string | null } | null = null;
        let error: string | null = null;
        try {
          const c = await firecrawl<{ data: { remainingCredits?: number; planCredits?: number; billingPeriodEnd?: string } }>("GET", "/team/credit-usage", undefined, k.key, 6000);
          credits = { remaining: c.data?.remainingCredits ?? null, plan: c.data?.planCredits ?? null, periodEnd: c.data?.billingPeriodEnd ?? null };
        } catch (e) {
          error = (e as Error).message;
        }
        return json({ configured: true, source: k.source, hint: k.hint, credits, error });
      }

      case "save-key": {
        const key = String(body.key ?? "").trim();
        if (!/^fc-[A-Za-z0-9_-]{16,}$/.test(key)) throw new HttpError(400, "Paste a Firecrawl API key. It starts with fc-.");
        const c = await firecrawl<{ data: { remainingCredits?: number } }>("GET", "/team/credit-usage", undefined, key, 7000);
        await db("api_keys", {
          method: "POST",
          prefer: "resolution=merge-duplicates",
          body: JSON.stringify({ provider: "firecrawl", key_enc: encrypt(key), key_hint: key.slice(-4), updated_at: new Date().toISOString() }),
        });
        await loadKey(true);
        return json({ ok: true, remaining: c.data?.remainingCredits ?? null });
      }

      case "remove-key": {
        await db("api_keys?provider=eq.firecrawl", { method: "DELETE" });
        await loadKey(true);
        return json({ ok: true });
      }

      case "pagespeed-status": {
        const k = await loadPageSpeedKey(true);
        return json(k ? { configured: true, source: k.source, hint: k.hint } : { configured: false });
      }

      case "save-pagespeed": {
        const key = String(body.key ?? "").trim();
        if (!/^AIza[0-9A-Za-z_-]{30,}$/.test(key)) throw new HttpError(400, "Paste a Google API key. It starts with AIza.");
        await checkPageSpeedKey(key, `${new URL(req.url).origin}/`);
        await db("api_keys", {
          method: "POST",
          prefer: "resolution=merge-duplicates",
          body: JSON.stringify({ provider: "pagespeed", key_enc: encrypt(key), key_hint: key.slice(-4), updated_at: new Date().toISOString() }),
        });
        await loadPageSpeedKey(true);
        return json({ ok: true });
      }

      case "remove-pagespeed": {
        await db("api_keys?provider=eq.pagespeed", { method: "DELETE" });
        await loadPageSpeedKey(true);
        return json({ ok: true });
      }

      case "probe": {
        await needKey();
        return json(await probe(publicUrl(body.url)));
      }

      case "map": {
        const u = publicUrl(body.url);
        return json({ links: await mapSite(u.origin, Math.min(Math.max(Number(body.limit) || 300, 10), 1000)) });
      }

      case "search": {
        const query = String(body.query ?? "").trim().slice(0, 200);
        if (!query) throw new HttpError(400, "Enter a keyword.");
        return json({ results: await searchWeb(query, String(body.location ?? "").trim().slice(0, 80)) });
      }

      case "start": {
        const urls = [...new Set((Array.isArray(body.urls) ? body.urls : []).map((x: unknown) => publicUrl(x).href))].slice(0, 55);
        if (!urls.length) throw new HttpError(400, "No pages to scan.");
        return json(await startBatch(urls as string[]));
      }

      case "poll": {
        const id = String(body.id ?? "");
        if (!/^[a-zA-Z0-9-]{8,64}$/.test(id)) throw new HttpError(400, "Unknown scan.");
        return json(await batchResult(id));
      }

      default:
        return json({ error: "Unknown action" }, 400);
    }
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error("firecrawl-api", e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
};
