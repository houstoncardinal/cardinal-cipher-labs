// E-commerce: the modern storefront. Warm off-white, ink and coral with a lime spark, a wide display
// grotesk. The hero is a working product configurator (colorway, size, add to cart, cart drawer);
// previews include express checkout, a live tax calculator and an integrations hub.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Boxes, Check, CreditCard, Gauge, Lock, Mail, Package, Receipt, Search, ShoppingBag, Truck, Users, Zap } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, Browser, chip, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Btn, Field, Line, Tick } from "../mock";

const STORE = "Field & Form";
const COLORS = [
  { id: "ink", name: "Midnight", body: "#1f1b4d", accent: "#c6f432", bg: "#e8e4ff" },
  { id: "coral", name: "Ember", body: "#ff4f2e", accent: "#121212", bg: "#ffe1d8" },
  { id: "sage", name: "Sage", body: "#5f7a52", accent: "#f4efe6", bg: "#e6efdc" },
];

function Shoe({ body, accent, className }: { body: string; accent: string; className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden>
      <ellipse cx="110" cy="108" rx="92" ry="7" fill="#000" opacity="0.12" />
      <path d="M14 84 C18 62 34 56 52 54 L78 34 C88 40 98 48 104 58 C128 62 170 66 196 78 C206 82 208 92 204 96 L14 96 Z" fill={body} />
      <path d="M14 96 H204 V102 Q204 106 198 106 H20 Q14 106 14 100 Z" fill="#fff" />
      <path d="M14 96 H204" stroke="#000" strokeOpacity="0.12" />
      <path d="M64 50 L82 66 M74 44 L92 60 M84 40 L100 54" stroke={accent} strokeWidth="5" strokeLinecap="round" />
      <path d="M110 76 C140 74 170 78 192 86" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M40 66 q10 -8 22 -6" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" fill="none" />
    </svg>
  );
}

function Configurator() {
  const [c, setC] = useState(0);
  const [size, setSize] = useState("10");
  const [cart, setCart] = useState<{ color: number; size: string }[]>([]);
  const [toast, setToast] = useState(0);
  const col = COLORS[c];
  const add = () => {
    setCart((x) => [...x, { color: c, size }]);
    setToast((t) => t + 1);
  };
  return (
    <div className="relative">
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden rounded-[28px] border border-black/[0.06] bg-white shadow-[0_60px_120px_-50px_rgba(18,18,18,0.5)]">
        <div className="flex items-center justify-between border-b border-black/[0.06] px-6 py-4 text-[12.5px]">
          <span className="i-display text-[17px]">{STORE}</span>
          <span className="flex gap-5 text-black/50">
            <span>New</span>
            <span>Footwear</span>
            <span>Journal</span>
          </span>
          <span className="relative flex items-center gap-1.5 font-semibold">
            <ShoppingBag className="h-4 w-4" /> Bag
            <motion.span key={cart.length} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--i-accent)] px-1 text-[10px] text-white">
              {cart.length}
            </motion.span>
          </span>
        </div>
        <div className="grid sm:grid-cols-[1.15fr_1fr]">
          <motion.div animate={{ backgroundColor: col.bg }} transition={{ duration: 0.6 }} className="relative flex aspect-square items-center justify-center sm:aspect-auto">
            <span className="absolute left-4 top-4 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-bold">New season</span>
            <AnimatePresence mode="popLayout">
              <motion.div key={c} initial={{ opacity: 0, x: 40, rotate: -6 }} animate={{ opacity: 1, x: 0, rotate: -8 }} exit={{ opacity: 0, x: -40 }} transition={{ type: "spring", stiffness: 160, damping: 18 }} className="w-[88%]">
                <Shoe body={col.body} accent={col.accent} className="w-full" />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Trail runner</p>
            <p className="i-display mt-1 text-[28px] leading-none">Ridgeline 2</p>
            <p className="mt-2 text-[18px] font-semibold">$148</p>
            <p className="mt-5 text-[11.5px] font-semibold">
              Color · <span className="font-normal text-black/55">{col.name}</span>
            </p>
            <div className="mt-2 flex gap-2">
              {COLORS.map((x, k) => (
                <button key={x.id} type="button" onClick={() => setC(k)} aria-label={x.name} className={cn("h-8 w-8 rounded-full border-2 transition-transform hover:scale-110", c === k ? "border-[#121212]" : "border-transparent")} style={{ background: `linear-gradient(135deg, ${x.body} 55%, ${x.accent} 55%)` }} />
              ))}
            </div>
            <p className="mt-5 text-[11.5px] font-semibold">Size</p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {["8", "9", "10", "11"].map((s) => (
                <button key={s} type="button" onClick={() => setSize(s)} className={cn("h-9 rounded-xl border text-[12.5px] font-semibold transition-colors", size === s ? "border-[#121212] bg-[#121212] text-white" : "border-black/10 hover:border-black/40")}>
                  {s}
                </button>
              ))}
            </div>
            <button type="button" onClick={add} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--i-accent)] text-[14px] font-semibold text-white shadow-[0_16px_30px_-14px_var(--i-accent)] transition-transform active:scale-[0.98]">
              <ShoppingBag className="h-4 w-4" /> Add to bag
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-black/50">
              <Truck className="h-3.5 w-3.5" /> Free returns · ships in 1–2 days
            </p>
          </div>
        </div>
      </motion.div>
      <AnimatePresence>
        {toast > 0 && (
          <motion.div key={toast} initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="absolute -top-5 right-4 flex items-center gap-3 rounded-2xl bg-[#121212] px-4 py-3 text-white shadow-2xl">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c6f432] text-[#121212]">
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
            <div className="text-[12px]">
              <p className="font-semibold">Added to bag</p>
              <p className="text-white/60">
                Ridgeline 2 · {COLORS[cart[cart.length - 1]?.color ?? 0].name} · {cart[cart.length - 1]?.size}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="mt-4 text-center text-[12px] text-[color:var(--i-muted)]">Try it: pick a color and size, then add to bag.</p>
    </div>
  );
}

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container className="relative grid items-center gap-16 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
        <HeroCopy {...props} h1Class="text-[2.4rem] leading-[1.0] sm:text-[3.3rem] xl:text-[3.9rem]" accentClass="text-[color:var(--i-accent)]" eyebrowClass={cn(chip, "before:bg-[#c6f432]")} />
        <Configurator />
      </Container>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
