// POST /.netlify/functions/gelato-webhook?token=GELATO_WEBHOOK_TOKEN — Gelato order updates.
// Configure in Gelato → Developer → Webhooks (events: order_status_updated,
// order_item_tracking_code_updated). The webhook only says *which* order changed; the order is
// then re-read from Gelato's API, so a forged payload can't change anything.
import { timingSafeEqual } from "node:crypto";
import { db, json } from "../lib/google";
import { getOrder, refreshFromGelato } from "../lib/print";

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const expected = process.env.GELATO_WEBHOOK_TOKEN ?? "";
  const token = new URL(req.url).searchParams.get("token") ?? "";
  if (!expected || token.length !== expected.length || !timingSafeEqual(Buffer.from(token), Buffer.from(expected))) return json({ error: "Forbidden" }, 403);
  const body = await req.json().catch(() => ({}));
  const gelatoId = String(body.orderId ?? body.id ?? "").slice(0, 80);
  const ref = String(body.orderReferenceId ?? "");
  try {
    let rows = gelatoId && /^[0-9a-f-]{36}$/.test(gelatoId) ? await db(`print_orders?gelato_order_id=eq.${gelatoId}&select=id`) : [];
    if (!rows?.length && /^CC-\d+$/.test(ref)) rows = await db(`print_orders?number=eq.${ref.slice(3)}&select=id`);
    const order = rows?.[0] ? await getOrder(rows[0].id) : null;
    if (order) await refreshFromGelato(order);
  } catch (e) {
    console.error("gelato-webhook", e);
    return json({ error: "retry" }, 500);
  }
  return json({ received: true });
};
