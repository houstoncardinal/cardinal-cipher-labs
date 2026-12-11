// /print/order/:id?t=token — the customer's order page: status timeline, items, totals, tracking,
// and "Complete payment" for unpaid orders. Linked from Stripe's success URL and saved in this browser.
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Circle, CreditCard, ExternalLink, Loader2, Package, Printer, ShieldCheck, Truck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/site/primitives";
import { ProductArt } from "@/components/print/mockups";
import { money } from "@/lib/print/catalog";
import { printApi } from "@/lib/print/api";
import { clearCart, rememberOrder } from "@/lib/print/cart";
import { cn } from "@/lib/utils";

type PublicOrder = {
  id: string;
  number: number;
  status: string;
  createdAt: string;
  paidAt: string | null;
  name: string;
  email: string;
  shippingAddress: { addressLine1: string; addressLine2?: string; city: string; state: string; postCode: string };
  shippingLabel: string | null;
  deliveryEstimate: { min: number; max: number } | null;
  items: { name: string; summary: string; quantity: number; price: number; previews: string[]; slug: string }[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  tracking: { code?: string; url?: string; carrier?: string }[];
  canPay: boolean;
};

const STEPS = [
  { key: "placed", label: "Order placed", icon: Package },
  { key: "paid", label: "Payment received", icon: CreditCard },
  { key: "review", label: "Checked by our team", icon: ShieldCheck },
  { key: "printing", label: "Printing", icon: Printer },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];
function stepIndex(status: string) {
  switch (status) {
    case "pending_payment":
    case "awaiting_invoice":
      return 0;
    case "paid":
      return 1;
    case "submitted":
      return 2;
    case "in_production":
      return 3;
    case "shipped":
      return 4;
    case "delivered":
      return 5;
    default:
      return 0;
  }
}
const STATUS_TEXT: Record<string, string> = {
  pending_payment: "Waiting for payment",
  awaiting_invoice: "Order request received: we'll email you an invoice to confirm",
  paid: "Paid: our team is reviewing your files",
  submitted: "Approved and sent to production",
  in_production: "Printing",
  shipped: "On its way",
  delivered: "Delivered",
  canceled: "Canceled",
  refunded: "Refunded",
  failed: "Needs attention: we'll contact you",
};

export default function PrintOrder() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  const justPaid = params.get("paid") === "1";
  const [paying, setPaying] = useState(false);
  const [payErr, setPayErr] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["print", "order", id, token],
    queryFn: () => printApi<PublicOrder>("order", { id, token }),
    enabled: !!id && !!token,
    retry: 1,
    // After paying, poll until the payment is confirmed
    refetchInterval: (query) => (justPaid && (query.state.data as PublicOrder | undefined)?.status === "pending_payment" ? 3000 : false),
  });
  const o = q.data;

  useEffect(() => {
    if (!o) return;
    rememberOrder(o.id, token, o.number);
    try {
      if (o.status !== "pending_payment" && localStorage.getItem("cc-print-pending-order") === o.id) {
        clearCart();
        localStorage.removeItem("cc-print-pending-order");
      }
    } catch {
      /* ignore */
    }
  }, [o, token]);

  async function pay() {
    setPaying(true);
    setPayErr(null);
    try {
      const r = await printApi<{ url: string }>("pay", { id, token });
      window.location.assign(r.url);
    } catch (e) {
      setPayErr(e instanceof Error ? e.message : "Couldn't start payment.");
      setPaying(false);
    }
  }

  const step = o ? stepIndex(o.status) : 0;
  const ended = o && ["canceled", "refunded", "failed"].includes(o.status);

  return (
    <>
      <Helmet>
        <title>{o ? `Order #${o.number}` : "Your order"} | Cardinal Print Shop</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-[72px]">
          <Container className="max-w-4xl py-10 lg:py-14">
            {q.isLoading || (!o && !q.error) ? (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading your order…
              </p>
            ) : q.error || !o ? (
              <div className="rounded-2xl border border-border p-8 text-center">
                <p className="font-semibold">We couldn't find that order.</p>
                <p className="mt-1 text-sm text-muted-foreground">Use the link from your confirmation, or contact us and we'll help.</p>
                <Link to="/contact" className="mt-5 inline-flex h-11 items-center bg-primary px-5 text-sm font-semibold text-primary-foreground">
                  Contact us
                </Link>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">Order #{o.number}</p>
                <h1 className="mt-1 font-display text-4xl text-foreground">
                  {o.status === "pending_payment" && justPaid ? "Confirming your payment…" : o.status === "awaiting_invoice" ? "Thanks, we've got your order request" : `Thanks, ${o.name.split(" ")[0]}!`}
                </h1>
                <p className="mt-3 text-lg text-text-secondary">{STATUS_TEXT[o.status] ?? o.status}</p>

                {o.canPay && !justPaid && (
                  <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm text-amber-900">This order hasn't been paid yet.</p>
                    <button type="button" onClick={() => void pay()} disabled={paying} className="mt-3 inline-flex h-11 items-center gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
                      {paying ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <CreditCard className="h-4 w-4" aria-hidden />} Complete payment · {money(o.total)}
                    </button>
                    {payErr && <p className="mt-2 text-sm text-red-600">{payErr}</p>}
                  </div>
                )}

                {!ended && (
                  <ol className="mt-10 grid grid-cols-3 gap-y-6 sm:grid-cols-6">
                    {STEPS.map((s, i) => {
                      const done = i <= step && !(i === 1 && o.status === "awaiting_invoice");
                      return (
                        <li key={s.key} className="relative flex flex-col items-center text-center">
                          {i > 0 && <span className={cn("absolute right-1/2 top-4 hidden h-0.5 w-full sm:block", i <= step ? "bg-primary" : "bg-border")} aria-hidden />}
                          <span className={cn("relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2", done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground")}>
                            {done ? <s.icon className="h-4 w-4" aria-hidden /> : <Circle className="h-3 w-3" aria-hidden />}
                          </span>
                          <span className={cn("mt-2 text-xs", done ? "font-semibold text-foreground" : "text-muted-foreground")}>{s.label}</span>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {o.tracking.length > 0 && (
                  <div className="mt-8 rounded-xl border border-border p-4">
                    <p className="font-semibold">Tracking</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {o.tracking.map((t, i) => (
                        <li key={i}>
                          {t.url ? (
                            <a href={t.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                              {t.carrier ?? "Track package"} {t.code} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                            </a>
                          ) : (
                            <span>
                              {t.carrier} {t.code}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-10 grid gap-8 md:grid-cols-[1.4fr_1fr]">
                  <ul className="divide-y divide-border border-y border-border">
                    {o.items.map((it, i) => (
                      <li key={i} className="flex gap-4 py-4">
                        <div className="w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                          {it.previews[0] ? <img src={it.previews[0]} alt="" className="h-full w-full object-contain" /> : <ProductArt slug={it.slug} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">
                            {it.name} × {it.quantity.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">{it.summary}</p>
                        </div>
                        <p className="font-semibold tabular-nums">{money(it.price)}</p>
                      </li>
                    ))}
                  </ul>
                  <div className="space-y-6 text-sm">
                    <dl className="space-y-2">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="tabular-nums">{money(o.subtotal)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Shipping</dt>
                        <dd className="tabular-nums">{money(o.shipping)}</dd>
                      </div>
                      <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                        <dt>Total</dt>
                        <dd className="tabular-nums">{money(o.total)}</dd>
                      </div>
                    </dl>
                    <div>
                      <p className="font-semibold">Shipping to</p>
                      <p className="mt-1 text-muted-foreground">
                        {o.name}
                        <br />
                        {o.shippingAddress.addressLine1}
                        {o.shippingAddress.addressLine2 ? `, ${o.shippingAddress.addressLine2}` : ""}
                        <br />
                        {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.postCode}
                      </p>
                      {o.shippingLabel && <p className="mt-2 text-muted-foreground">{o.shippingLabel}</p>}
                    </div>
                    <p className="text-muted-foreground">
                      Questions? Email <a href="mailto:Hunain@visitcardinal.com" className="text-primary hover:underline">Hunain@visitcardinal.com</a> or call{" "}
                      <a href="tel:281-901-7016" className="text-primary hover:underline">
                        (281) 901-7016
                      </a>{" "}
                      with order #{o.number}.
                    </p>
                    <p className="text-xs text-muted-foreground">Bookmark this page to check your order status any time.</p>
                  </div>
                </div>
              </>
            )}
          </Container>
        </main>
        <Footer />
      </div>
    </>
  );
}
