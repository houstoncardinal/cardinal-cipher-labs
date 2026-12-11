/* eslint-disable @typescript-eslint/no-explicit-any -- Gelato and Stripe responses are untyped JSON, read field by field */
// Server side of the print shop: Gelato (catalog prices, shipping quotes, orders), Stripe Checkout,
// signed uploads to Supabase Storage and the order records. Used by print-api, stripe-webhook,
// gelato-webhook and print-sync-scheduled.
//
// Netlify → Site configuration → Environment variables (functions scope):
//   GELATO_API_KEY          Gelato API key (Gelato dashboard → Developer → API keys)
//   GELATO_WEBHOOK_TOKEN    random string; the Gelato webhook URL carries it as ?token=
//   STRIPE_SECRET_KEY       sk_test_… or sk_live_… (without it, orders become invoice requests)
//   STRIPE_WEBHOOK_SECRET   whsec_… for /.netlify/functions/stripe-webhook
//   SUPABASE_SERVICE_ROLE_KEY, VITE_SUPABASE_URL   already set
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { HttpError, db, decrypt, supabaseUrl } from "./google";
import {
  getPrintProduct,
  money,
  retail,
  selectionSummary,
  surfacesFor,
  usesPdf,
  variantKey,
  type PrintProduct,
  type Selection,
  type Variant,
} from "../../src/lib/print/catalog";
import variantsJson from "../../src/lib/print/variants.generated.json";

const env = (k: string) => process.env[k] ?? "";
const allVariants = variantsJson as unknown as Record<string, Record<string, Variant>>;
export const BUCKET = "print-files";
export const COUNTRY = "US";
export const publicFileBase = () => `${supabaseUrl()}/storage/v1/object/public/${BUCKET}/`;

// ── Gelato ──────────────────────────────────────────────────────────────────────────────────────
export const gelatoReady = () => !!env("GELATO_API_KEY");