function TaxCalc() {
  const rates: Record<string, number> = { TX: 8.25, CA: 7.25, NY: 8.875, FL: 7 };
  const [st, setSt] = useState("TX");
  const sub = 148 + 36;
  const ship = 0;
  const tax = (sub * rates[st]) / 100;
  return (
    <div className="grid h-full grid-cols-[1fr_300px] gap-6 bg-[#fbfaf6] p-8 text-[#121212]">
      <div>
        <p className="i-display text-[26px]">Payments, tax & shipping, configured</p>
        <p className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-black/50">Ship to</p>
        <div className="mt-2 flex gap-2">
          {Object.keys(rates).map((s) => (
            <button key={s} type="button" onClick={() => setSt(s)} className={cn("h-10 w-16 rounded-xl border text-[13px] font-semibold transition-colors", st === s ? "border-[#121212] bg-[#121212] text-white" : "border-black/10 bg-white")}>
              {s}
            </button>
          ))}
        </div>
        <p className="mt-6 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-black/50">Accepted</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay", "PayPal", "Shop Pay"].map((p) => (
            <span key={p} className="rounded-lg border border-black/10 bg-white px-3 py-1.5 text-[12px] font-semibold">
              {p}
            </span>
          ))}
        </div>
        <p className="mt-6 text-[11px] text-black/45">Try it: change the state. Example rates for illustration; your tax provider calculates exact amounts.</p>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.4)]">
        <p className="text-[14px] font-semibold">Order summary</p>
        <div className="mt-4 space-y-2.5 text-[13px]">
          <p className="flex justify-between">
            Ridgeline 2 <span>$148.00</span>
          </p>
          <p className="flex justify-between">
            Trail socks (3) <span>$36.00</span>
          </p>
          <p className="flex justify-between border-t border-black/[0.06] pt-2.5 text-black/60">
            Shipping <span>{ship ? `$${ship}` : "Free"}</span>
          </p>
          <p className="flex justify-between text-black/60">
            Sales tax ({st} {rates[st]}%)
            <motion.span key={st} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
              ${tax.toFixed(2)}
            </motion.span>
          </p>
          <p className="flex justify-between border-t border-black/[0.06] pt-3 text-[16px] font-bold">
            Total <span>${(sub + ship + tax).toFixed(2)}</span>
          </p>
        </div>
        <span className="mt-5 flex h-11 items-center justify-center gap-2 rounded-full bg-[#121212] text-[13px] font-semibold text-white">
          <Lock className="h-4 w-4" /> Pay securely
        </span>
      </div>
    </div>
  );
}

