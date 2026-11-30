// POST /.netlify/functions/track  — records one page view for the admin "Visitors" dashboard.
//
// Runs server-side so the database stays closed to the public website key: it writes with the
// service role key through the `track_pageview` database function. Location comes from Netlify's
// own geolocation of the request; the raw IP address is never stored. When IPINFO_TOKEN is set,
// the network owner (a company's own network, or an ISP) is looked up once per new visitor.
//
// Netlify → Site configuration → Environment variables (functions scope):
//   SUPABASE_SERVICE_ROLE_KEY   required
//   IPINFO_TOKEN                optional (free at ipinfo.io) — adds "organization"
//   (SUPABASE_URL defaults to VITE_SUPABASE_URL)

export const config = {
  // Generous for real visitors, stops floods: 120 page views per minute per IP
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|python-requests|curl|wget|axios|node-fetch|go-http|java\//i;

const clip = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);

function device(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "Tablet";
  if (/mobi|iphone|android/i.test(ua)) return "Mobile";
  return "Desktop";
}
function browser(ua: string) {
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser/i.test(ua)) return "Samsung Internet";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua)) return "Safari";
  return null;
}
function os(ua: string) {
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os x|macintosh/i.test(ua)) return "macOS";
  if (/cros/i.test(ua)) return "ChromeOS";
  if (/linux/i.test(ua)) return "Linux";
  return null;
}

async function lookupOrganization(ip: string | undefined): Promise<string | null> {
  const token = process.env.IPINFO_TOKEN;
  if (!token || !ip) return null;
  try {
    const res = await fetch(`https://api.ipinfo.io/lite/${encodeURIComponent(ip)}?token=${token}`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return null;
    const d = (await res.json()) as { as_name?: string };
    return clip(d.as_name, 200);
  } catch {
    return null;
  }
}

const ok = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async (req: Request, context: any) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return ok(); // tracking off until configured — never break the website

  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return ok();

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const vid = String(body.vid ?? "");
  const sid = clip(body.sid, 64);
  const path = clip(body.path, 500);
  if (!UUID.test(vid) || !sid || !path || !path.startsWith("/") || path.startsWith("/admin")) return ok();

  const geo = context?.geo ?? {};
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  // Organization lookup only for visitors we haven't seen yet (keeps the free IPinfo quota tiny)
  let organization: string | null = null;
  if (process.env.IPINFO_TOKEN) {
    const seen = await fetch(`${url}/rest/v1/visitors?id=eq.${vid}&select=id`, { headers }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
    if (!Array.isArray(seen) || seen.length === 0) organization = await lookupOrganization(context?.ip);
  }

  const res = await fetch(`${url}/rest/v1/rpc/track_pageview`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      p_visitor_id: vid,
      p_session_id: sid,
      p_path: path,
      p_title: clip(body.title, 300),
      p_referrer: clip(body.referrer, 500),
      p_utm_source: clip(body.utm_source, 200),
      p_utm_medium: clip(body.utm_medium, 200),
      p_utm_campaign: clip(body.utm_campaign, 200),
      p_city: clip(geo.city, 100),
      p_region: clip(geo.subdivision?.name ?? geo.subdivision?.code, 100),
      p_country: clip(geo.country?.name ?? geo.country?.code, 100),
      p_timezone: clip(geo.timezone ?? body.tz, 100),
      p_device: device(ua),
      p_browser: browser(ua),
      p_os: os(ua),
      p_language: clip(body.lang, 20),
      p_organization: organization,
    }),
  });
  if (!res.ok) console.error("track_pageview failed", res.status, (await res.text()).slice(0, 200));
  return ok();
};