export async function gelato<T = any>(method: string, url: string, body?: unknown): Promise<T> {
  if (!gelatoReady()) throw new HttpError(503, "The print shop isn't connected to Gelato yet.");
  const res = await fetch(url, {
    method,
    headers: { "X-API-KEY": env("GELATO_API_KEY"), "content-type": "application/json", "user-agent": "visitcardinal-print/1.0" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(25_000),
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = text.slice(0, 400);
    try {
      const j = JSON.parse(text);
      msg = j.message ?? j.details ?? msg;
    } catch {
      /* not JSON */
    }
    throw new HttpError(res.status >= 500 ? 502 : 400, `Gelato: ${msg}`);
  }
  return (text ? JSON.parse(text) : null) as T;
}
const PRODUCT_API = "https://product.gelatoapis.com/v3";
const ORDER_API = "https://order.gelatoapis.com/v4";

// ── Settings ────────────────────────────────────────────────────────────────────────────────────
export type PrintSettings = {
  markup_pct: number;
  product_markup: Record<string, number>;
  disabled_products: string[];
  shipping_markup_pct: number;
  auto_submit: boolean;
};
let settingsCache: { at: number; value: PrintSettings } | null = null;
export async function settings(fresh = false): Promise<PrintSettings> {
  if (!fresh && settingsCache && Date.now() - settingsCache.at < 30_000) return settingsCache.value;
  const rows = await db("print_settings?id=eq.1&select=markup_pct,product_markup,disabled_products,shipping_markup_pct,auto_submit");
  const r = rows?.[0] ?? {};
  const value: PrintSettings = {
    markup_pct: Number(r.markup_pct ?? 60),
    product_markup: r.product_markup ?? {},
    disabled_products: r.disabled_products ?? [],
    shipping_markup_pct: Number(r.shipping_markup_pct ?? 0),
    auto_submit: !!r.auto_submit,
  };
  settingsCache = { at: Date.now(), value };
  return value;
}
export const markupFor = (s: PrintSettings, slug: string) => (Number.isFinite(Number(s.product_markup?.[slug])) ? Number(s.product_markup[slug]) : s.markup_pct);

// ── Catalog lookups ─────────────────────────────────────────────────────────────────────────────
export function resolveVariant(slug: string, sel: Selection) {
  const product = getPrintProduct(slug);
  if (!product) throw new HttpError(400, "Unknown product.");
  const variants = allVariants[slug] ?? {};
  const key = variantKey(product, sel);
  const variant = variants[key];
  if (!variant) throw new HttpError(400, "That combination of options isn't available.");
  return { product, variant, key };
}

// ── Prices (Gelato cost tiers, cached for 12 hours) ─────────────────────────────────────────────
type Tier = { quantity: number; cost: number };
const memPrices = new Map<string, { at: number; tiers: Tier[] }>();
export async function costTiers(uid: string): Promise<Tier[]> {
  const hit = memPrices.get(uid);
  if (hit && Date.now() - hit.at < 12 * 3600_000) return hit.tiers;
  const cached = await db(`print_price_cache?product_uid=eq.${encodeURIComponent(uid)}&country=eq.${COUNTRY}&select=tiers,fetched_at`).catch(() => null);
  if (cached?.[0] && Date.now() - new Date(cached[0].fetched_at).getTime() < 12 * 3600_000) {
    memPrices.set(uid, { at: Date.now(), tiers: cached[0].tiers });
    return cached[0].tiers;
  }
  const raw = await gelato<{ quantity: number; price: number; currency: string }[]>("GET", `${PRODUCT_API}/products/${encodeURIComponent(uid)}/prices?country=${COUNTRY}&currency=USD`);
  const tiers = (raw ?? [])
    .filter((t) => t.currency === "USD" && t.price > 0)
    .map((t) => ({ quantity: t.quantity, cost: Math.round(t.price * 100) / 100 }))
    .sort((a, b) => a.quantity - b.quantity);
  if (!tiers.length) throw new HttpError(502, "Gelato returned no price for this product.");
  memPrices.set(uid, { at: Date.now(), tiers });
  await db("print_price_cache", {
    method: "POST",
    prefer: "resolution=merge-duplicates",
    body: JSON.stringify({ product_uid: uid, country: COUNTRY, tiers, fetched_at: new Date().toISOString() }),
  }).catch(() => undefined);
  return tiers;
}

/** Customer price list for one variant: pack products have fixed quantities; unit products a per-item price. */
export async function priceList(product: PrintProduct, uid: string, s: PrintSettings) {
  const tiers = await costTiers(uid);
  const pct = markupFor(s, product.slug);
  if (product.pricing === "unit") {
    const unitCost = tiers[0].cost / tiers[0].quantity;
    return { pricing: "unit" as const, unitPrice: retail(unitCost, pct), unitCost, tiers: [] as { quantity: number; price: number; cost: number }[] };
  }
  return {
    pricing: "pack" as const,
    unitPrice: null,
    unitCost: null,
    tiers: tiers.filter((t) => t.quantity <= 2500).map((t) => ({ quantity: t.quantity, price: retail(t.cost, pct), cost: t.cost })),
  };
}

/** Price and cost for a line; throws if the quantity isn't offered. */
export async function priceLine(product: PrintProduct, uid: string, quantity: number, s: PrintSettings) {
  const q = Math.floor(quantity);
  const list = await priceList(product, uid, s);
  if (list.pricing === "unit") {
    if (!(q >= 1 && q <= 250)) throw new HttpError(400, "Choose a quantity between 1 and 250.");
    return { price: Math.round(list.unitPrice * q * 100) / 100, cost: Math.round(list.unitCost * q * 100) / 100, quantity: q, unitPrice: list.unitPrice };
  }
  const tier = list.tiers.find((t) => t.quantity === q);
  if (!tier) throw new HttpError(400, "Choose one of the listed quantities.");
  return { price: tier.price, cost: tier.cost, quantity: q, unitPrice: null };
}

// ── Cart lines from the client → validated order items ──────────────────────────────────────────
export type ClientLine = {
  slug: string;
  options: Selection;
  quantity: number;
  files?: { type: string; url: string }[];
  previews?: string[];
  name?: string;
};
export type OrderItem = {
  ref: string;
  slug: string;
  name: string;
  options: Selection;
  summary: string;
  uid: string;
  quantity: number;
  files: { type: string; url: string }[];
  previews: string[];
  price: number;
  cost: number;
  unitPrice: number | null;
};

const isOurFile = (url: unknown) => typeof url === "string" && url.startsWith(publicFileBase()) && url.length < 600 && !url.includes("..");

export async function buildItems(lines: ClientLine[], s: PrintSettings, { requireFiles }: { requireFiles: boolean }): Promise<OrderItem[]> {
  if (!Array.isArray(lines) || !lines.length) throw new HttpError(400, "Your cart is empty.");
  if (lines.length > 25) throw new HttpError(400, "Up to 25 designs per order.");
  return Promise.all(
    lines.map(async (l, i) => {
      if (s.disabled_products.includes(l.slug)) throw new HttpError(400, "One of the products in your cart is no longer available.");
      const sel = Object.fromEntries(Object.entries(l.options ?? {}).map(([k, v]) => [String(k).slice(0, 40), String(v).slice(0, 80)]));
      const { product, variant } = resolveVariant(l.slug, sel);
      const priced = await priceLine(product, variant.uid, Number(l.quantity), s);
      const surfaces = surfacesFor(product, sel, variant);
      const files = (l.files ?? []).filter((f) => isOurFile(f?.url)).map((f) => ({ type: String(f.type).slice(0, 20), url: f.url }));
      if (requireFiles) {
        if (usesPdf(product)) {
          if (!files.some((f) => f.type === "default")) throw new HttpError(400, `The design for ${product.name} is missing. Open it in the designer and add it to the cart again.`);
        } else {
          const need = surfaces.map((x) => x.fileType);
          if (!need.every((t) => files.some((f) => f.type === t))) throw new HttpError(400, `The design for ${product.name} is missing a side. Open it in the designer and add it to the cart again.`);
        }
      }
      return {
        ref: `item-${i + 1}`,
        slug: product.slug,
        name: product.name,
        options: sel,
        summary: selectionSummary(product, sel),
        uid: variant.uid,
        quantity: priced.quantity,
        files: files.slice(0, 6),
        previews: (l.previews ?? []).filter(isOurFile).slice(0, 4),
        price: priced.price,
        cost: priced.cost,
        unitPrice: priced.unitPrice,
      };
    }),
  );
}

// ── Shipping (Gelato quote) ─────────────────────────────────────────────────────────────────────
export type Address = {
  firstName: string;
  lastName: string;
  companyName?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postCode: string;
  country: string;
  email: string;
  phone?: string;
};

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
export function cleanAddress(a: Partial<Address> | undefined, email: string, phone?: string): Address {
  const out: Address = {
    firstName: clip(a?.firstName, 60),
    lastName: clip(a?.lastName, 60),
    companyName: clip(a?.companyName, 100) || undefined,
    addressLine1: clip(a?.addressLine1, 120),
    addressLine2: clip(a?.addressLine2, 120) || undefined,
    city: clip(a?.city, 60),
    state: clip(a?.state, 2).toUpperCase(),
    postCode: clip(a?.postCode, 10),
    country: COUNTRY,
    email: clip(email, 254),
    phone: clip(phone, 40) || undefined,
  };
  if (!out.firstName || !out.lastName || !out.addressLine1 || !out.city || !/^[A-Z]{2}$/.test(out.state) || !/^\d{5}(-\d{4})?$/.test(out.postCode))
    throw new HttpError(400, "Enter a complete US shipping address.");
  return out;
}

export type ShippingOption = { method: "normal" | "express"; label: string; price: number; cost: number; minDays: number; maxDays: number };

export async function shippingOptions(items: OrderItem[], address: Address, s: PrintSettings): Promise<ShippingOption[]> {
  // Quotes don't download files, but every product needs one listed: a real, public image stands in
  const sample = "https://www.visitcardinal.com/og-image.png";
  const q = await gelato<any>("POST", `${ORDER_API}/orders:quote`, {
    orderReferenceId: `quote-${randomUUID()}`,
    customerReferenceId: "quote",
    currency: "USD",
    allowMultipleQuotes: true,
    recipient: { ...address, email: address.email || "orders@visitcardinal.com" },
    products: items.map((it) => ({
      itemReferenceId: it.ref,
      productUid: it.uid,
      quantity: it.quantity,
      files: it.files.length ? it.files : [{ type: "default", url: sample }],
    })),
  });
  const quotes: any[] = q?.quotes ?? [];
  if (!quotes.length) throw new HttpError(400, "Gelato couldn't ship this order to that address.");
  const pick = (type: "normal" | "express") => {
    let cost = 0;
    let minDays = 0;
    let maxDays = 0;
    for (const quote of quotes) {
      const methods: any[] = (quote.shipmentMethods ?? []).filter((m: any) => (type === "express" ? m.type === "express" : m.type === "normal"));
      if (!methods.length) return null;
      const m = methods.reduce((a, b) => (b.price < a.price ? b : a));
      cost += Number(m.price) + Number(quote.carrierSurcharge?.price ?? 0);
      minDays = Math.max(minDays, m.minDeliveryDays ?? 0);
      maxDays = Math.max(maxDays, m.maxDeliveryDays ?? 0);
    }
    cost = Math.round(cost * 100) / 100;
    const price = Math.round(cost * (1 + s.shipping_markup_pct / 100) * 100) / 100;
    return { method: type, label: type === "express" ? "Express" : "Standard", price, cost, minDays, maxDays } as ShippingOption;
  };
  return [pick("normal"), pick("express")].filter(Boolean) as ShippingOption[];
}

// ── Stripe (REST; no SDK needed) ────────────────────────────────────────────────────────────────
// Keys come from Netlify env vars, or from the keys pasted in /admin/print-settings (encrypted in
// print_secrets). Call loadSecrets() at the start of a request; the getters below are then sync.
let secrets: { key: string; webhookSecret: string; at: number } = { key: "", webhookSecret: "", at: 0 };
export async function loadSecrets(fresh = false) {
  if (!fresh && Date.now() - secrets.at < 60_000) return;
  let key = env("STRIPE_SECRET_KEY");
  let webhookSecret = env("STRIPE_WEBHOOK_SECRET");
  if (!key || !webhookSecret) {
    const row = (await db("print_secrets?id=eq.1&select=stripe_secret_enc,stripe_webhook_secret_enc").catch(() => null))?.[0];
    try {
      if (!key && row?.stripe_secret_enc) key = decrypt(row.stripe_secret_enc);
      if (!webhookSecret && row?.stripe_webhook_secret_enc) webhookSecret = decrypt(row.stripe_webhook_secret_enc);
    } catch {
      /* unreadable (secret rotated): treat as not configured */
    }
  }
  secrets = { key, webhookSecret, at: Date.now() };
}
const stripeKey = () => secrets.key;
export const stripeReady = () => !!stripeKey();
export const stripeWebhookReady = () => !!secrets.webhookSecret;
export const stripeMode = () => (/^(sk|rk)_live/.test(stripeKey()) ? "live" : stripeKey() ? "test" : null);

function form(obj: Record<string, unknown>, prefix = "", out: string[] = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, out);
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out.join("&");
}

export async function stripe<T = any>(method: "GET" | "POST" | "DELETE", path: string, params?: Record<string, unknown>, idempotencyKey?: string, overrideKey?: string): Promise<T> {
  if (!overrideKey && !stripeReady()) throw new HttpError(503, "Online payment isn't set up yet.");
  const res = await fetch(`https://api.stripe.com/v1/${path}${method === "GET" && params ? `?${form(params)}` : ""}`, {
    method,
    headers: {
      authorization: `Bearer ${overrideKey ?? stripeKey()}`,
      "content-type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
    },
    body: method === "POST" && params ? form(params) : undefined,
    signal: AbortSignal.timeout(25_000),
  });
  const j = await res.json();
  if (!res.ok) throw new HttpError(res.status >= 500 ? 502 : 400, `Stripe: ${j?.error?.message ?? res.status}`);
  return j as T;
}

export async function checkoutSession(order: OrderRow, origin: string, attempt = "1") {
  const line_items: Record<string, unknown> = {};
  order.items.forEach((it, i) => {
    line_items[i] = {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(it.price * 100),
        product_data: {
          name: `${it.name} × ${it.quantity}`,
          description: it.summary.slice(0, 300),
          ...(it.previews[0] ? { images: { 0: it.previews[0] } } : {}),
        },
      },
    };
  });
  line_items[order.items.length] = {
    quantity: 1,
    price_data: { currency: "usd", unit_amount: Math.round(order.shipping * 100), product_data: { name: `Shipping: ${order.shipping_label ?? "Standard"}` } },
  };
  const back = `${origin}/print/order/${order.id}?t=${order.access_token}`;
  return stripe<{ id: string; url: string }>(
    "POST",
    "checkout/sessions",
    {
      mode: "payment",
      customer_email: order.email,
      client_reference_id: order.id,
      line_items,
      metadata: { order_id: order.id, order_number: order.number },
      payment_intent_data: { metadata: { order_id: order.id, order_number: order.number }, description: `Print order #${order.number}` },
      success_url: `${back}&paid=1`,
      cancel_url: `${origin}/print/cart?canceled=${order.id}`,
    },
    `checkout-${order.id}-${attempt}`,
  );
}

