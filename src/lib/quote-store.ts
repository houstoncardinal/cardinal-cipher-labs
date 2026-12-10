// The visitor's à la carte quote (e.g. Graphic Design pieces), shared by the service page, its
// floating quote and every contact form. Saved in this browser so it survives navigation, reloads
// and coming back later; also carried in links (?quote=) so it works even without storage.
import { useCallback, useEffect, useState } from "react";
import { services, type MenuItem, type ServiceDefinition } from "@/lib/services-catalog";

export type QuoteMap = Record<string, number>;
type Stored = { service: string; items: QuoteMap; at: number };

const KEY = "cc-quote-v1";
const EVENT = "cc-quote-change";
const MAX_AGE = 30 * 86_400_000;

function read(): Stored | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Stored | null;
    if (!v || typeof v.service !== "string" || !v.items || Date.now() - v.at > MAX_AGE) return null;
    return v;
  } catch {
    return null;
  }
}

function write(v: Stored | null) {
  try {
    if (v && Object.keys(v.items).length) localStorage.setItem(KEY, JSON.stringify(v));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: the quote still travels in the link */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** "business-cards.2~flyer.1" — compact and URL-safe */
export const encodeQuote = (items: QuoteMap) =>
  Object.entries(items)
    .filter(([, q]) => q > 0)
    .map(([id, q]) => `${id}.${q}`)
    .join("~");

export function decodeQuote(s: string | null | undefined): QuoteMap {
  const out: QuoteMap = {};
  for (const part of (s ?? "").split("~").slice(0, 60)) {
    const [id, q] = part.split(".");
    const qty = Math.min(99, Math.max(0, Math.floor(Number(q))));
    if (/^[a-z0-9-]{1,40}$/.test(id ?? "") && qty > 0) out[id] = qty;
  }
  return out;
}

/** Save a quote received in a link, so it follows the visitor from here on. */
export function adoptQuote(service: string, items: QuoteMap) {
  if (Object.keys(items).length) write({ service, items, at: Date.now() });
}
export const storedQuoteService = () => read()?.service ?? null;
export const clearQuote = () => write(null);

/** Live quote for one service, in sync across every component on the page and across tabs. */
export function useQuoteItems(service: string | undefined): [QuoteMap, (next: QuoteMap) => void] {
  const [items, setItems] = useState<QuoteMap>({});
  useEffect(() => {
    if (!service) {
      setItems({});
      return;
    }
    const sync = () => {
      const s = read();
      setItems(s && s.service === service ? s.items : {});
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [service]);
  const update = useCallback(
    (next: QuoteMap) => {
      if (!service) return;
      setItems(next);
      write({ service, items: next, at: Date.now() });
    },
    [service],
  );
  return [items, update];
}

export type QuoteLine = { item: MenuItem; qty: number; line: number };
export type ResolvedQuote = { lines: QuoteLine[]; total: number; pieces: number; hasFrom: boolean };

export function resolveQuote(service: ServiceDefinition | undefined, items: QuoteMap): ResolvedQuote {
  const all = new Map((service?.menu ?? []).flatMap((c) => c.items).map((i) => [i.id, i]));
  const lines = Object.entries(items)
    .map(([id, qty]) => ({ item: all.get(id)!, qty }))
    .filter((l) => l.item && l.qty > 0)
    .map((l) => ({ ...l, line: l.item.price * l.qty }));
  return {
    lines,
    total: lines.reduce((s, l) => s + l.line, 0),
    pieces: lines.reduce((s, l) => s + l.qty, 0),
    hasFrom: lines.some((l) => l.item.from),
  };
}

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export const quoteEstimate = (q: ResolvedQuote) => `${q.hasFrom ? "from " : ""}${usd(q.total)}`;

/** One readable line per piece, for email notifications and the admin "Package" field. */
export function quoteSummary(q: ResolvedQuote) {
  const lines = q.lines.map((l) => `${l.item.name} ×${l.qty} (${l.item.from ? "from " : ""}${usd(l.line)})`);
  return `À la carte quote, est. ${quoteEstimate(q)}: ${lines.join("; ")}`.slice(0, 1500);
}

/** Structured lines stored with the lead. */
export const quoteJson = (q: ResolvedQuote) =>
  JSON.stringify(q.lines.map((l) => ({ id: l.item.id, name: l.item.name, qty: l.qty, price: l.item.price, unit: l.item.unit ?? null, from: !!l.item.from, total: l.line })));

/** Which "What do you need?" options a quote implies (by price-list category). */
const NEED_BY_CATEGORY: Record<string, string> = {
  print: "Flyers or brochures",
  digital: "Ad or social graphics",
  signage: "Signs, banners or trade show",
};
export function needsForQuote(service: ServiceDefinition | undefined, q: ResolvedQuote): string[] {
  const out = new Set<string>();
  for (const l of q.lines) {
    if (l.item.id === "business-cards" || l.item.id === "stationery") out.add("Business cards");
    const cat = service?.menu?.find((c) => c.items.some((i) => i.id === l.item.id))?.id;
    if (cat && NEED_BY_CATEGORY[cat] && l.item.id !== "business-cards" && l.item.id !== "stationery") out.add(NEED_BY_CATEGORY[cat]);
  }
  return [...out];
}

export const serviceWithMenu = (slug: string | null | undefined) => services.find((s) => s.slug === slug && s.menu);
