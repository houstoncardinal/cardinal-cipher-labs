// /admin/print-orders — print shop orders: review paid orders (proofs + print files), send them to
// Gelato, follow production and tracking, cancel or refund. Margin = what the customer paid minus
// Gelato's cost at checkout.
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, ExternalLink, FileText, Loader2, Package, RefreshCw, Send, Truck, X } from "lucide-react";
import { Empty, Kpi, Notice, Panel, Spinner, Tabs } from "@/components/admin/intel/ui";
import { getPrintProduct, money } from "@/lib/print/catalog";
import { STATUS, useGelatoPreviews, useOrderAction, usePrintAdminStatus, usePrintOrders, useSaveNotes, type PrintOrder } from "@/lib/print/admin";
import { cn } from "@/lib/utils";

type View = "review" | "payment" | "production" | "done" | "all";
const VIEWS: Record<View, (o: PrintOrder) => boolean> = {
  review: (o) => ["paid", "awaiting_invoice", "failed"].includes(o.status),
  payment: (o) => o.status === "pending_payment",
  production: (o) => ["submitted", "in_production", "shipped"].includes(o.status),
  done: (o) => ["delivered", "canceled", "refunded"].includes(o.status),
  all: () => true,
};
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export function AdminPrintOrders() {
  const { data: orders, isLoading, error } = usePrintOrders();
  const { data: status } = usePrintAdminStatus();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<View>("review");
  const [q, setQ] = useState("");
  const openId = params.get("order");
  const open = orders?.find((o) => o.id === openId) ?? null;

  const counts = useMemo(() => Object.fromEntries((Object.keys(VIEWS) as View[]).map((v) => [v, (orders ?? []).filter(VIEWS[v]).length])) as Record<View, number>, [orders]);
  useEffect(() => {
    if (orders && !counts.review && view === "review" && counts.all) setView(counts.production ? "production" : "all");
  }, [orders]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = (orders ?? [])
    .filter(VIEWS[view])
    .filter((o) => !q || `${o.number} ${o.name} ${o.email} ${o.company ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  const paid = (orders ?? []).filter((o) => o.paid_at && !["canceled", "refunded"].includes(o.status));
  const revenue = paid.reduce((a, o) => a + o.total, 0);
  const cost = paid.reduce((a, o) => a + (o.cost_items ?? 0) + (o.cost_shipping ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-display text-2xl font-semibold text-foreground">Print orders</p>
          <p className="mt-1 text-sm text-muted-foreground">Orders from the print shop. Check each paid order, then send it to Gelato for printing.</p>
        </div>
        <a href="/print" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-semibold hover:bg-muted">
          Open the shop <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {status && !status.stripe.configured && (
        <Notice tone="info">Online payment isn't connected yet, so checkout creates <b>order requests</b>: invoice the customer, press “Mark paid”, then send it to Gelato. Add Stripe in Print shop settings.</Notice>
      )}
      {status && status.gelato.configured && !status.gelato.ok && <Notice tone="error">Gelato isn't responding: {status.gelato.error}</Notice>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Needs review" value={counts.review} />
        <Kpi label="In production" value={counts.production} />
        <Kpi label="Paid revenue" value={money(revenue)} />
        <Kpi label="Margin after Gelato" value={money(revenue - cost)} hint={revenue ? `${Math.round(((revenue - cost) / revenue) * 100)}% of revenue` : undefined} />
      </div>

      <Panel
        title="Orders"
        action={<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, #" className="h-9 w-56 border border-border bg-background px-3 text-sm" aria-label="Search orders" />}
        bodyClass="p-0"
      >
        <div className="border-b border-border px-4 py-3">
          <Tabs<View>
            value={view}
            onChange={setView}
            options={[
              { id: "review", label: "Needs review", count: counts.review },
              { id: "payment", label: "Awaiting payment", count: counts.payment },
              { id: "production", label: "In production", count: counts.production },
              { id: "done", label: "Completed", count: counts.done },
              { id: "all", label: "All", count: counts.all },
            ]}
          />
        </div>
        {isLoading ? (
          <div className="p-6">
            <Spinner />
          </div>
        ) : error ? (
          <div className="p-6">
            <Notice tone="error">{(error as Error).message}</Notice>
          </div>
        ) : !rows.length ? (
          <div className="p-6">
            <Empty icon={Package} title={counts.all ? "Nothing here" : "No print orders yet"}>
              {counts.all ? "Try another tab." : "Orders placed in the print shop appear here."}
            </Empty>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => setParams({ order: o.id })} className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-3 text-left hover:bg-muted/50 sm:px-5">
                  <div className="flex -space-x-3">
                    {o.items.slice(0, 3).map((it, i) => (
                      <div key={i} className="h-12 w-12 overflow-hidden rounded-md border border-border bg-muted">
                        {it.previews[0] ? <img src={it.previews[0]} alt="" className="h-full w-full object-contain" /> : <FileText className="m-3 h-6 w-6 text-muted-foreground" />}
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      #{o.number} · {o.name}
                      {o.company ? <span className="font-normal text-muted-foreground"> · {o.company}</span> : null}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {o.items.map((it) => `${it.name} ×${it.quantity}`).join(", ")} · {when(o.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">{money(o.total)}</p>
                    <span className={cn("mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold", STATUS[o.status]?.tone)}>{STATUS[o.status]?.label ?? o.status}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {open && <OrderDrawer order={open} onClose={() => setParams({})} />}
    </div>
  );
}

function OrderDrawer({ order: o, onClose }: { order: PrintOrder; onClose: () => void }) {
  const act = useOrderAction();
  const saveNotes = useSaveNotes();
  const gelatoPreviews = useGelatoPreviews(o.id, o.gelato_order_id);
  const [notes, setNotes] = useState(o.admin_notes ?? "");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => setNotes(o.admin_notes ?? ""), [o.id, o.admin_notes]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const cost = (o.cost_items ?? 0) + (o.cost_shipping ?? 0);
  const margin = o.total - cost;
  const a = o.shipping_address;
  const run = (action: "submit" | "draft" | "refresh" | "cancel" | "mark-paid", extra: { refund?: boolean } = {}) => {
    setConfirm(null);
    act.mutate({ action, id: o.id, ...extra });
  };
  const canSubmit = ["paid", "failed"].includes(o.status) && (!o.gelato_order_id || o.gelato_status === "draft");

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside className="h-full w-full max-w-2xl overflow-y-auto bg-background shadow-2xl" onClick={(e) => e.stopPropagation()} aria-label={`Order ${o.number}`}>
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-background px-5 py-4">
          <div>
            <p className="font-display text-xl font-semibold">Order #{o.number}</p>
            <p className="text-xs text-muted-foreground">
              {when(o.created_at)} · <span className={cn("rounded px-1.5 py-0.5 font-semibold", STATUS[o.status]?.tone)}>{STATUS[o.status]?.label ?? o.status}</span>
              {o.gelato_status && <span> · Gelato: {o.gelato_status.replace(/_/g, " ")}</span>}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1.5 hover:bg-muted" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-6 p-5">
          {act.error && <Notice tone="error">{(act.error as Error).message}</Notice>}

          {/* Actions */}
          <div className="space-y-3 border border-border p-4">
            {canSubmit && (
              <>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 accent-primary" />
                  <span>I've checked the proofs and print files below (sharp images, nothing important near the edges, correct options).</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!checked || act.isPending}
                    onClick={() => (confirm === "submit" ? run("submit") : setConfirm("submit"))}
                    className="inline-flex h-10 items-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {act.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {confirm === "submit" ? `Confirm: print & bill ~${money(cost)} to Gelato` : "Send to Gelato for printing"}
                  </button>
                  <button type="button" disabled={act.isPending} onClick={() => run("draft")} className="inline-flex h-10 items-center gap-2 border border-border px-3 text-sm font-semibold hover:bg-muted">
                    {o.gelato_status === "draft" ? "Recreate Gelato draft" : "Create Gelato draft (not printed)"}
                  </button>
                </div>
                {o.gelato_status === "draft" && <p className="text-xs text-muted-foreground">A draft exists in your Gelato dashboard ({o.gelato_order_id}) to preview. Sending the order replaces it.</p>}
              </>
            )}
            {o.status === "awaiting_invoice" && (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-muted-foreground">Order request (no online payment). Invoice {o.email} for {money(o.total)}, then:</p>
                <button type="button" onClick={() => run("mark-paid")} className="inline-flex h-10 items-center gap-2 bg-foreground px-4 text-sm font-semibold text-background">
                  <CheckCircle2 className="h-4 w-4" /> Mark paid
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {o.gelato_order_id && o.gelato_status !== "draft" && (
                <button type="button" disabled={act.isPending} onClick={() => run("refresh")} className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-semibold hover:bg-muted">
                  <RefreshCw className={cn("h-4 w-4", act.isPending && "animate-spin")} /> Refresh from Gelato
                </button>
              )}
              {!["canceled", "refunded", "delivered", "shipped"].includes(o.status) && (
                <button
                  type="button"
                  onClick={() => (confirm === "cancel" ? run("cancel", { refund: !!o.stripe_payment_intent }) : setConfirm("cancel"))}
                  className="inline-flex h-9 items-center gap-2 border border-red-200 px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  <AlertTriangle className="h-4 w-4" />
                  {confirm === "cancel" ? (o.stripe_payment_intent ? `Confirm cancel & refund ${money(o.total)}` : "Confirm cancel") : o.stripe_payment_intent ? "Cancel & refund" : "Cancel order"}
                </button>
              )}
            </div>
          </div>

          {/* Items */}
          <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">Items</h3>
            <ul className="space-y-4">
              {o.items.map((it) => {
                const p = getPrintProduct(it.slug);
                return (
                  <li key={it.ref} className="border border-border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {it.name} × {it.quantity.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">{it.summary}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">{it.uid}</p>
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-semibold tabular-nums">{money(it.price)}</p>
                        <p className="text-xs text-muted-foreground">Gelato {money(it.cost)}</p>
                      </div>
                    </div>
                    {it.previews.length > 0 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto">
                        {it.previews.map((src, i) => (
                          <a key={i} href={src} target="_blank" rel="noreferrer" className="block h-40 shrink-0 border border-border bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                            <img src={src} alt={`Proof ${i + 1}`} className="h-full w-auto object-contain" />
                          </a>
                        ))}
                      </div>
                    )}
                    {(gelatoPreviews.data?.items[it.ref]?.length ?? 0) > 0 && (
                      <div className="mt-3">
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Gelato's production preview</p>
                        <div className="flex gap-2 overflow-x-auto">
                          {gelatoPreviews.data!.items[it.ref].map((pv) => (
                            <a key={pv.type} href={pv.url} target="_blank" rel="noreferrer" className="block h-40 shrink-0 border border-border bg-muted">
                              <img src={pv.url} alt={pv.type.replace(/_/g, " ")} className="h-full w-auto object-contain" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {it.files.map((f, i) => (
                        <a key={i} href={f.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1 text-xs font-semibold hover:bg-muted">
                          <FileText className="h-3.5 w-3.5" /> Print file{it.files.length > 1 ? ` (${f.type === "default" ? "front" : f.type})` : ""} <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                    {p?.verify && <p className="mt-2 text-[11px] text-amber-700">Check: {p.verify}</p>}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Money */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="border border-border p-4 text-sm">
              <p className="mb-2 font-semibold">Customer paid</p>
              <Row k="Items" v={money(o.subtotal)} />
              <Row k={`Shipping (${o.shipping_label ?? o.shipping_method})`} v={money(o.shipping)} />
              <Row k="Total" v={money(o.total)} bold />
              {o.paid_at && <p className="mt-2 text-xs text-muted-foreground">Paid {when(o.paid_at)}</p>}
            </div>
            <div className="border border-border p-4 text-sm">
              <p className="mb-2 font-semibold">Your cost (at checkout)</p>
              <Row k="Gelato items" v={money(o.cost_items ?? 0)} />
              <Row k="Gelato shipping" v={money(o.cost_shipping ?? 0)} />
              <Row k="Margin" v={`${money(margin)} (${o.total ? Math.round((margin / o.total) * 100) : 0}%)`} bold />
              <p className="mt-2 text-xs text-muted-foreground">Before Stripe fees (≈2.9% + 30¢).</p>
            </div>
          </section>

          {/* Customer */}
          <section className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="font-semibold">Customer</p>
              <p className="mt-1">{o.name}</p>
              {o.company && <p>{o.company}</p>}
              <a href={`mailto:${o.email}?subject=Your print order %23${o.number}`} className="text-primary hover:underline">
                {o.email}
              </a>
              {o.phone && (
                <p>
                  <a href={`tel:${o.phone}`} className="text-primary hover:underline">
                    {o.phone}
                  </a>
                </p>
              )}
              <a href={`/print/order/${o.id}?t=${o.access_token}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                Customer's order page <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div>
              <p className="font-semibold">Ship to</p>
              <p className="mt-1 text-muted-foreground">
                {a.firstName} {a.lastName}
                <br />
                {a.companyName && (
                  <>
                    {a.companyName}
                    <br />
                  </>
                )}
                {a.addressLine1}
                {a.addressLine2 ? `, ${a.addressLine2}` : ""}
                <br />
                {a.city}, {a.state} {a.postCode}
              </p>
              {o.tracking.length > 0 && (
                <div className="mt-2 space-y-1">
                  {o.tracking.map((t, i) => (
                    <a key={i} href={t.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <Truck className="h-3.5 w-3.5" /> {t.carrier} {t.code}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>

          {o.customer_notes && (
            <section className="border-l-4 border-primary bg-muted/50 p-3 text-sm">
              <p className="font-semibold">Customer note</p>
              <p className="mt-1 whitespace-pre-wrap">{o.customer_notes}</p>
            </section>
          )}

          <section>
            <p className="mb-2 text-sm font-semibold">Internal notes</p>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full border border-border bg-background p-2 text-sm" />
            <button type="button" onClick={() => saveNotes.mutate({ id: o.id, notes })} disabled={saveNotes.isPending || notes === (o.admin_notes ?? "")} className="mt-2 h-9 border border-border px-3 text-sm font-semibold disabled:opacity-50">
              {saveNotes.isPending ? "Saving…" : "Save notes"}
            </button>
          </section>

          <section>
            <p className="mb-2 text-sm font-semibold">History</p>
            <ol className="space-y-1.5 border-l border-border pl-4 text-xs">
              {[...o.events].reverse().map((e, i) => (
                <li key={i}>
                  <span className="text-muted-foreground">{when(e.at)}</span> · <span className="font-semibold">{e.type}</span>
                  {e.note ? ` · ${e.note}` : ""}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </aside>
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3 py-0.5", bold && "mt-1 border-t border-border pt-1.5 font-semibold")}>
      <span className={bold ? "" : "text-muted-foreground"}>{k}</span>
      <span className="tabular-nums">{v}</span>
    </div>
  );
}
