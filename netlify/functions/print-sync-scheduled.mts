// Every 30 minutes: refresh open print orders from Gelato (status and tracking), so orders stay
// current even without the Gelato webhook.
import { db } from "../lib/google";
import { gelatoReady, getOrder, refreshFromGelato } from "../lib/print";

export const config = { schedule: "*/30 * * * *" };

export default async () => {
  if (!gelatoReady()) return;
  const rows: { id: string }[] =
    (await db("print_orders?status=in.(submitted,in_production,shipped)&gelato_order_id=not.is.null&select=id&order=updated_at.asc&limit=40").catch(() => [])) ?? [];
  for (const { id } of rows) {
    const order = await getOrder(id);
    if (order) await refreshFromGelato(order).catch((e) => console.error("print-sync", id, e instanceof Error ? e.message : e));
  }
};
