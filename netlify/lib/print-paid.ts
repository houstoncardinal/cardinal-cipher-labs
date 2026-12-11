// Marks a print order paid after Stripe confirms the payment (webhook, or the customer landing on
// their order page first). Idempotent: only a pending order changes. With auto-submit on, the
// order goes straight to Gelato; otherwise it waits for review in /admin/print-orders.
import { getOrder, notifyOwner, settings, submitToGelato, updateOrder, type OrderRow } from "./print";

export async function markPaid(order: OrderRow, session: { payment_intent?: string | null; amount_total?: number | null; id?: string }, origin: string) {
  if (order.status !== "pending_payment") return order;
  const paidCents = Number(session.amount_total ?? 0);
  const expected = Math.round(order.total * 100);
  const note = paidCents && paidCents !== expected ? `Paid ${(paidCents / 100).toFixed(2)} (expected ${(expected / 100).toFixed(2)})` : "Payment received";
  let updated =
    (await updateOrder(
      order.id,
      { status: "paid", paid_at: new Date().toISOString(), stripe_payment_intent: session.payment_intent ?? null },
      { type: "paid", note },
    )) ?? order;

  const s = await settings(true);
  if (s.auto_submit) {
    try {
      const g = await submitToGelato(updated);
      updated =
        (await updateOrder(
          order.id,
          { gelato_order_id: g.id, gelato_status: g.fulfillmentStatus, status: "submitted", submitted_at: new Date().toISOString() },
          { type: "submitted", note: `Sent to Gelato automatically (${g.id})` },
        )) ?? updated;
    } catch (e) {
      updated = (await updateOrder(order.id, {}, { type: "error", note: `Auto-submit failed: ${e instanceof Error ? e.message : e}` })) ?? updated;
    }
  }
  await notifyOwner(origin, updated, s.auto_submit ? "Paid & sent to Gelato" : "Paid, ready for review");
  return (await getOrder(order.id)) ?? updated;
}