/** Verifies a Stripe-Signature header (v1 scheme, 5-minute tolerance). */
export function verifyStripe(payload: string, header: string | null) {
  const secret = secrets.webhookSecret;
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]).filter((p) => p.length === 2)) as Record<string, string>;
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest();
  const sigs = header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .map((p) => Buffer.from(p.slice(3), "hex"));
  return sigs.some((s) => s.length === expected.length && timingSafeEqual(s, expected));
}

// ── Orders ──────────────────────────────────────────────────────────────────────────────────────
export type OrderRow = {
  id: string;
  number: number;
  access_token: string;
  status: string;
  email: string;
  name: string;
  phone: string | null;
  company: string | null;
  shipping_address: Address;
  items: OrderItem[];
  shipping_method: "normal" | "express";
  shipping_label: string | null;
  delivery_estimate: { min: number; max: number } | null;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  cost_items: number | null;
  cost_shipping: number | null;
  customer_notes: string | null;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  paid_at: string | null;
  gelato_order_id: string | null;
  gelato_status: string | null;
  submitted_at: string | null;
  tracking: { code?: string; url?: string; carrier?: string }[];
  events: { at: string; type: string; note?: string }[];
  admin_notes: string | null;
  created_at: string;
};

export async function getOrder(id: string): Promise<OrderRow | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const rows = await db(`print_orders?id=eq.${id}&select=*`);
  return rows?.[0] ? normalize(rows[0]) : null;
}
const normalize = (r: any): OrderRow => ({ ...r, subtotal: Number(r.subtotal), shipping: Number(r.shipping), tax: Number(r.tax), total: Number(r.total) });