function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-[#fbfaf6] text-[#121212] [--m-r:12px]";
  if (i === 0)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.2fr_1fr]")}>
        <div className="p-8">
          <p className="i-display text-[24px]">Checkout</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <span className="flex h-11 items-center justify-center rounded-xl bg-black text-[13px] font-semibold text-white">Apple Pay</span>
            <span className="flex h-11 items-center justify-center rounded-xl bg-[#5a31f4] text-[13px] font-semibold text-white">Shop Pay</span>
            <span className="flex h-11 items-center justify-center rounded-xl bg-[#ffc439] text-[13px] font-bold text-[#003087]">PayPal</span>
          </div>
          <p className="my-4 text-center text-[11px] text-black/40">or continue as a guest</p>
          <Field label="Email" value="alex@email.com" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Address" value="1810 Westheimer Rd" />
            <Field label="ZIP" value="77098" focus />
          </div>
          <Btn className="mt-5 w-full">Continue to payment</Btn>
          <div className="mt-4 flex justify-center gap-5 text-[11px] text-black/50">
            {["Cart", "Shipping", "Payment"].map((s, k) => (
              <span key={s} className={cn("flex items-center gap-1.5", k === 1 && "font-semibold text-black")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", k <= 1 ? "bg-[var(--i-accent)]" : "bg-black/20")} /> {s}
              </span>
            ))}
          </div>
        </div>
        <div className="border-l border-black/[0.06] bg-white p-7">
          {[
            [0, "Ridgeline 2 · Midnight · 10", "$148"],
            [1, "Ridgeline 2 · Ember · 9", "$148"],
          ].map(([c, n, p]) => (
            <div key={n as string} className="mb-3 flex items-center gap-3">
              <span className="flex h-14 w-16 items-center justify-center rounded-xl" style={{ background: COLORS[c as number].bg }}>
                <Shoe body={COLORS[c as number].body} accent={COLORS[c as number].accent} className="w-14" />
              </span>
              <span className="flex-1 text-[12px]">{n as string}</span>
              <span className="text-[12.5px] font-semibold">{p as string}</span>
            </div>
          ))}
          <div className="mt-4 space-y-2 border-t border-black/[0.06] pt-4 text-[12.5px]">
            <p className="flex justify-between">
              Shipping <span className="text-emerald-700">Free</span>
            </p>
            <p className="flex justify-between font-bold">
              Total <span>$296.00</span>
            </p>
          </div>
          <p className="mt-5 flex items-center gap-2 text-[11.5px] text-black/55">
            <Lock className="h-3.5 w-3.5" /> Card details handled by your PCI-compliant payment provider
          </p>
        </div>
      </div>
    );
  if (i === 1) return <TaxCalc />;
  if (i === 2)
    return (
      <div className={cn(wrap, "p-8")}>
        <p className="i-display text-[26px]">Orders flow without re-typing</p>
        <div className="relative mt-4 h-[330px]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 740 330" preserveAspectRatio="none">
            {[
              [110, 60],
              [630, 60],
              [90, 270],
              [650, 270],
              [370, 300],
            ].map(([x, y], k) => (
              <g key={k}>
                <path d={`M370 150 L${x} ${y}`} stroke="#121212" strokeOpacity="0.1" strokeWidth="2" />
                <path className="ix-flow" style={{ animationDuration: `${0.9 + k * 0.2}s` }} d={`M370 150 L${x} ${y}`} stroke="#ff4f2e" strokeWidth="2.5" />
              </g>
            ))}
          </svg>
          <div className="absolute left-1/2 top-[45%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-3xl bg-[#121212] px-7 py-5 text-white shadow-[0_30px_60px_-20px_rgba(18,18,18,0.6)]">
            <ShoppingBag className="h-6 w-6 text-[#c6f432]" />
            <p className="i-display mt-2 text-[18px]">Your store</p>
          </div>
          {[
            [Boxes, "Inventory", 15, 18],
            [Truck, "Fulfillment", 85, 18],
            [Receipt, "Accounting", 12, 82],
            [Users, "CRM", 88, 82],
            [Mail, "Email & SMS", 50, 92],
          ].map(([I, t, x, y]) => {
            const Icon = I as typeof Boxes;
            return (
              <div key={t as string} className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-2xl border border-black/10 bg-white px-4 py-3 text-[13px] font-semibold shadow-sm" style={{ left: `${x}%`, top: `${y}%` }}>
                <Icon className="h-4 w-4 text-[var(--i-accent)]" /> {t as string}
              </div>
            );
          })}
        </div>
        <div className="flex gap-2 overflow-hidden text-[11.5px]">
          {["Order #1042 → fulfillment", "Stock updated · 23 left", "Invoice posted", "Customer tagged: repeat"].map((e, k) => (
            <motion.span key={e} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + k * 0.35 }} className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#eef9c9] px-3 py-1.5">
              <Check className="h-3.5 w-3.5" /> {e}
            </motion.span>
          ))}
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.2fr_1fr] gap-6 p-8")}>
        <div className="rounded-3xl p-6" style={{ background: COLORS[1].bg }}>
          <Shoe body={COLORS[1].body} accent={COLORS[1].accent} className="mx-auto mt-6 w-[88%] -rotate-6" />
          <div className="mt-6 flex justify-center gap-2">
            {[0, 1, 2, 3].map((k) => (
              <span key={k} className={cn("h-12 w-14 rounded-xl border-2 bg-white/60", k === 0 ? "border-[#121212]" : "border-transparent")} />
            ))}
          </div>
        </div>
        <div>
          <p className="i-display text-[24px]">Fast on every phone</p>
          <p className="mt-1 text-[12px] text-black/55">Core Web Vitals targets we build to</p>
          <div className="mt-5 space-y-3">
            {[
              ["Largest Contentful Paint", "under 2.5 s", 88],
              ["Interaction to Next Paint", "under 200 ms", 92],
              ["Cumulative Layout Shift", "under 0.1", 95],
            ].map(([k, v, w]) => (
              <div key={k as string} className="rounded-2xl border border-black/10 bg-white p-4">
                <p className="flex items-center justify-between text-[12.5px] font-semibold">
                  {k as string} <span className="rounded-full bg-[#eef9c9] px-2 py-0.5 text-[11px] text-[#3e5006]">Good</span>
                </p>
                <p className="mt-1 text-[11.5px] text-black/50">Target {v as string}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} className="h-full rounded-full bg-[#5a8a00]" />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-[12px] text-black/60">
            <Zap className="h-4 w-4 text-[var(--i-accent)]" /> Optimized images, lean code, global hosting
          </p>
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className={cn(wrap, "bg-white p-8")}>
        <div className="flex h-11 items-center gap-2 rounded-full border border-black/10 px-4 text-[13px] shadow-sm">
          <Search className="h-4 w-4 opacity-50" /> lightweight trail running shoes
        </div>
        <div className="mt-6 max-w-xl">
          <p className="text-[11.5px] text-black/50">fieldandform.com › footwear › trail</p>
          <p className="mt-1 text-[19px] text-[#1a0dab]">Ridgeline 2 Trail Runner — Lightweight, Grippy | {STORE}</p>
          <p className="mt-1 flex items-center gap-3 text-[12.5px] text-black/70">
            <span className="font-semibold">$148.00</span> · <span className="text-emerald-700">In stock</span> · Free shipping · 30-day returns
          </p>
          <p className="mt-1 text-[12.5px] text-black/60">A lightweight trail runner with a grippy outsole and a breathable upper, built for rocky Texas trails…</p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5">
          <pre className="i-mono rounded-2xl bg-[#121212] p-4 text-[11px] leading-[1.7] text-white/80">
            <span className="text-[#c6f432]">"@type"</span>: <span className="text-[#ffb39f]">"Product"</span>,{"\n"}
            <span className="text-[#c6f432]">"offers"</span>: {"{"}
            {"\n"}  <span className="text-[#c6f432]">"price"</span>: <span className="text-[#ffb39f]">"148.00"</span>,{"\n"}  <span className="text-[#c6f432]">"availability"</span>: <span className="text-[#ffb39f]">"InStock"</span>
            {"\n"}
            {"}"}
          </pre>
          <div className="space-y-2.5 pt-1">
            {["Structured product data", "Clean, descriptive URLs", "Collection pages for each category", "Unique product descriptions"].map((t) => (
              <p key={t} className="flex items-center gap-2.5 text-[13px]">
                <Tick className="h-5 w-5" /> {t}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  return (
    <div className={cn(wrap, "p-8")}>
      <div className="flex items-center justify-between">
        <p className="i-display text-[26px]">From product view to purchase</p>
        <span className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-[11.5px]">
          <BarChart3 className="h-3.5 w-3.5" /> GA4 e-commerce events
        </span>
      </div>
      <div className="mt-8 flex h-[280px] items-end gap-5">
        {[
          ["view_item", Gauge, 100],
          ["add_to_cart", ShoppingBag, 64],
          ["begin_checkout", CreditCard, 42],
          ["purchase", Package, 30],
        ].map(([e, I, h], k) => {
          const Icon = I as typeof Gauge;
          return (
            <div key={e as string} className="flex h-full flex-1 flex-col items-center gap-3">
              <div className="flex w-full flex-1 items-end">
                <motion.div initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ duration: 1.2, delay: k * 0.15, ease: [0.16, 1, 0.3, 1] }} className={cn("w-full rounded-2xl", k === 3 ? "bg-[var(--i-accent)]" : "bg-[#121212]")} style={{ opacity: 1 - k * 0.12 }} />
              </div>
              <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                <Icon className="h-3.5 w-3.5" /> <span className="i-mono">{e as string}</span>
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-[12px] text-black/55">See exactly where shoppers drop off, by product, campaign and device. Illustrative chart.</p>
    </div>
  );
}

export const ecommerce: IndustryTheme = {
  key: "ecommerce",
  fontHref: "https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap",
  vars: {
    "--i-bg": "#ffffff",
    "--i-fg": "#121212",
    "--i-muted": "#5c5c5c",
    "--i-accent": "#ff4f2e",
    "--i-accent2": "#c6f432",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#e8e4db",
    "--i-soft": "#f6f5f2",
    "--i-display": "'Syne', system-ui, sans-serif",
    "--i-display-weight": "700",
    "--i-display-track": "-0.035em",
    "--i-body": "'Manrope', system-ui, sans-serif",
    "--i-mono": "'JetBrains Mono', ui-monospace, monospace",
    "--i-r": "22px",
    "--i-btn": "999px",
    "--i-cta-bg": "#121212",
    "--i-cta-fg": "#ffffff",
  },
  Hero,
  Preview,
  stage: { url: "fieldandform.com" },
  fixes: [0, 3, 2, 4],
  problemLabel: (i) => ["Abandoned carts", "Slow pages", "Out of sync", "Hard to find"][i] ?? "",
  labels: {
    problems: { kicker: "Lost sales", title: "Where online stores lose the sale", intro: "Each of these quietly sends shoppers back to a competitor's tab. Select one to see the fix." },
    capabilities: { kicker: "Shop the build", title: "Everything your store needs to sell", intro: "A checkout that converts, payments and tax done right, operations that sync, products Google can show, and the analytics to prove what's working." },
    research: "What shoppers do",
    work: "Stores we've built",
    pricing: { kicker: "Pricing", title: "Clear starting prices" },
    faq: "Questions store owners ask",
    cta: { title: "Turn more browsers into buyers.", body: "Book a free consultation. We'll review your store and send a clear written plan and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full bg-[#ff4f2e] opacity-35 blur-[110px]" />
      <div className="absolute -bottom-32 left-10 h-[300px] w-[300px] rounded-full bg-[#c6f432] opacity-20 blur-[100px]" />
      <Shoe body="#ff4f2e" accent="#c6f432" className="absolute -bottom-6 right-[6%] w-[340px] -rotate-12 opacity-30" />
    </>
  ),
};

