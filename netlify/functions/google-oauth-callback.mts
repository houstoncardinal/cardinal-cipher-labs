// GET /.netlify/functions/google-oauth-callback  — Google sends the admin back here after they
// approve access. Exchanges the one-time code for a refresh token, stores it encrypted, picks the
// Search Console and GA4 properties for this site, then returns to /admin/connections.
// Register this exact URL as an "Authorized redirect URI" on the OAuth client.
import { autoSelect, db, encrypt, exchangeCode, readState } from "../lib/google";

const back = (origin: string, params: Record<string, string>) =>
  new Response(null, { status: 302, headers: { location: `${origin}/admin/connections?${new URLSearchParams(params)}`, "cache-control": "no-store" } });

export default async (req: Request) => {
  const url = new URL(req.url);
  const state = readState(url.searchParams.get("state") ?? "");
  const origin = state?.origin ?? url.origin;
  if (!state) return back(origin, { google: "error", reason: "The sign-in link expired. Try connecting again." });
  const err = url.searchParams.get("error");
  if (err) return back(origin, { google: "error", reason: err === "access_denied" ? "Access wasn't granted." : err });
  const code = url.searchParams.get("code");
  if (!code) return back(origin, { google: "error", reason: "Google didn't return a code." });

  try {
    const tokens = await exchangeCode(code, origin);
    if (!tokens.refresh_token) return back(origin, { google: "error", reason: "Google didn't return long-term access. Remove the app at myaccount.google.com/permissions and connect again." });
    const missing = ["webmasters.readonly", "analytics.readonly"].filter((s) => !tokens.scope.includes(s));
    let email: string | null = null;
    if (tokens.id_token) {
      try {
        email = JSON.parse(Buffer.from(tokens.id_token.split(".")[1], "base64url").toString("utf8")).email ?? null;
      } catch {
        /* optional */
      }
    }
    const picked = await autoSelect(tokens.access_token, origin).catch(() => ({ gsc_site: null, ga4_property: null, ga4_property_name: null }));
    await db("google_connection?on_conflict=id", {
      method: "POST",
      prefer: "resolution=merge-duplicates",
      body: JSON.stringify({
        id: 1,
        google_email: email,
        refresh_token_enc: encrypt(tokens.refresh_token),
        scopes: tokens.scope,
        ...picked,
        connected_at: new Date().toISOString(),
        last_sync_status: null,
        last_sync_error: null,
      }),
    });
    return back(origin, { google: "connected", ...(missing.length ? { missing: missing.join(",") } : {}) });
  } catch (e) {
    return back(origin, { google: "error", reason: (e as Error).message.slice(0, 200) });
  }
};