export async function updateOrder(id: string, patch: Partial<OrderRow>, event?: { type: string; note?: string }) {
  let body: Record<string, unknown> = { ...patch };
  if (event) {
    const cur = await getOrder(id);
    body = { ...body, events: [...(cur?.events ?? []), { at: new Date().toISOString(), ...event }].slice(-60) };
  }
  const rows = await db(`print_orders?id=eq.${id}`, { method: "PATCH", prefer: "return=representation", body: JSON.stringify(body) });
  return rows?.[0] ? normalize(rows[0]) : null;
}

// ── Gelato orders ───────────────────────────────────────────────────────────────────────────────
export async function submitToGelato(order: OrderRow, draft = false) {
  const a = order.shipping_address;
  const g = await gelato<any>("POST", `${ORDER_API}/orders`, {
    orderType: draft ? "draft" : "order",
    orderReferenceId: `CC-${order.number}`,
    customerReferenceId: order.id,
    currency: "USD",
    items: order.items.map((it) => ({ itemReferenceId: it.ref, productUid: it.uid, quantity: it.quantity, files: it.files })),
    shipmentMethodUid: order.shipping_method,
    shippingAddress: { ...a, country: COUNTRY },
    metadata: [
      { key: "order", value: `CC-${order.number}` },
      { key: "source", value: "visitcardinal.com" },
    ],
  });
  return g as { id: string; fulfillmentStatus: string };
}

