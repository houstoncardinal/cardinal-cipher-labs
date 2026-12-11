// The designer's order panel: product options, quantity (or a size grid for apparel), the live
// price from Gelato + markup, a preflight check, and Add to cart (exports and uploads the print files).
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { AlertTriangle, Check, FileUp, Loader2, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { closestSelection, isAvailable, money, usesPdf, type PrintProduct, type Selection, type Variants } from "@/lib/print/catalog";
import { printApi, uploadFile, usePrice, type PriceInfo } from "@/lib/print/api";
import { addToCart, removeLine, useCart } from "@/lib/print/cart";
import { cn } from "@/lib/utils";
import { inspectPdf, type DesignState } from "./engine";
import { snapshotKey, type DesignerApi, type Warning } from "./useDesigner";

type Props = {
  api: DesignerApi;
  product: PrintProduct;
  variants: Variants;
  selection: Selection;
  setSelection: (s: Selection) => void;
  editLineId?: string | null;
  initialQuantity?: number;
};

export function OrderPanel({ api, product, variants, selection, setSelection, editLineId, initialQuantity }: Props) {
  const garment = product.options.some((o) => o.key === "size") && product.editor === "garment";
  const price = usePrice(product.slug, selection);
  const [qty, setQty] = useState<number>(() => initialQuantity ?? (product.pricing === "pack" ? product.quantities.find((q) => q >= 100) ?? product.quantities[0] ?? 1 : 1));
  const [sizes, setSizes] = useState<Record<string, number>>(() => (garment ? { [selection.size]: initialQuantity ?? 1 } : {}));
  const [busy, setBusy] = useState<{ text: string; pct?: number } | null>(null);
  const [issues, setIssues] = useState<Warning[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [pdf, setPdf] = useState<{ url: string; name: string; pages: number; note: string; ok: boolean } | null>(null);
  const { count } = useCart();

  const choose = (key: string, value: string) => {
    const want = { ...selection, [key]: value };
    setSelection(variants[productKey(product, want)] ? want : closestSelection(product, variants, want, key));
    setAdded(false);
  };

  // Apparel: price every size in the chosen color and print sides
  const sizeOpt = product.options.find((o) => o.key === "size");
  const sizeQueries = useQueries({
    queries: (garment && sizeOpt ? sizeOpt.values : []).map((v) => ({
      queryKey: ["print", "price", product.slug, { ...selection, size: v.id }],
      queryFn: () => printApi<PriceInfo>("price", { slug: product.slug, options: { ...selection, size: v.id } }),
      enabled: !!variants[productKey(product, { ...selection, size: v.id })],
      staleTime: 10 * 60_000,
    })),
  });
  const sizePrices = useMemo(() => {
    const out: Record<string, number | null> = {};
    (sizeOpt?.values ?? []).forEach((v, i) => (out[v.id] = sizeQueries[i]?.data?.unitPrice ?? null));
    return out;
  }, [sizeOpt, sizeQueries]);

  const total = useMemo(() => {
    if (garment) return Object.entries(sizes).reduce((a, [s, n]) => a + (sizePrices[s] ?? 0) * n, 0);
    if (!price.data) return null;
    if (price.data.pricing === "unit") return (price.data.unitPrice ?? 0) * qty;
    return price.data.tiers.find((t) => t.quantity === qty)?.price ?? null;
  }, [garment, sizes, sizePrices, price.data, qty]);
  const pieces = garment ? Object.values(sizes).reduce((a, b) => a + b, 0) : qty;

  // Keep the pack quantity valid when tiers load
  const tiers = price.data?.pricing === "pack" ? price.data.tiers : [];
  if (tiers.length && !tiers.some((t) => t.quantity === qty)) {
    const next = tiers.find((t) => t.quantity >= qty)?.quantity ?? tiers[tiers.length - 1].quantity;
    if (next !== qty) setTimeout(() => setQty(next));
  }

  async function add(force = false) {
    setError(null);
    if (pieces < 1) {
      setError("Choose at least one.");
      return;
    }
    if (!pdf) {
      const w = api.warnings();
      if (w.some((x) => x.level === "error") || (!force && w.length)) {
        setIssues(w);
        return;
      }
    }
    setIssues(null);
    try {
      let files: { type: string; url: string }[];
      let previews: string[] = [];
      let design: DesignState | null = null;
      if (pdf) {
        files = [{ type: "default", url: pdf.url }];
      } else {
        const out = await api.exportFiles((text, pct) => setBusy({ text, pct }));
        files = out.files;
        previews = out.previews;
        design = out.design;
      }
      setBusy({ text: "Adding to cart…" });
      if (editLineId) removeLine(editLineId);
      const lines = garment
        ? Object.entries(sizes)
            .filter(([, n]) => n > 0)
            .map(([size, n]) => ({ options: { ...selection, size }, quantity: n, price: sizePrices[size] != null ? (sizePrices[size] as number) * n : null }))
        : [{ options: selection, quantity: qty, price: total }];
      for (const l of lines) {
        const next = addToCart({ slug: product.slug, options: l.options, quantity: l.quantity, files, previews, price: l.price });
        const id = next[next.length - 1].id;
        if (design) {
          try {
            localStorage.setItem(snapshotKey(id), JSON.stringify({ ...design, selection: l.options }));
          } catch {
            /* ignore */
          }
        }
      }
      setAdded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Options */}
      <div className="space-y-4">
        {product.options.map((o) => {
          if (garment && o.key === "size") return null;
          const swatches = o.values.some((v) => v.swatch);
          return (
            <fieldset key={o.key}>
              <legend className="mb-2 flex w-full items-baseline justify-between text-xs font-semibold">
                <span className="uppercase tracking-[0.12em] text-muted-foreground">{o.label}</span>
                {swatches && <span className="font-medium normal-case text-foreground">{o.values.find((v) => v.id === selection[o.key])?.label}</span>}
              </legend>
              {swatches ? (
                <div className="flex flex-wrap gap-2">
                  {o.values.map((v) => {
                    const on = selection[o.key] === v.id;
                    const ok = isAvailable(product, variants, selection, o.key, v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => choose(o.key, v.id)}
                        title={v.label}
                        aria-label={v.label}
                        aria-pressed={on}
                        className={cn("h-8 w-8 rounded-full border border-black/15 transition-transform hover:scale-110", on && "ring-2 ring-primary ring-offset-2", !ok && "opacity-40")}
                        style={{ background: v.swatch }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {o.values.map((v) => {
                    const on = selection[o.key] === v.id;
                    const ok = isAvailable(product, variants, selection, o.key, v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => choose(o.key, v.id)}
                        aria-pressed={on}
                        className={cn(
                          "rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                          on ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40",
                          !ok && !on && "border-dashed text-muted-foreground",
                        )}
                        title={ok ? undefined : "Available with other options. Selecting it adjusts them."}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      {/* Quantity */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{garment ? "Sizes & quantities" : "Quantity"}</p>
        {garment && sizeOpt ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {sizeOpt.values.map((v) => {
              const ok = !!variants[productKey(product, { ...selection, size: v.id })];
              const n = sizes[v.id] ?? 0;
              return (
                <div key={v.id} className={cn("rounded-lg border px-2.5 py-2", n ? "border-foreground" : "border-border", !ok && "opacity-40")}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold">{v.label}</span>
                    <span className="text-muted-foreground">{sizePrices[v.id] != null ? money(sizePrices[v.id] as number) : ok ? "…" : "n/a"}</span>
                  </div>
                  <Stepper value={n} disabled={!ok} onChange={(x) => setSizes((s) => ({ ...s, [v.id]: x }))} />
                </div>
              );
            })}
          </div>
        ) : price.data?.pricing === "pack" ? (
          <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm font-medium" aria-label="Quantity">
            {price.data.tiers.map((t) => (
              <option key={t.quantity} value={t.quantity}>
                {t.quantity.toLocaleString()} · {money(t.price)} ({money(t.price / t.quantity)} each)
              </option>
            ))}
          </select>
        ) : (
          <div className="flex items-center gap-3">
            <Stepper value={qty} min={1} onChange={setQty} large />
            {price.data?.unitPrice != null && <span className="text-sm text-muted-foreground">{money(price.data.unitPrice)} each</span>}
          </div>
        )}
        {price.isLoading && !garment && <p className="mt-2 text-xs text-muted-foreground">Getting live prices…</p>}
        {price.error && <p className="mt-2 text-xs text-red-600">{(price.error as Error).message}</p>}
      </div>

      {/* Print-ready PDF instead of the designer */}
      {usesPdf(product) && <PdfUpload product={product} surfaces={api.surfaces.length} expected={api.surfaces[0]} pdf={pdf} setPdf={setPdf} />}

      {/* Total + add */}
      <div className="rounded-xl border border-border bg-muted/40 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">{pieces.toLocaleString()} {pieces === 1 ? "piece" : "pieces"}</span>
          <span className="font-display text-2xl font-semibold tabular-nums">{total != null ? money(total) : "—"}</span>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">Shipping is calculated at checkout. Most orders arrive in 1–2 weeks; express is available.</p>

        {issues && (
          <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold">Before you order</p>
              <button type="button" onClick={() => setIssues(null)} aria-label="Dismiss">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <ul className="space-y-1.5">
              {issues.map((w, i) => (
                <li key={i} className="flex gap-1.5">
                  <AlertTriangle className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", w.level === "error" ? "text-red-600" : "text-amber-600")} aria-hidden />
                  <button type="button" className="text-left hover:underline" onClick={() => w.surface && api.setActive(w.surface)}>
                    {w.text}
                  </button>
                </li>
              ))}
            </ul>
            {!issues.some((w) => w.level === "error") && (
              <button type="button" onClick={() => void add(true)} className="w-full rounded-md bg-amber-900 px-3 py-2 text-xs font-semibold text-white">
                Looks good, add to cart anyway
              </button>
            )}
          </div>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {added ? (
          <div className="mt-4 space-y-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <Check className="h-4 w-4" aria-hidden /> {editLineId ? "Cart updated" : "Added to your cart"}
            </p>
            <Link to="/print/cart" className="flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              <ShoppingBag className="h-4 w-4" aria-hidden /> Go to cart ({count})
            </Link>
            <button type="button" onClick={() => setAdded(false)} className="h-10 w-full rounded-md border border-border text-sm font-semibold hover:bg-muted">
              Keep designing
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!!busy || total == null}
            onClick={() => void add()}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                {busy.text}
                {busy.pct != null ? ` ${busy.pct}%` : ""}
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" aria-hidden />
                {editLineId ? "Update cart" : "Add to cart"}
                {total != null ? ` · ${money(total)}` : ""}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

const productKey = (p: PrintProduct, sel: Selection) => p.options.map((o) => sel[o.key]).join("|");

function Stepper({ value, onChange, min = 0, disabled, large }: { value: number; onChange: (n: number) => void; min?: number; disabled?: boolean; large?: boolean }) {
  const set = (n: number) => onChange(Math.max(min, Math.min(250, Math.floor(n) || 0)));
  return (
    <div className={cn("mt-1.5 flex items-center rounded-md border border-border bg-background", large ? "h-11" : "h-8")}>
      <button type="button" disabled={disabled || value <= min} onClick={() => set(value - 1)} className="flex h-full w-8 shrink-0 items-center justify-center disabled:opacity-30" aria-label="Fewer">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        disabled={disabled}
        onChange={(e) => set(Number(e.target.value))}
        className={cn("h-full min-w-[2.5ch] flex-1 bg-transparent text-center font-semibold tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none", large ? "w-14 text-base" : "w-8 text-sm")}
        aria-label="Quantity"
      />
      <button type="button" disabled={disabled} onClick={() => set(value + 1)} className="flex h-full w-8 shrink-0 items-center justify-center disabled:opacity-30" aria-label="More">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/** Upload a finished, print-ready PDF instead of designing online (cards, flyers, posters…). */
function PdfUpload({
  product,
  surfaces,
  expected,
  pdf,
  setPdf,
}: {
  product: PrintProduct;
  surfaces: number;
  expected: { w: number; h: number; bleed: number };
  pdf: { url: string; name: string; pages: number; note: string; ok: boolean } | null;
  setPdf: (p: { url: string; name: string; pages: number; note: string; ok: boolean } | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const fullW = expected.w + 2 * expected.bleed;
  const fullH = expected.h + 2 * expected.bleed;
  const inch = (mm: number) => (mm / 25.4).toFixed(mm / 25.4 < 10 ? 3 : 2).replace(/0+$/, "").replace(/\.$/, "");

  async function onFile(f: File | undefined) {
    if (!f) return;
    setErr(null);
    if (f.type !== "application/pdf") return setErr("Choose a PDF file.");
    if (f.size > 100 * 1024 * 1024) return setErr("PDFs can be up to 100 MB.");
    try {
      const pages = await inspectPdf(f);
      const near = (a: number, b: number) => Math.abs(a - b) <= 1.5;
      const fits = (p: { w: number; h: number }) => (near(p.w, fullW) && near(p.h, fullH)) || (near(p.w, expected.w) && near(p.h, expected.h));
      const sizeOk = pages.every(fits);
      const countOk = pages.length === surfaces;
      const notes: string[] = [];
      if (!countOk) notes.push(`Your PDF has ${pages.length} page${pages.length === 1 ? "" : "s"}; this product needs ${surfaces}.`);
      if (!sizeOk) notes.push(`Pages are ${inch(pages[0].w)} × ${inch(pages[0].h)} in; expected ${inch(fullW)} × ${inch(fullH)} in with bleed. Gelato will scale it to fit.`);
      else if (pages.every((p) => near(p.w, expected.w) && near(p.h, expected.h)) && expected.bleed > 0) notes.push("No bleed detected: keep backgrounds away from the edges or add 4 mm bleed.");
      setBusy(0);
      const url = await uploadFile(f, "print", setBusy);
      setPdf({ url, name: f.name, pages: pages.length, ok: countOk, note: notes.join(" ") });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't read that PDF.");
    } finally {
      setBusy(null);
    }
  }

  if (pdf)
    return (
      <div className={cn("rounded-lg border p-3 text-xs", pdf.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900")}>
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold">
            Using your PDF: {pdf.name} ({pdf.pages} page{pdf.pages === 1 ? "" : "s"})
          </p>
          <button type="button" onClick={() => setPdf(null)} className="shrink-0 underline">
            Remove
          </button>
        </div>
        {pdf.note && <p className="mt-1">{pdf.note}</p>}
        <p className="mt-1 opacity-80">Your online design is ignored while a PDF is attached.</p>
      </div>
    );

  return (
    <div className="rounded-lg border border-dashed border-border p-3">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 text-left text-sm font-semibold">
        <FileUp className="h-4 w-4 text-muted-foreground" aria-hidden />
        Have a print-ready PDF? Upload it instead
      </button>
      {open && (
        <div className="mt-3 space-y-2 text-xs text-muted-foreground">
          <p>
            {surfaces} page{surfaces === 1 ? "" : "s"} ({product.editor === "folded" ? "front, inside left, inside right, back" : surfaces === 2 ? "front, then back" : "one page"}), each{" "}
            {inch(fullW)} × {inch(fullH)} in including {expected.bleed} mm bleed. Keep text {product.safe ?? 4} mm inside the trim.
          </p>
          <button type="button" disabled={busy != null} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-md bg-foreground px-3 py-2 font-semibold text-background disabled:opacity-60">
            {busy != null ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5" />}
            {busy != null ? `Uploading ${busy}%` : "Choose PDF"}
          </button>
          <input ref={input} type="file" accept="application/pdf" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
          {err && <p className="text-red-600">{err}</p>}
        </div>
      )}
    </div>
  );
}
