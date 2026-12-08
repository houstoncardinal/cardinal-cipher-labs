// First-party visitor analytics for the admin "Visitors" dashboard.
// Sends one small request per page view to /.netlify/functions/track. Honors Global Privacy
// Control and Do Not Track (no tracking at all), skips automated browsers and the admin area.
// The visitor id is a random UUID kept in this browser's localStorage; nothing identifies a
// person unless they submit a form (the lead is then linked to their browsing history).
import { getAttribution } from "@/lib/contact-intent";

const VID_KEY = "cc-vid";
const SID_KEY = "cc-sid";
const SESSION_IDLE_MS = 30 * 60 * 1000;

function uuid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function trackingAllowed() {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string | null };
  if (nav.globalPrivacyControl === true || nav.doNotTrack === "1") return false;
  if (nav.webdriver) return false;
  return true;
}

/** This browser's anonymous visitor id (created on first use). Null when tracking is not allowed. */
export function getVisitorId(): string | null {
  if (!trackingAllowed()) return null;
  try {
    let id = localStorage.getItem(VID_KEY);
    if (!id) {
      id = uuid();
      localStorage.setItem(VID_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** The current session id, and whether this page view started a new session. */
function getSession(): { id: string; isNew: boolean } {
  try {
    const raw = sessionStorage.getItem(SID_KEY);
    const now = Date.now();
    if (raw) {
      const [id, last] = raw.split("|");
      if (id && now - Number(last) < SESSION_IDLE_MS) {
        sessionStorage.setItem(SID_KEY, `${id}|${now}`);
        return { id, isNew: false };
      }
    }
    const id = uuid();
    sessionStorage.setItem(SID_KEY, `${id}|${now}`);
    return { id, isNew: true };
  } catch {
    return { id: uuid(), isNew: true };
  }
}

let lastTracked = "";

export function trackPageview(path: string) {
  if (path.startsWith("/admin") || path === lastTracked) return;
  const vid = getVisitorId();
  if (!vid) return;
  lastTracked = path;
  const params = new URLSearchParams(window.location.search);
  const a = getAttribution();
  const referrer = document.referrer && !document.referrer.includes(window.location.host) ? document.referrer : "";
  const session = getSession();
  const body = JSON.stringify({
    vid,
    sid: session.id,
    ns: session.isNew,
    path,
    title: document.title,
    referrer,
    utm_source: params.get("utm_source") ?? a?.utmSource ?? "",
    utm_medium: params.get("utm_medium") ?? a?.utmMedium ?? "",
    utm_campaign: params.get("utm_campaign") ?? a?.utmCampaign ?? "",
    lang: navigator.language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  try {
    void fetch("/.netlify/functions/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  } catch {
    /* never affect the page */
  }
}
