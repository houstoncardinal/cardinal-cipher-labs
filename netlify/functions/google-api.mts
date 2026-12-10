// POST /.netlify/functions/google-api  { action, ... }  (Authorization: Bearer <admin session>)
//
// Admin-only API behind /admin's Google features: connection status, connect / disconnect,
// property selection, sync, live (realtime) analytics and URL inspection.
// See netlify/lib/google.ts for the environment variables.
import {
  CALLBACK_PATH,
  HttpError,
  accessToken,
  authUrl,
  db,
  decrypt,
  getConnection,
  googleConfigured,
  inspect,
  json,
  listProperties,
  realtime,
  requireAdmin,
  saveConnection,
  syncAll,
} from "../lib/google";

export const config = {
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    await requireAdmin(req);
    const body = await req.json().catch(() => ({}));
    const origin = new URL(req.url).origin;

    switch (body.action) {
      case "status": {
        const configured = googleConfigured();
        const conn = configured ? await getConnection() : null;
        return json({
          configured,
          connected: !!conn,
          redirectUri: origin + CALLBACK_PATH,
          origin,
          email: conn?.google_email ?? null,
          gscSite: conn?.gsc_site ?? null,
          ga4Property: conn?.ga4_property ?? null,
          ga4PropertyName: conn?.ga4_property_name ?? null,
          connectedAt: conn?.connected_at ?? null,
          lastSyncAt: conn?.last_sync_at ?? null,
          lastSyncStatus: conn?.last_sync_status ?? null,
          lastSyncError: conn?.last_sync_error ?? null,
        });
      }
      case "connect":
        if (!googleConfigured()) throw new HttpError(503, "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Netlify first.");
        return json({ url: authUrl(origin) });
      case "properties": {
        const conn = await need();
        return json(await listProperties(await accessToken(conn)));
      }
      case "select": {
        await need();
        const patch: Record<string, string | null> = {};
        if ("gscSite" in body) patch.gsc_site = body.gscSite || null;
        if ("ga4Property" in body) {
          patch.ga4_property = body.ga4Property || null;
          patch.ga4_property_name = body.ga4PropertyName || null;
        }
        await saveConnection(patch);
        return json({ ok: true });
      }
      case "sync":
        return json(await syncAll(body.source === "gsc" || body.source === "ga4" ? body.source : undefined));
      case "realtime": {
        const conn = await need();
        if (!conn.ga4_property) throw new HttpError(409, "Choose a GA4 property first.");
        return json(await realtime(await accessToken(conn), conn.ga4_property));
      }
      case "inspect": {
        const conn = await need();
        if (!conn.gsc_site) throw new HttpError(409, "Choose a Search Console property first.");
        const urls = (Array.isArray(body.urls) ? body.urls : []).filter((u: unknown) => typeof u === "string" && /^https?:\/\//.test(u as string)).slice(0, 5);
        return json({ results: await inspect(await accessToken(conn), conn.gsc_site, urls) });
      }
      case "disconnect": {
        const conn = await getConnection();
        if (conn) {
          try {
            await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(decrypt(conn.refresh_token_enc))}`, { method: "POST" });
          } catch {
            /* already revoked */
          }
          await db("google_connection?id=eq.1", { method: "DELETE" });
        }
        return json({ ok: true });
      }
      default:
        return json({ error: "Unknown action" }, 400);
    }
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    return json({ error: (e as Error).message || "Something went wrong" }, status);
  }
};

async function need() {
  const conn = await getConnection();
  if (!conn) throw new HttpError(409, "Google isn't connected.");
  return conn;
}