export async function gelatoOrder(id: string) {
  return gelato<any>("GET", `${ORDER_API}/orders/${encodeURIComponent(id)}`);
}
export async function cancelGelato(id: string) {
  return gelato<any>("POST", `${ORDER_API}/orders/${encodeURIComponent(id)}:cancel`, {});
}
export async function deleteGelatoDraft(id: string) {
  return gelato<any>("DELETE", `${ORDER_API}/orders/${encodeURIComponent(id)}`);
}

/** Gelato fulfillment status → our order status (null: leave as is). */
export function mapGelatoStatus(s: string): string | null {
  switch (s) {
    case "created":
    case "uploading":
    case "passed":
    case "pending_approval":
    case "on_hold":
    case "not_connected":
    case "digitizing":
      return "submitted";
    case "printed":
    case "in_production":
      return "in_production";
    case "shipped":
    case "in_transit":
      return "shipped";
    case "delivered":
      return "delivered";
    case "canceled":
    case "cancelled":
      return "canceled";
    case "failed":
      return "failed";
    default:
      return null;
  }
}

/** Pull the latest status and tracking from Gelato into the order. */
export async function refreshFromGelato(order: OrderRow) {
  if (!order.gelato_order_id) return order;
  const g = await gelatoOrder(order.gelato_order_id);
  const status = mapGelatoStatus(g.fulfillmentStatus);
  const tracking: OrderRow["tracking"] = [];
  for (const sh of [g.shipment, ...(g.shipments ?? [])].filter(Boolean)) {
    for (const p of sh.packages ?? []) {
      if (p.trackingCode || p.trackingUrl) tracking.push({ code: p.trackingCode, url: p.trackingUrl, carrier: sh.shipmentMethodName });
    }
  }
  const changed = g.fulfillmentStatus !== order.gelato_status || JSON.stringify(tracking) !== JSON.stringify(order.tracking ?? []);
  if (!changed) return order;
  const keep = ["refunded", "canceled"].includes(order.status) && status !== "canceled";
  return (
    (await updateOrder(
      order.id,
      { gelato_status: g.fulfillmentStatus, ...(status && !keep ? { status } : {}), ...(tracking.length ? { tracking } : {}) },
      { type: "gelato", note: `Gelato status: ${g.fulfillmentStatus.replace(/_/g, " ")}` },
    )) ?? order
  );
}

