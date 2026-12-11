// POST /.netlify/functions/print-api  { action, ... }
//
// The print shop API. Public actions price products, issue upload URLs for artwork and print
// files, quote shipping, start checkout and show a customer their order. Admin actions (Bearer
// admin session) send paid orders to Gelato, refresh, cancel and refund them.
// Prices are always recomputed here from Gelato's cost + the markup in print_settings: nothing the
// browser sends about money is trusted.
import { HttpError, db, encrypt, decrypt, json, requireAdmin, serverReady } from "../lib/google";
import { markPaid } from "../lib/print-paid";

const gelatoOrderSafe = (id: string) => gelatoOrder(id).catch(() => null);
import {
  buildItems,
  cancelGelato,
  checkoutSession,
  cleanAddress,
  deleteGelatoDraft,
  gelato,
  gelatoOrder,
  gelatoReady,
  getOrder,
  loadSecrets,
  notifyOwner,
  priceList,
  refreshFromGelato,
  resolveVariant,
  settings,
  shippingOptions,
  signedUpload,
  stripe,
  stripeMode,
  stripeReady,
  stripeWebhookReady,
  submitToGelato,
  updateOrder,
  type ClientLine,
  type OrderRow,
} from "../lib/print";

export const config = {
  rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

const ADMIN = new Set(["admin-status", "submit", "draft", "refresh", "cancel", "mark-paid", "save-stripe", "remove-stripe", "gelato-previews"]);
const STRIPE_EVENTS = ["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.expired", "charge.refunded"];
const emailOk = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(e);

/** What a customer may see about their order. */
function publicOrder(o: OrderRow) {
  return {
    id: o.id,
    number: o.number,
    status: o.status,
    createdAt: o.created_at,
    paidAt: o.paid_at,
    name: o.name,
    email: o.email,
    shippingAddress: o.shipping_address,
    shippingLabel: o.shipping_label,
    deliveryEstimate: o.delivery_estimate,
    items: o.items.map((it) => ({ name: it.name, summary: it.summary, quantity: it.quantity, price: it.price, previews: it.previews, slug: it.slug })),
    subtotal: o.subtotal,
    shipping: o.shipping,
    tax: o.tax,
    total: o.total,
    tracking: o.tracking,
    events: o.events.filter((e) => ["created", "paid", "submitted", "gelato", "shipped", "canceled", "refunded", "invoice"].includes(e.type)).map((e) => ({ at: e.at, type: e.type })),
    canPay: o.status === "pending_payment" && stripeReady(),
  };
}

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    if (!serverReady()) throw new HttpError(503, "The print shop is not configured.");
    const body = await req.json().catch(() => ({}));
    const origin = new URL(req.url).origin;
    const action = String(body.action ?? "");
    if (ADMIN.has(action)) await requireAdmin(req);
    await loadSecrets();

    switch (action) {
      // ── Public ──────────────────────────────────────────────────────────────────────────────
      case "config": {
        const s = await settings();
        return json({ disabled: s.disabled_products, payments: stripeReady() ? "stripe" : "invoice", ready: gelatoReady() });
      }

      case "price": {
        const s = await settings();
        const { product, variant } = resolveVariant(String(body.slug), body.options ?? {});
        if (s.disabled_products.includes(product.slug)) throw new HttpError(404, "This product isn't available right now.");
        const list = await priceList(product, variant.uid, s);
        return json({
          uid: variant.uid,
          pricing: list.pricing,
          unitPrice: list.unitPrice,
          tiers: list.tiers.map((t) => ({ quantity: t.quantity, price: t.price })),
        });
      }

      case "upload": {
        const kind = ["asset", "print", "preview"].includes(body.kind) ? body.kind : "asset";
        const size = Number(body.size ?? 0);
        const max = kind === "print" ? 100 : 30;
        if (!(size > 0 && size <= max * 1024 * 1024)) throw new HttpError(400, `Files can be up to ${max} MB.`);
        return json(await signedUpload(kind, String(body.contentType ?? "")));
      }

      case "quote": {
        const s = await settings();
        const items = await buildItems(body.items as ClientLine[], s, { requireFiles: false });
        const address = cleanAddress(body.address, String(body.email ?? ""), body.phone);
        const options = await shippingOptions(items, address, s);
        return json({
          items: items.map((i) => ({ ref: i.ref, price: i.price, quantity: i.quantity })),
          subtotal: round(items.reduce((a, i) => a + i.price, 0)),
          shipping: options.map(({ cost: _cost, ...o }) => o),
        });
      }

      case "checkout": {
        const s = await settings();
        const email = String(body.email ?? "").trim().slice(0, 254);
        const name = String(body.name ?? "").trim().slice(0, 120);
        if (!emailOk(email)) throw new HttpError(400, "Enter a valid email address.");
        if (name.length < 2) throw new HttpError(400, "Enter your name.");
        const phone = String(body.phone ?? "").trim().slice(0, 40) || null;
        const items = await buildItems(body.items as ClientLine[], s, { requireFiles: true });
        const address = cleanAddress(body.address, email, phone ?? undefined);
        const options = await shippingOptions(items, address, s);
        const ship = options.find((o) => o.method === body.shipping) ?? options[0];
        if (!ship) throw new HttpError(400, "No shipping option is available for this address.");
        const subtotal = round(items.reduce((a, i) => a + i.price, 0));
        const total = round(subtotal + ship.price);
        const status = stripeReady() ? "pending_payment" : "awaiting_invoice";
        const rows = await db("print_orders", {
          method: "POST",
          prefer: "return=representation",
          body: JSON.stringify({
            status,
            email,
            name,
            phone,
            company: String(body.company ?? "").trim().slice(0, 120) || null,
            shipping_address: address,
            items,
            shipping_method: ship.method,
            shipping_label: `${ship.label} (${ship.minDays}–${ship.maxDays} business days)`,
            delivery_estimate: { min: ship.minDays, max: ship.maxDays },
            subtotal,
            shipping: ship.price,
            tax: 0,
            total,
            cost_items: round(items.reduce((a, i) => a + i.cost, 0)),
            cost_shipping: ship.cost,
            customer_notes: String(body.notes ?? "").trim().slice(0, 2000) || null,
            events: [{ at: new Date().toISOString(), type: "created", note: status === "awaiting_invoice" ? "Order request (invoice)" : "Checkout started" }],
          }),
        });
        const order = rows?.[0] ? ((await getOrder(rows[0].id)) as OrderRow) : null;
        if (!order) throw new HttpError(500, "Couldn't create the order, please try again.");
        const orderUrl = `${origin}/print/order/${order.id}?t=${order.access_token}`;
        if (status === "awaiting_invoice") {
          await notifyOwner(origin, order, "New order request");
          return json({ url: orderUrl, orderId: order.id, token: order.access_token, mode: "invoice" });
        }
        const session = await checkoutSession(order, origin);
        await updateOrder(order.id, { stripe_session_id: session.id });
        return json({ url: session.url, orderId: order.id, token: order.access_token, mode: "stripe" });
      }

      case "order": {
        const order = await getOrder(String(body.id ?? ""));
        if (!order || !safeEqual(String(body.token ?? ""), order.access_token)) throw new HttpError(404, "Order not found.");
        // Returning from Stripe before the webhook lands: confirm the payment directly
        if (order.status === "pending_payment" && order.stripe_session_id && stripeReady()) {
          const sess = await stripe<any>("GET", `checkout/sessions/${order.stripe_session_id}`).catch(() => null);
          if (sess?.payment_status === "paid") {
            return json(publicOrder(await markPaid(order, sess, origin)));
          }
        }
        return json(publicOrder(order));
      }

      case "pay": {
        // Resume payment for an unpaid order ("Complete payment" on the order page)
        const order = await getOrder(String(body.id ?? ""));
        if (!order || !safeEqual(String(body.token ?? ""), order.access_token)) throw new HttpError(404, "Order not found.");
        if (order.status !== "pending_payment") throw new HttpError(400, "This order doesn't need payment.");
        if (order.stripe_session_id) {
          const old = await stripe<any>("GET", `checkout/sessions/${order.stripe_session_id}`).catch(() => null);
          if (old?.status === "open" && old.url) return json({ url: old.url });
        }
        const session = await checkoutSession(order, origin, String(Date.now()));
        await updateOrder(order.id, { stripe_session_id: session.id });
        return json({ url: session.url });
      }

      // ── Admin ───────────────────────────────────────────────────────────────────────────────
      case "admin-status": {
        let gelatoOk = false;
        let gelatoError: string | null = null;
        if (gelatoReady()) {
          try {
            await gelato("GET", "https://product.gelatoapis.com/v3/catalogs");
            gelatoOk = true;
          } catch (e) {
            gelatoError = e instanceof Error ? e.message : String(e);
          }
        }
        return json({
          gelato: { configured: gelatoReady(), ok: gelatoOk, error: gelatoError },
          stripe: { configured: stripeReady(), mode: stripeMode(), webhook: stripeWebhookReady(), fromEnv: !!process.env.STRIPE_SECRET_KEY },
          webhooks: {
            stripe: `${origin}/.netlify/functions/stripe-webhook`,
            gelato: process.env.GELATO_WEBHOOK_TOKEN ? `${origin}/.netlify/functions/gelato-webhook?token=${process.env.GELATO_WEBHOOK_TOKEN}` : null,
          },
        });
      }

      case "submit":
      case "draft": {
        const order = await getOrder(String(body.id ?? ""));
        if (!order) throw new HttpError(404, "Order not found.");
        if (action === "submit" && !["paid", "failed"].includes(order.status)) throw new HttpError(400, "Only paid orders can be sent to Gelato.");
        if (order.gelato_order_id && order.gelato_status !== "draft") throw new HttpError(400, "This order is already with Gelato.");
        if (order.gelato_order_id && order.gelato_status === "draft") await deleteGelatoDraft(order.gelato_order_id).catch(() => undefined);
        const g = await submitToGelato(order, action === "draft");
        const updated = await updateOrder(
          order.id,
          action === "draft"
            ? { gelato_order_id: g.id, gelato_status: "draft" }
            : { gelato_order_id: g.id, gelato_status: g.fulfillmentStatus, status: "submitted", submitted_at: new Date().toISOString() },
          { type: action === "draft" ? "draft" : "submitted", note: action === "draft" ? `Gelato draft ${g.id}` : `Sent to Gelato (${g.id})` },
        );
        return json({ order: updated });
      }

      case "gelato-previews": {
        // Gelato's own renders of the print files (signed links, valid about a day): the final proof
        const order = await getOrder(String(body.id ?? ""));
        if (!order?.gelato_order_id) return json({ items: {} });
        const g = await gelatoOrderSafe(order.gelato_order_id);
        const items: Record<string, { type: string; url: string }[]> = {};
        for (const it of g?.items ?? []) items[it.itemReferenceId] = (it.previews ?? []).filter((p: { type: string }) => p.type !== "preview_thumbnail");
        return json({ items });
      }

      case "refresh": {
        const order = await getOrder(String(body.id ?? ""));
        if (!order) throw new HttpError(404, "Order not found.");
        return json({ order: await refreshFromGelato(order) });
      }

      case "cancel": {
        const order = await getOrder(String(body.id ?? ""));
        if (!order) throw new HttpError(404, "Order not found.");
        const notes: string[] = [];
        if (order.gelato_order_id) {
          if (order.gelato_status === "draft") await deleteGelatoDraft(order.gelato_order_id).catch(() => undefined);
          else {
            await cancelGelato(order.gelato_order_id); // throws if production already started
            notes.push("Canceled at Gelato");
          }
        }
        let status = "canceled";
        if (body.refund && order.stripe_payment_intent) {
          await stripe("POST", "refunds", { payment_intent: order.stripe_payment_intent, reason: "requested_by_customer" }, `refund-${order.id}`);
          status = "refunded";
          notes.push("Refunded in Stripe");
        }
        const updated = await updateOrder(order.id, { status, ...(order.gelato_status === "draft" ? { gelato_order_id: null, gelato_status: null } : {}) }, { type: status, note: notes.join(" · ") || "Canceled" });
        return json({ order: updated });
      }

      case "mark-paid": {
        const order = await getOrder(String(body.id ?? ""));
        if (!order) throw new HttpError(404, "Order not found.");
        if (!["awaiting_invoice", "pending_payment"].includes(order.status)) throw new HttpError(400, "This order isn't waiting for payment.");
        const updated = await updateOrder(order.id, { status: "paid", paid_at: new Date().toISOString() }, { type: "paid", note: "Marked paid (invoice)" });
        return json({ order: updated });
      }

      case "save-stripe": {
        // Pasted in /admin/print-settings: check the key with Stripe, create the webhook, store both encrypted
        const key = String(body.secretKey ?? "").trim();
        if (!/^sk_(test|live)_[A-Za-z0-9]{10,}$/.test(key)) throw new HttpError(400, "Paste a Stripe secret key: it starts with sk_test_ or sk_live_.");
        if (!origin.startsWith("https://")) throw new HttpError(400, "Connect Stripe from the live site (Stripe needs an https webhook address).");
        const account = await stripe<any>("GET", "account", undefined, undefined, key);
        const old = (await db("print_secrets?id=eq.1&select=stripe_webhook_id,stripe_secret_enc"))?.[0];
        if (old?.stripe_webhook_id && old.stripe_secret_enc) {
          try {
            await stripe("DELETE", `webhook_endpoints/${old.stripe_webhook_id}`, undefined, undefined, decrypt(old.stripe_secret_enc));
          } catch {
            /* already gone or another account */
          }
        }
        const hook = await stripe<{ id: string; secret: string }>(
          "POST",
          "webhook_endpoints",
          { url: `${origin}/.netlify/functions/stripe-webhook`, enabled_events: Object.fromEntries(STRIPE_EVENTS.map((e, i) => [i, e])), description: "Print shop orders (visitcardinal.com)" },
          undefined,
          key,
        );
        const mode = key.startsWith("sk_live") ? "live" : "test";
        await db("print_secrets", {
          method: "POST",
          prefer: "resolution=merge-duplicates",
          body: JSON.stringify({
            id: 1,
            stripe_secret_enc: encrypt(key),
            stripe_account: account.id,
            stripe_mode: mode,
            stripe_webhook_id: hook.id,
            stripe_webhook_secret_enc: encrypt(hook.secret),
            updated_at: new Date().toISOString(),
          }),
        });
        await loadSecrets(true);
        return json({ ok: true, mode, account: account.settings?.dashboard?.display_name ?? account.business_profile?.name ?? account.id });
      }

      case "remove-stripe": {
        const old = (await db("print_secrets?id=eq.1&select=stripe_webhook_id,stripe_secret_enc"))?.[0];
        if (old?.stripe_webhook_id && old.stripe_secret_enc) {
          try {
            await stripe("DELETE", `webhook_endpoints/${old.stripe_webhook_id}`, undefined, undefined, decrypt(old.stripe_secret_enc));
          } catch {
            /* ignore */
          }
        }
        await db("print_secrets?id=eq.1", { method: "DELETE" });
        await loadSecrets(true);
        return json({ ok: true });
      }

      default:
        return json({ error: "Unknown action" }, 400);
    }
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error("print-api", e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
};

const round = (n: number) => Math.round(n * 100) / 100;
function safeEqual(a: string, b: string) {
  if (!a || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
