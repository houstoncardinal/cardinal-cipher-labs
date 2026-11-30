// POST /.netlify/functions/visitor-webhook?secret=…  — receives identified visitors from a
// website-visitor identification provider (any service that can send a webhook per identified
// visitor) and adds them to the admin "Visitors" dashboard.
//
// Field names differ between providers, so common variants are accepted (case- and
// punctuation-insensitive): first/last name or full name, email / business email, title,
// company, LinkedIn URL, website/domain, phone, city/state/country, captured URL / page.
// The whole original payload is kept in provider_payload.
//
// Netlify → Site configuration → Environment variables (functions scope):
//   VISITOR_WEBHOOK_SECRET      required; the provider must send it as ?secret=… or the
//                               "x-webhook-secret" header
//   SUPABASE_SERVICE_ROLE_KEY   required
import { randomUUID, timingSafeEqual } from "node:crypto";

export const config = {
  rateLimit: { windowLimit: 300, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function sameSecret(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const norm = (k: string) => k.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Flatten one level of nesting (e.g. { person: {...}, company: {...} }) into normalized keys. */
function flatten(input: Record<string, unknown>) {
  const out: Record<string, string> = {};
  const add = (prefix: string, obj: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === "object" && !Array.isArray(v) && prefix === "") add(norm(k), v as Record<string, unknown>);
      else if (typeof v === "string" || typeof v === "number") {
        out[norm(prefix + k)] ??= String(v).trim();
        out[norm(k)] ??= String(v).trim();
      }
    }
  };
  add("", input);
  return out;
}

const pick = (f: Record<string, string>, ...keys: string[]) => {
  for (const k of keys) {
    const v = f[norm(k)];
    if (v) return v.slice(0, 500);
  }
  return null;
};

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const secret = process.env.VISITOR_WEBHOOK_SECRET;
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !url || !key) return json({ error: "Webhook not configured" }, 503);

  const given = new URL(req.url).searchParams.get("secret") ?? req.headers.get("x-webhook-secret") ?? "";
  if (!sameSecret(given, secret)) return json({ error: "Unauthorized" }, 401);

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Expected JSON" }, 400);
  }
  const records = (Array.isArray(payload) ? payload : [payload]).filter((r): r is Record<string, unknown> => !!r && typeof r === "object").slice(0, 100);

  const rows = records.map((r) => {
    const f = flatten(r);
    const first = pick(f, "first_name", "firstname", "first");
    const last = pick(f, "last_name", "lastname", "last");
    const name = pick(f, "full_name", "fullname", "name", "person_name") ?? ([first, last].filter(Boolean).join(" ") || null);
    const page = pick(f, "captured_url", "page_url", "url", "page", "landing_page", "last_page");
    let path: string | null = null;
    try {
      path = page ? new URL(page, "https://www.visitcardinal.com").pathname : null;
    } catch {
      path = null;
    }
    const seen = pick(f, "seen_at", "last_seen", "timestamp", "visited_at", "created_at");
    const seenIso = seen && !Number.isNaN(Date.parse(seen)) ? new Date(seen).toISOString() : new Date().toISOString();
    return {
      id: randomUUID(),
      created_at: seenIso,
      last_seen: seenIso,
      visit_count: 1,
      pageview_count: 1,
      first_page: path,
      last_page: path,
      first_referrer: pick(f, "referrer", "referer", "source"),
      city: pick(f, "city"),
      region: pick(f, "state", "region", "province"),
      country: pick(f, "country"),
      identity_source: "provider",
      identified_at: new Date().toISOString(),
      name,
      email: pick(f, "business_email", "work_email", "email", "personal_email"),
      phone: pick(f, "phone", "phone_number", "mobile_phone", "direct_phone"),
      company: pick(f, "company_name", "company", "organization", "companyname"),
      job_title: pick(f, "title", "job_title", "jobtitle", "position", "role"),
      linkedin_url: pick(f, "linkedin_url", "linkedin", "linkedin_profile", "linkedinurl", "profile_url"),
      company_domain: pick(f, "website", "company_domain", "domain", "company_website"),
      provider_name: pick(f, "provider", "source_name") ?? new URL(req.url).searchParams.get("provider"),
      provider_payload: r,
    };
  });
  if (!rows.length) return json({ received: 0 });

  const res = await fetch(`${url}/rest/v1/visitors`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    console.error("visitor-webhook insert failed", res.status, (await res.text()).slice(0, 300));
    return json({ error: "Could not store" }, 500);
  }
  return json({ received: rows.length });
};