// ── Storage: signed upload URLs ─────────────────────────────────────────────────────────────────
const MIME: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf" };
export async function signedUpload(kind: "asset" | "print" | "preview", contentType: string) {
  const ext = MIME[contentType];
  if (!ext) throw new HttpError(400, "Upload a PNG, JPG, WebP or PDF file.");
  const month = new Date().toISOString().slice(0, 7);
  const path = `${kind}/${month}/${randomUUID()}.${ext}`;
  const res = await fetch(`${supabaseUrl()}/storage/v1/object/upload/sign/${BUCKET}/${path}`, {
    method: "POST",
    headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`, "content-type": "application/json" },
    body: "{}",
  });
  if (!res.ok) throw new HttpError(502, "Upload service unavailable, try again.");
  const j = (await res.json()) as { url: string };
  return { uploadUrl: `${supabaseUrl()}/storage/v1${j.url}`, publicUrl: `${publicFileBase()}${path}`, path };
}

// ── Owner notification (Netlify Forms emails it, like contact leads) ────────────────────────────
export async function notifyOwner(origin: string, order: OrderRow, headline: string) {
  const items = order.items.map((it) => `${it.name} ×${it.quantity} (${it.summary}) ${money(it.price)}`).join("\n");
  const body = new URLSearchParams({
    "form-name": "print-order",
    subject: `${headline}: print order #${order.number} · ${money(order.total)}`,
    order: `#${order.number}`,
    status: order.status,
    name: order.name,
    email: order.email,
    phone: order.phone ?? "",
    total: money(order.total),
    items,
    admin: `${origin}/admin/print-orders?order=${order.id}`,
  });
  await fetch(`${origin}/`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body, signal: AbortSignal.timeout(8000) }).catch(() => undefined);
}
