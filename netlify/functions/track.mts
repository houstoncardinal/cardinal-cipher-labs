// POST /.netlify/functions/track  — records one page view for the admin "Visitors" dashboard.
//
// Runs server-side so the database stays closed to the public website key: it writes with the
// service role key through the `track_pageview` database function. Location comes from Netlify's
// own geolocation of the request; the raw IP address is never stored. When IPINFO_TOKEN is set,
// the network owner is looked up once per session (IPinfo Lite) and classified, so a visitor
// browsing from a company's own network shows that company (company-level identification).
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

type Network = { name: string | null; domain: string | null; type: "business" | "education" | "government" | "isp" | "hosting" | null };

// Home, mobile and satellite internet providers: the visitor's company can't be inferred from these.
const ISP = /comcast|xfinity|charter|spectrum|\bat&t\b|\batt\b|at&t|verizon|t-mobile|tmobile|sprint|cox comm|frontier|centurylink|lumen|level 3|windstream|mediacom|suddenlink|optimum|altice|cablevision|\brcn\b|wideopenwest|\bwow\b|astound|google fiber|starlink|spacex|viasat|hughes|earthlink|cable one|sparklight|consolidated comm|brightspeed|ziply|metronet|\btds\b|cricket|us cellular|cellco|rogers|bell canada|telus|shaw|vodafone|orange|telefonica|movistar|claro|telcel|america movil|totalplay|izzi|megacable|airtel|reliance jio|\bbt\b|british telecom|virgin media|\bsky\b|deutsche telekom|telstra|optus|ptcl|etisalat|du telecom|kddi|ntt|softbank|china telecom|china unicom|china mobile/i;
const ISP_DOMAINS = /(comcast|charter|spectrum|att|verizon|t-mobile|cox|frontier|centurylink|lumen|windstream|mediacom|optimum|altice|starlink|spacex|viasat|hughes|rogers|bell|telus|shaw|vodafone|orange|telefonica|airtel|jio)\.(com|net|ca|in)$/i;
// Cloud, hosting, VPN and security-proxy networks: usually bots, VPN users or relayed traffic.
const HOSTING = /amazon|aws|google llc|google cloud|microsoft|azure|digitalocean|linode|akamai|ovh|hetzner|vultr|choopa|cloudflare|fastly|oracle|alibaba|tencent|contabo|leaseweb|m247|datacamp|packethub|private internet|nordvpn|tefincom|mullvad|expressvpn|surfshark|proton|zscaler|netskope|palo alto|cisco umbrella|opendns|hostinger|godaddy|ionos|scaleway|hostwinds|colocrossing|psychz|quadranet/i;

function classify(name: string | null, domain: string | null): Network["type"] {
  const n = name ?? "";
  const d = domain ?? "";
  if (!n && !d) return null;
  if (HOSTING.test(n)) return "hosting";
  if (ISP.test(n) || ISP_DOMAINS.test(d)) return "isp";
  if (/\.edu$|\.edu\.|\.ac\.|universit|college|school district|isd\b/i.test(`${d} ${n}`)) return "education";
  if (/\.gov$|\.mil$|\.gov\.|government|city of |county of |state of /i.test(`${d} ${n}`)) return "government";
  return "business";
}

async function lookupNetwork(ip: string | undefined): Promise<Network> {
  const token = process.env.IPINFO_TOKEN;
  if (!token || !ip) return { name: null, domain: null, type: null };
  try {
    const res = await fetch(`https://api.ipinfo.io/lite/${encodeURIComponent(ip)}?token=${token}`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return { name: null, domain: null, type: null };
    const d = (await res.json()) as { as_name?: string; as_domain?: string };
    const name = clip(d.as_name, 200);
    const domain = clip(d.as_domain, 200)?.toLowerCase() ?? null;
    return { name, domain, type: classify(name, domain) };
  } catch {
    return { name: null, domain: null, type: null };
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

  // Network lookup once per session (the browser flags the first page view of a session)
  const network = body.ns === true ? await lookupNetwork(context?.ip) : { name: null, domain: null, type: null };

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
      p_organization: network.name,
      p_organization_domain: network.domain,
      p_network_type: network.type,
    }),
  });
  if (!res.ok) console.error("track_pageview failed", res.status, (await res.text()).slice(0, 200));
  return ok();
};
