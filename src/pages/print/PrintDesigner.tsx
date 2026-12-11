// /print/:slug/design — the online designer (client-only, not indexed). Desktop: tools | canvas |
// order panel. Phones: canvas on top, tools and order options in tabs underneath.
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Loader2, Redo2, ShoppingBag, Undo2 } from "lucide-react";
import { closestSelection, defaultSelection, getPrintProduct, selectionSummary, surfacesFor, variantKey, type PrintProduct, type Selection, type Variants } from "@/lib/print/catalog";
import { useVariants } from "@/lib/print/api";
import { cartLines, useCart } from "@/lib/print/cart";
import { cn } from "@/lib/utils";
import { isDark } from "@/components/print/mockups";
import { Stage } from "@/components/print/designer/Stage";
import { ToolPanel, type ToolTab } from "@/components/print/designer/ToolPanel";
import { OrderPanel } from "@/components/print/designer/OrderPanel";
import { designStorageKey, loadDesign, snapshotKey, useDesigner } from "@/components/print/designer/useDesigner";
import type { DesignState } from "@/components/print/designer/engine";
import NotFound from "../NotFound";

function useWide() {
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export default function PrintDesigner() {
  const { slug } = useParams();
  const product = getPrintProduct(slug);
  const variants = useVariants(product?.slug);
  const [params] = useSearchParams();
  const editId = params.get("edit");

  if (!product) return <NotFound />;
  if (!variants.data)
    return (
      <div className="flex h-[100dvh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Opening the designer…
      </div>
    );
  return <DesignerShell key={`${product.slug}:${editId ?? ""}`} product={product} variants={variants.data} params={params} editId={editId} />;
}

function DesignerShell({ product, variants, params, editId }: { product: PrintProduct; variants: Variants; params: URLSearchParams; editId: string | null }) {
  // Where the design starts: a cart line being edited, the saved working design, or a fresh one
  const start = useMemo(() => {
    const line = editId ? cartLines().find((l) => l.id === editId) : undefined;
    const snap = line ? loadDesign(snapshotKey(line.id)) : null;
    const saved = snap ?? loadDesign(designStorageKey(product.slug));
    const fromUrl: Selection = {};
    for (const o of product.options) {
      const v = params.get(o.key);
      if (v && o.values.some((x) => x.id === v)) fromUrl[o.key] = v;
    }
    const wanted = line?.options ?? (Object.keys(fromUrl).length ? { ...(saved?.selection ?? product.defaults), ...fromUrl } : saved?.selection);
    const selection = wanted && variants[variantKey(product, wanted)] ? wanted : wanted ? closestSelection(product, variants, wanted) : defaultSelection(product, variants);
    return { line, design: saved as DesignState | null, selection };
  }, [editId, params, product, variants]);

  const [selection, setSelection] = useState<Selection>(start.selection);
  const variant = variants[variantKey(product, selection)] ?? Object.values(variants)[0];
  const surfaces = useMemo(() => surfacesFor(product, selection, variant), [product, selection, variant]);
  const colorOpt = product.options.find((o) => o.key === "color");
  const garmentColor = colorOpt?.values.find((v) => v.id === selection.color)?.swatch ?? "#ffffff";
  const ink = isDark(garmentColor) ? "#ffffff" : "#111827";
  const api = useDesigner({ product, surfaces, selection, ink, initial: start.design, storageKey: designStorageKey(product.slug) });
  const wide = useWide();
  const [tab, setTab] = useState<ToolTab>(product.startBlank && !start.design ? "images" : "templates");
  const [mobilePane, setMobilePane] = useState<"tools" | "order">("tools");
  const { count } = useCart();

  // Jump to the Edit tab when something gets selected
  useEffect(() => {
    if (api.selected) setTab("edit");
    else setTab((t) => (t === "edit" ? "templates" : t));
  }, [api.selected]);

  const tools = <ToolPanel api={api} tab={tab} setTab={setTab} compact={!wide} />;
  const order = (
    <OrderPanel
      api={api}
      product={product}
      variants={variants}
      selection={selection}
      setSelection={setSelection}
      editLineId={start.line?.id ?? null}
      initialQuantity={start.line?.quantity}
    />
  );

  return (
    <div className="flex h-[100dvh] flex-col bg-background text-foreground">
      <Helmet>
        <title>{`Design your ${product.name.toLowerCase()} | Cardinal Print Shop`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3 sm:px-4">
        <Link to={product.path} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">{product.name}</span>
        </Link>
        <div className="min-w-0 flex-1 truncate text-center text-xs text-muted-foreground sm:text-sm">
          <span className="font-semibold text-foreground">{product.name}</span>
          <span className="hidden md:inline"> · {selectionSummary(product, selection)}</span>
        </div>
        <button type="button" onClick={() => void api.undo()} disabled={!api.canUndo} className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted disabled:opacity-30" aria-label="Undo" title="Undo (⌘Z)">
          <Undo2 className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => void api.redo()} disabled={!api.canRedo} className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted disabled:opacity-30" aria-label="Redo" title="Redo (⇧⌘Z)">
          <Redo2 className="h-4 w-4" />
        </button>
        <Link to="/print/cart" className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-semibold hover:bg-muted" aria-label={`Cart, ${count} items`}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Cart</span>
          {count > 0 && <span className="rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">{count}</span>}
        </Link>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {wide && <aside className="flex w-[300px] shrink-0 flex-col border-r border-border">{tools}</aside>}

        <main className={cn("relative flex min-h-0 flex-col bg-[#eceef2] dark:bg-zinc-900", wide ? "flex-1" : "h-[50dvh] shrink-0")}>
          {api.surfaces.length > 1 && (
            <div className="flex shrink-0 justify-center gap-1 px-3 pt-3" role="tablist" aria-label="Sides">
              {api.surfaces.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={api.active === s.id}
                  onClick={() => api.setActive(s.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    api.active === s.id ? "bg-foreground text-background" : "bg-white/70 text-muted-foreground hover:bg-white dark:bg-white/10",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <div className="min-h-0 flex-1">
            <Stage api={api} product={product} garmentColor={garmentColor} />
          </div>
          {product.editor !== "garment" && (
            <div className="pointer-events-none flex shrink-0 flex-wrap justify-center gap-x-4 gap-y-1 px-3 pb-2.5 text-[10px] text-muted-foreground">
              {api.activeSurface && api.activeSurface.bleed > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[repeating-linear-gradient(45deg,#cbd5e1_0_2px,#fff_2px_4px)]" />
                  {product.slug === "canvas-prints" ? "Wraps around the frame" : "Bleed: trimmed off"}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-rose-600" /> Trim line
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0 w-3 border-t border-dashed border-green-600" /> Keep text inside
              </span>
            </div>
          )}
        </main>

        {wide ? (
          <aside className="w-[360px] shrink-0 overflow-y-auto border-l border-border p-5">
            <h1 className="font-display text-xl font-semibold">{product.name}</h1>
            <p className="mb-5 mt-1 text-xs text-muted-foreground">{product.tagline}</p>
            {order}
          </aside>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col border-t border-border">
            <div className="grid shrink-0 grid-cols-2 border-b border-border text-sm font-semibold">
              {(["tools", "order"] as const).map((p) => (
                <button key={p} type="button" onClick={() => setMobilePane(p)} className={cn("py-2.5", mobilePane === p ? "border-b-2 border-primary text-foreground" : "text-muted-foreground")}>
                  {p === "tools" ? "Design" : "Options & order"}
                </button>
              ))}
            </div>
            <div className={cn("min-h-0 flex-1", mobilePane !== "tools" && "hidden")}>{tools}</div>
            <div className={cn("min-h-0 flex-1 overflow-y-auto p-4", mobilePane !== "order" && "hidden")}>{order}</div>
          </div>
        )}
      </div>
    </div>
  );
}
