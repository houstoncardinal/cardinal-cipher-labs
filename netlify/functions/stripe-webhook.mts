// POST /.netlify/functions/stripe-webhook — Stripe events for print orders.
// Configure in Stripe → Developers → Webhooks: this URL, events checkout.session.completed,
// checkout.session.async_payment_succeeded, checkout.session.expired and charge.refunded;
// put its signing secret in STRIPE_WEBHOOK_SECRET.
import { db, json } from "../lib/google";
import { getOrder, loadSecrets, updateOrder, verifyStripe } from "../lib/print";
import { markPaid } from "../lib/print-paid";

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const payload = await req.text();
  await loadSecrets();
  if (!verifyStripe(payload, req.headers.get("stripe-signature"))) return json({ error: "Invalid signature" }, 400);
  const event = JSON.parse(payload);
  const obj = event.data?.object ?? {};
  const origin = new URL(req.url).origin;
  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const order = await getOrder(obj.metadata?.order_id ?? obj.client_reference_id ?? "");
        if (order && obj.payment_status === "paid") await markPaid(order, obj, origin);
        break;
      }
      case "checkout.session.expired": {
        const order = await getOrder(obj.metadata?.order_id ?? "");
        if (order?.status === "pending_payment" && order.stripe_session_id === obj.id)
          await updateOrder(order.id, {}, { type: "expired", note: "Checkout expired without payment" });
        break;
      }
      case "charge.refunded": {
        // Charges don't carry the payment's metadata: find the order by its payment intent
        const pi = String(obj.payment_intent ?? "");
        const rows = /^pi_[A-Za-z0-9]+$/.test(pi) ? await db(`print_orders?stripe_payment_intent=eq.${pi}&select=id`) : [];
        const order = rows?.[0] ? await getOrder(rows[0].id) : null;
        if (order && obj.refunded && order.status !== "refunded") await updateOrder(order.id, { status: "refunded" }, { type: "refunded", note: "Refunded in Stripe" });
        break;
      }
    }
  } catch (e) {
    console.error("stripe-webhook", e);
    return json({ error: "retry" }, 500); // Stripe retries
  }
  return json({ received: true });
};
