// /admin/print-settings — the print shop's connections (Gelato, Stripe), pricing (markup over
// Gelato's cost, per product), which products are on sale, and whether paid orders auto-submit.
import { useEffect, useState } from "react";
import { CheckCircle2, Copy, ExternalLink, KeyRound, Loader2, XCircle } from "lucide-react";
import { Notice, Panel, Spinner } from "@/components/admin/intel/ui";
import { catalogDate, money, printProducts, retail } from "@/lib/print/catalog";
import { adminPrintApi, usePrintAdminStatus, usePrintSettings, useSavePrintSettings, type PrintSettings } from "@/lib/print/admin";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export function AdminPrintSettings() {
  const { data: s, isLoading, error } = usePrintSettings();
  const save = useSavePrintSettings();
  const [draft, setDraft] = useState<PrintSettings | null>(null);
  useEffect(() => {
    if (s) setDraft(s);
  }, [s]);

  if (isLoading || !draft) return error ? <Notice tone="error">{(error as Error).message}</Notice> : <Spinner />;
  const dirty = JSON.stringify(draft) !== JSON.stringify(s);
  const markup = (slug: string) => (draft.product_markup[slug] ?? draft.markup_pct) as number;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-display text-2xl font-semibold text-foreground">Print shop settings</p>
          <p className="mt-1 text-sm text-muted-foreground">Connections, pricing and products for the print shop (printed and shipped by Gelato).</p>
        </div>
        <div className="flex items-center gap-2">
          {save.error && <span className="text-sm text-red-600">{(save.error as Error).message}</span>}
          {save.isSuccess && !dirty && <span className="text-sm text-emerald-700">Saved</span>}
          <button type="button" disabled={!dirty || save.isPending} onClick={() => save.mutate(draft)} className="inline-flex h-9 items-center gap-2 bg-foreground px-4 text-sm font-semibold text-background disabled:opacity-40">
            {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
          </button>
        </div>
      </div>

      <Connections />

      <Panel title="Pricing" sub="Customer price = Gelato's live cost × (1 + markup), rounded up to a price ending in .49 or .99.">
        <div className="grid gap-5 sm:grid-cols-3">
          <NumberField label="Default markup" suffix="%" value={draft.markup_pct} onChange={(v) => setDraft({ ...draft, markup_pct: v })} />
          <NumberField label="Shipping markup" suffix="%" value={draft.shipping_markup_pct} onChange={(v) => setDraft({ ...draft, shipping_markup_pct: v })} hint="0% = charge Gelato's shipping at cost" />
          <label className="flex items-start gap-3 border border-border p-3 text-sm">
            <input type="checkbox" checked={draft.auto_submit} onChange={(e) => setDraft({ ...draft, auto_submit: e.target.checked })} className="mt-1 accent-primary" />
            <span>
              <span className="font-semibold">Send paid orders to Gelato automatically</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">Off (recommended): each paid order waits in Print orders for you to check the files first.</span>
            </span>
          </label>
        </div>
      </Panel>

      <Panel title="Products" sub={`Catalog from Gelato, generated ${catalogDate}. Turn products off to hide them from the shop.`} bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold">On sale</th>
                <th className="px-4 py-2.5 font-semibold">Product</th>
                <th className="px-4 py-2.5 text-right font-semibold">Gelato from</th>
                <th className="px-4 py-2.5 font-semibold">Markup</th>
                <th className="px-4 py-2.5 text-right font-semibold">Customer from</th>
                <th className="px-4 py-2.5 text-right font-semibold">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {printProducts.map((p) => {
                const on = !draft.disabled_products.includes(p.slug);
                const pct = markup(p.slug);
                const price = p.fromCost != null ? retail(p.fromCost, pct) : null;
                const overridden = draft.product_markup[p.slug] != null;
                return (
                  <tr key={p.slug} className={cn(!on && "opacity-50")}>
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={(e) =>
                          setDraft({ ...draft, disabled_products: e.target.checked ? draft.disabled_products.filter((x) => x !== p.slug) : [...draft.disabled_products, p.slug] })
                        }
                        className="accent-primary"
                        aria-label={`${p.name} on sale`}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <a href={p.path} target="_blank" rel="noreferrer" className="font-semibold hover:text-primary">
                        {p.name}
                      </a>
                      <p className="text-xs text-muted-foreground">
                        {p.variantCount} variants{p.verify ? ` · check with a sample: ${p.verify}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      {p.fromCost != null ? money(p.fromCost) : "—"}
                      <span className="block text-xs text-muted-foreground">{p.pricing === "unit" ? "each" : `for ${p.fromQty}`}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={500}
                          value={pct}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            const next = { ...draft.product_markup };
                            if (v === draft.markup_pct || e.target.value === "") delete next[p.slug];
                            else next[p.slug] = Math.max(0, Math.min(500, v));
                            setDraft({ ...draft, product_markup: next });
                          }}
                          className={cn("h-8 w-20 border bg-background px-2 text-sm tabular-nums", overridden ? "border-primary" : "border-border")}
                          aria-label={`${p.name} markup percent`}
                        />
                        <span className="text-xs text-muted-foreground">%</span>
                        {overridden && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = { ...draft.product_markup };
                              delete next[p.slug];
                              setDraft({ ...draft, product_markup: next });
                            }}
                            className="text-xs text-muted-foreground underline"
                          >
                            reset
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{price != null ? money(price) : "—"}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">{price != null && p.fromCost != null ? money(price - p.fromCost) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          The “from” prices on the public product pages use the default 60% markup until the next site update; live prices in the designer, cart and checkout always use these settings.
        </p>
      </Panel>
    </div>
  );
}

function NumberField({ label, value, onChange, suffix, hint }: { label: string; value: number; onChange: (v: number) => void; suffix?: string; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="font-semibold">{label}</span>
      <span className="mt-1.5 flex h-10 items-center border border-border bg-background pr-3">
        <input type="number" min={0} max={500} value={value} onChange={(e) => onChange(Math.max(0, Math.min(500, Number(e.target.value) || 0)))} className="h-full w-full bg-transparent px-3 tabular-nums outline-none" />
        {suffix && <span className="text-muted-foreground">{suffix}</span>}
      </span>
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

function Connections() {
  const { data: st, isLoading, refetch } = usePrintAdminStatus();
  const qc = useQueryClient();
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await adminPrintApi<{ mode: string; account: string }>("save-stripe", { secretKey: key });
      setKey("");
      setMsg({ ok: true, text: `Connected to ${r.account} (${r.mode} mode). Payments and the webhook are set up.` });
      await refetch();
      qc.invalidateQueries({ queryKey: ["print", "config"] });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Couldn't connect." });
    } finally {
      setBusy(false);
    }
  }
  async function disconnect() {
    setBusy(true);
    try {
      await adminPrintApi("remove-stripe");
      await refetch();
      setMsg({ ok: true, text: "Stripe disconnected. Checkout now creates order requests." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Gelato" sub="Prints and ships every order.">
        {isLoading || !st ? (
          <Spinner />
        ) : (
          <div className="space-y-3 text-sm">
            <Status ok={st.gelato.ok} text={st.gelato.ok ? "Connected: catalog, prices and orders work" : st.gelato.configured ? `Error: ${st.gelato.error}` : "No API key set"} />
            {st.webhooks.gelato && (
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  Optional, for instant status updates (orders also refresh every 30 minutes): in Gelato go to <b>Developer → Webhooks</b>, add this URL, and tick the order status and tracking events.
                </p>
                <div className="flex gap-2">
                  <input readOnly value={st.webhooks.gelato} className="h-9 min-w-0 flex-1 border border-border bg-muted/50 px-2 font-mono text-[11px]" onFocus={(e) => e.currentTarget.select()} aria-label="Gelato webhook URL" />
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(st.webhooks.gelato ?? "");
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 border border-border px-3 text-xs font-semibold"
                  >
                    <Copy className="h-3.5 w-3.5" /> {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            )}
            <a href="https://dashboard.gelato.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Open Gelato dashboard <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </Panel>

      <Panel title="Stripe payments" sub="Customers pay by card at checkout; the money goes to your Stripe account.">
        {isLoading || !st ? (
          <Spinner />
        ) : (
          <div className="space-y-3 text-sm">
            {st.stripe.configured ? (
              <>
                <Status ok text={`Connected (${st.stripe.mode} mode)${st.stripe.webhook ? " · webhook active" : " · webhook missing"}`} />
                {st.stripe.mode === "test" && <p className="text-xs text-amber-700">Test mode: use card 4242 4242 4242 4242 to place test orders. Paste a live key (sk_live_…) when you're ready to take real payments.</p>}
                {!st.stripe.fromEnv && (
                  <button type="button" disabled={busy} onClick={() => void disconnect()} className="text-xs font-semibold text-red-700 underline">
                    Disconnect Stripe
                  </button>
                )}
              </>
            ) : (
              <Status ok={false} text="Not connected: checkout creates order requests you invoice yourself" />
            )}
            {!st.stripe.fromEnv && (
              <form onSubmit={connect} className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  In Stripe, open <b>Developers → API keys</b> and copy the <b>Secret key</b>. Paste it here: we verify it, set up the payment webhook for you, and store it encrypted.
                </p>
                <div className="flex gap-2">
                  <span className="relative min-w-0 flex-1">
                    <KeyRound className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                      type="password"
                      autoComplete="off"
                      value={key}
                      onChange={(e) => setKey(e.target.value)}
                      placeholder={st.stripe.configured ? "Replace with a new key (sk_live_…)" : "sk_test_… or sk_live_…"}
                      className="h-9 w-full border border-border bg-background pl-8 pr-2 font-mono text-xs"
                      aria-label="Stripe secret key"
                    />
                  </span>
                  <button type="submit" disabled={busy || key.length < 20} className="inline-flex h-9 items-center gap-1.5 bg-foreground px-3 text-xs font-semibold text-background disabled:opacity-40">
                    {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {st.stripe.configured ? "Replace key" : "Connect Stripe"}
                  </button>
                </div>
              </form>
            )}
            {msg && <p className={cn("text-xs", msg.ok ? "text-emerald-700" : "text-red-600")}>{msg.text}</p>}
          </div>
        )}
      </Panel>
    </div>
  );
}

function Status({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p className={cn("flex items-start gap-2 font-medium", ok ? "text-emerald-700" : "text-muted-foreground")}>
      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />} {text}
    </p>
  );
}
