// /print/cart — review designs, adjust quantities, enter the shipping address, pick shipping
// (live Gelato quote) and pay with Stripe Checkout (or send an order request when payments are off).
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Loader2, Lock, Pencil, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/site/primitives";
import { ProductArt, Garment, garmentKindFor, PRINT_BOX } from "@/components/print/mockups";
import { getPrintProduct, money, selectionSummary } from "@/lib/print/catalog";
import { printApi, useShopConfig } from "@/lib/print/api";
import { clearCart, rememberOrder, useCart, type CartLine } from "@/lib/print/cart";
import { cn } from "@/lib/utils";

type Quote = { items: { ref: string; price: number; quantity: number }[]; subtotal: number; shipping: { method: "normal" | "express"; label: string; price: number; minDays: number; maxDays: number }[] };
const STATES =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR".split(" ");
const PENDING = "cc-print-pending-order";

export default function PrintCart() {
  const { lines, update, remove } = useCart();
  const { data: config } = useShopConfig();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    try {
      return { name: "", email: "", phone: "", company: "", line1: "", line2: "", city: "", state: "TX", zip: "", notes: "", ...JSON.parse(localStorage.getItem("cc-print-contact") ?? "{}") };
    } catch {
      return { name: "", email: "", phone: "", company: "", line1: "", line2: "", city: "", state: "TX", zip: "", notes: "" };
    }
  });
  const [ship, setShip] = useState<"normal" | "express">("normal");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteErr, setQuoteErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const invoice = config?.payments === "invoice";

  useEffect(() => {
    try {
      const { notes: _n, ...keep } = form;
      localStorage.setItem("cc-print-contact", JSON.stringify(keep));
    } catch {
      /* ignore */
    }
  }, [form]);

  const items = useMemo(() => lines.map((l) => ({ slug: l.slug, options: l.options, quantity: l.quantity, files: l.files, previews: l.previews })), [lines]);
  const [first, ...rest] = form.name.trim().split(/\s+/);
  const address = { firstName: first ?? "", lastName: rest.join(" ") || first || "", companyName: form.company, addressLine1: form.line1, addressLine2: form.line2, city: form.city, state: form.state, postCode: form.zip, country: "US" };
  const addressReady = !!(form.name.trim() && form.line1.trim() && form.city.trim() && /^\d{5}(-\d{4})?$/.test(form.zip.trim()));

  // Live quote: item prices always; shipping once the address is complete
  const seq = useRef(0);
  useEffect(() => {
    if (!lines.length) {
      setQuote(null);
      return;
    }
    const id = ++seq.current;
    const t = setTimeout(async () => {
      setQuoting(true);
      setQuoteErr(null);
      try {
        const q = addressReady
          ? await printApi<Quote>("quote", { items, address, email: form.email, phone: form.phone })
          : await printApi<Quote>("quote", { items, address: { firstName: "Quote", lastName: "Quote", addressLine1: "1001 Fannin St", city: "Houston", state: "TX", postCode: "77002" } }).then((q) => ({ ...q, shipping: [] }));
        if (id === seq.current) setQuote(q);
      } catch (e) {
        if (id === seq.current) setQuoteErr(e instanceof Error ? e.message : "Couldn't price your cart.");
      } finally {
        if (id === seq.current) setQuoting(false);
      }
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(items), addressReady, form.line1, form.city, form.state, form.zip]);

  const shipping = quote?.shipping.find((s) => s.method === ship) ?? quote?.shipping[0];
  const subtotal = quote?.subtotal ?? lines.reduce((a, l) => a + (l.price ?? 0), 0);
  const total = subtotal + (shipping?.price ?? 0);

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!addressReady) return setErr("Enter your full shipping address.");
    setSubmitting(true);
    try {
      const r = await printApi<{ url: string; orderId: string; token: string; mode: "stripe" | "invoice" }>("checkout", {
        items,
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: form.company,
        notes: form.notes,
        address,
        shipping: shipping?.method ?? ship,
      });
      rememberOrder(r.orderId, r.token);
      if (r.mode === "invoice") {
        clearCart();
        navigate(new URL(r.url).pathname + new URL(r.url).search);
      } else {
        try {
          localStorage.setItem(PENDING, r.orderId);
        } catch {
          /* ignore */
        }
        window.location.assign(r.url);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Checkout failed. Please try again.");
      setSubmitting(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f: typeof form) => ({ ...f, [k]: e.target.value }));
  const input = "h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-foreground";

  return (
    <>
      <Helmet>
        <title>Your cart | Cardinal Print Shop</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-[72px]">
          <Container className="py-10 lg:py-14">
            <Link to="/print" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Print shop
            </Link>
            <h1 className="font-display text-4xl text-foreground">Your cart</h1>
            {params.get("canceled") && <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Payment was canceled. Your cart is still here whenever you're ready.</p>}

            {!lines.length ? (
              <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center">
                <ShoppingBag className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
                <p className="mt-3 font-semibold">Your cart is empty</p>
                <p className="mt-1 text-sm text-muted-foreground">Design business cards, flyers, apparel and more.</p>
                <Link to="/print" className="mt-5 inline-flex h-11 items-center bg-primary px-5 text-sm font-semibold text-primary-foreground">
                  Browse products
                </Link>
              </div>
            ) : (
              <form onSubmit={checkout} className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr]">
                <div className="space-y-10">
                  <ul className="divide-y divide-border border-y border-border">
                    {lines.map((l) => (
                      <CartRow key={l.id} line={l} price={quote?.items[lines.indexOf(l)]?.price ?? l.price} onQty={(q) => update(l.id, { quantity: q })} onRemove={() => remove(l.id)} />
                    ))}
                  </ul>

                  <fieldset className="space-y-4">
                    <legend className="mb-4 text-lg font-semibold">Contact</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input required autoComplete="name" placeholder="Full name" value={form.name} onChange={set("name")} className={input} aria-label="Full name" />
                      <input required type="email" autoComplete="email" placeholder="Email" value={form.email} onChange={set("email")} className={input} aria-label="Email" />
                      <input type="tel" autoComplete="tel" placeholder="Phone (for delivery questions)" value={form.phone} onChange={set("phone")} className={input} aria-label="Phone" />
                      <input autoComplete="organization" placeholder="Company (optional)" value={form.company} onChange={set("company")} className={input} aria-label="Company" />
                    </div>
                  </fieldset>

                  <fieldset className="space-y-3">
                    <legend className="mb-4 text-lg font-semibold">Shipping address</legend>
                    <input required autoComplete="address-line1" placeholder="Street address" value={form.line1} onChange={set("line1")} className={input} aria-label="Street address" />
                    <input autoComplete="address-line2" placeholder="Apartment, suite (optional)" value={form.line2} onChange={set("line2")} className={input} aria-label="Apartment or suite" />
                    <div className="grid grid-cols-[1.4fr_0.8fr_1fr] gap-3">
                      <input required autoComplete="address-level2" placeholder="City" value={form.city} onChange={set("city")} className={input} aria-label="City" />
                      <select autoComplete="address-level1" value={form.state} onChange={set("state")} className={input} aria-label="State">
                        {STATES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <input required autoComplete="postal-code" inputMode="numeric" placeholder="ZIP" value={form.zip} onChange={set("zip")} className={input} aria-label="ZIP code" />
                    </div>
                    <p className="text-xs text-muted-foreground">We ship within the United States.</p>
                    <textarea placeholder="Notes for our team (optional)" value={form.notes} onChange={set("notes")} rows={2} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" aria-label="Notes" />
                  </fieldset>
                </div>

                <aside className="lg:sticky lg:top-24 lg:self-start">
                  <div className="rounded-2xl border border-border p-5 sm:p-6">
                    <h2 className="text-lg font-semibold">Order summary</h2>
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Shipping</p>
                      {!addressReady ? (
                        <p className="text-sm text-muted-foreground">Enter your address to see shipping options.</p>
                      ) : quoting && !quote?.shipping.length ? (
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Getting shipping rates…
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {quote?.shipping.map((s) => (
                            <label key={s.method} className={cn("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm", (shipping?.method ?? ship) === s.method ? "border-foreground" : "border-border")}>
                              <input type="radio" name="ship" checked={(shipping?.method ?? ship) === s.method} onChange={() => setShip(s.method)} className="accent-primary" />
                              <Truck className="h-4 w-4 text-muted-foreground" aria-hidden />
                              <span className="flex-1">
                                <span className="font-semibold">{s.label}</span>
                                <span className="block text-xs text-muted-foreground">
                                  Arrives in {s.minDays}–{s.maxDays} business days
                                </span>
                              </span>
                              <span className="font-semibold tabular-nums">{money(s.price)}</span>
                            </label>
                          ))}
                        </div>
                      )}
                      {quoteErr && <p className="mt-2 text-sm text-red-600">{quoteErr}</p>}
                    </div>
                    <dl className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="tabular-nums">{money(subtotal)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Shipping</dt>
                        <dd className="tabular-nums">{shipping ? money(shipping.price) : "—"}</dd>
                      </div>
                      <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                        <dt>Total</dt>
                        <dd className="tabular-nums">{money(total)}</dd>
                      </div>
                    </dl>
                    {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
                    <button
                      type="submit"
                      disabled={submitting || !shipping || quoting}
                      className="mt-5 flex h-12 w-full items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                    >
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Lock className="h-4 w-4" aria-hidden />}
                      {invoice ? "Send order request" : `Pay ${money(total)} securely`}
                    </button>
                    <p className="mt-3 text-center text-xs text-muted-foreground">
                      {invoice
                        ? "No payment now: we'll confirm your order and email an invoice before printing."
                        : "You'll pay on Stripe's secure checkout. Our team reviews every order before it prints."}
                    </p>
                  </div>
                </aside>
              </form>
            )}
          </Container>
        </main>
        <Footer />
      </div>
    </>
  );
}

function CartRow({ line, price, onQty, onRemove }: { line: CartLine; price: number | null; onQty: (q: number) => void; onRemove: () => void }) {
  const p = getPrintProduct(line.slug);
  if (!p) return null;
  const color = p.options.find((o) => o.key === "color")?.values.find((v) => v.id === line.options.color)?.swatch;
  const garment = p.editor === "garment";
  return (
    <li className="flex gap-4 py-5">
      <div className="w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-32">
        {line.previews[0] ? (
          garment ? (
            <Garment kind={garmentKindFor(p.slug)} color={color ?? "#ffffff"}>
              <img
                src={line.previews[0]}
                alt=""
                className="absolute object-contain"
                style={{ left: `${(PRINT_BOX[garmentKindFor(p.slug)].front.cx - PRINT_BOX[garmentKindFor(p.slug)].front.w / 2) * 100}%`, top: `${PRINT_BOX[garmentKindFor(p.slug)].front.top * 100}%`, width: `${PRINT_BOX[garmentKindFor(p.slug)].front.w * 100}%` }}
              />
            </Garment>
          ) : (
            <img src={line.previews[0]} alt={`${p.name} design preview`} className="h-full w-full object-contain" />
          )
        ) : (
          <ProductArt slug={p.slug} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">{p.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{selectionSummary(p, line.options)}</p>
            {!line.previews.length && <p className="mt-1 text-xs text-muted-foreground">Your uploaded PDF</p>}
          </div>
          <p className="shrink-0 font-semibold tabular-nums">{price != null ? money(price) : "—"}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {p.pricing === "pack" ? (
            <select value={line.quantity} onChange={(e) => onQty(Number(e.target.value))} className="h-9 rounded-md border border-border bg-background px-2 text-sm" aria-label="Quantity">
              {(p.quantities.includes(line.quantity) ? p.quantities : [line.quantity, ...p.quantities]).map((q) => (
                <option key={q} value={q}>
                  {q.toLocaleString()}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="number"
              min={1}
              max={250}
              value={line.quantity}
              onChange={(e) => onQty(Math.max(1, Math.min(250, Math.floor(Number(e.target.value)) || 1)))}
              className="h-9 w-20 rounded-md border border-border bg-background px-2 text-sm"
              aria-label="Quantity"
            />
          )}
          {line.previews.length > 0 && (
            <Link to={`/print/${p.slug}/design?edit=${line.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
              <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit design
            </Link>
          )}
          <button type="button" onClick={onRemove} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-red-50 hover:text-red-600">
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}
