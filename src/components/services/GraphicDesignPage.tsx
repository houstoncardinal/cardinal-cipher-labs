// /services/graphic-design: a visual, à la carte service page. Visitors browse sample designs,
// add pieces from the price list to a quote, and send it straight to the contact form.
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, ChevronUp, ClipboardList, FileCheck2, Hammer, Layers, Mail, MapPin, MessageSquare, Minus, Palette, Phone, Plus,
  Printer, RefreshCcw, Rocket, ShieldCheck, ShoppingBag, Sparkles, X,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { ContactForm } from "@/components/site/ContactForm";
import { Container } from "@/components/site/primitives";
import { CardinalMark } from "@/components/site/CardinalMark";
import { generateServicePageSchemas } from "@/lib/service-schema-generators";
import { siteConfig } from "@/lib/seo-config";
import { getService, type MenuItem, type ServiceDefinition } from "@/lib/services-catalog";
import { contactHref, rememberService } from "@/lib/contact-intent";
import { encodeQuote, resolveQuote, useQuoteItems } from "@/lib/quote-store";
import { cn } from "@/lib/utils";
import { AdSet, BusinessCards, CanLabels, Deck, Flyer, Menu, Postcard, RollUp, SocialPhone, Trifold, TShirt, VanWrap, YardSign } from "./graphic-mockups";

const EASE = [0.16, 1, 0.3, 1] as const;
const fadeUp = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, ease: EASE },
} as const;
const stagger = (i: number) => ({ ...fadeUp, transition: { ...fadeUp.transition, delay: (i % 6) * 0.06 } });
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

type Category = "All" | "Print" | "Digital & ads" | "Signage" | "Packaging & merch" | "Presentations";
type Example = { id: string; title: string; brand: string; category: Exclude<Category, "All">; item: string; Mock: ComponentType; width: string; tint: string };

/** Sample concepts (fictional businesses). `item` links each one to its line on the price list. */
const EXAMPLES: Example[] = [
  { id: "cards", title: "Business cards", brand: "Copperleaf Coffee Roasters", category: "Print", item: "business-cards", Mock: BusinessCards, width: "82%", tint: "#f3ede3" },
  { id: "flyer", title: "Open house flyer", brand: "Harbor & Pine Realty", category: "Print", item: "flyer", Mock: Flyer, width: "46%", tint: "#e8eef6" },
  { id: "trifold", title: "Tri-fold brochure", brand: "Willowbrook Family Dental", category: "Print", item: "trifold", Mock: Trifold, width: "86%", tint: "#e3f4f1" },
  { id: "social", title: "Instagram promotion", brand: "Pulse Athletic Club", category: "Digital & ads", item: "social-post", Mock: SocialPhone, width: "29%", tint: "#eef5e1" },
  { id: "ads", title: "Display ad set", brand: "Willowbrook Family Dental", category: "Digital & ads", item: "ad-set", Mock: AdSet, width: "72%", tint: "#e9f3f1" },
  { id: "postcard", title: "EDDM postcard", brand: "Stonegate Roofing", category: "Print", item: "postcard", Mock: Postcard, width: "80%", tint: "#f6ebe2" },
  { id: "yard", title: "Yard sign", brand: "Stonegate Roofing", category: "Signage", item: "yard-sign", Mock: YardSign, width: "68%", tint: "#e6eef5" },
  { id: "van", title: "Vehicle wrap", brand: "Stonegate Roofing", category: "Signage", item: "vehicle-wrap", Mock: VanWrap, width: "90%", tint: "#eef0f3" },
  { id: "rollup", title: "Roll-up trade-show banner", brand: "Meridian Cloud", category: "Signage", item: "rollup", Mock: RollUp, width: "26%", tint: "#ecebfa" },
  { id: "menu", title: "Restaurant menu", brand: "Tidewater Kitchen", category: "Print", item: "menu", Mock: Menu, width: "41%", tint: "#e5eef3" },
  { id: "cans", title: "Can labels", brand: "Tidewater Brewing Co.", category: "Packaging & merch", item: "label", Mock: CanLabels, width: "76%", tint: "#f4eadf" },
  { id: "tee", title: "Event T-shirt", brand: "Magnolia Fun Run", category: "Packaging & merch", item: "merch", Mock: TShirt, width: "62%", tint: "#e9eef4" },
  { id: "deck", title: "Board presentation", brand: "Meridian Cloud", category: "Presentations", item: "deck", Mock: Deck, width: "86%", tint: "#eceffa" },
];
const CATEGORIES: Category[] = ["All", "Print", "Digital & ads", "Signage", "Packaging & merch", "Presentations"];

const FORMATS = [
  "Flyers", "Brochures", "Business cards", "Postcards", "Door hangers", "Menus", "Social posts", "Display ads", "Email headers", "Web banners", "Infographics",
  "Yard signs", "Roll-up banners", "Trade-show booths", "Vehicle wraps", "Billboards", "Window graphics", "Product labels", "Packaging", "T-shirts", "Pitch decks", "Sell sheets",
];

const INCLUDED = [
  { icon: RefreshCcw, title: "Two rounds of revisions", body: "On every piece, so the final version is exactly right." },
  { icon: Printer, title: "Print-ready files", body: "Correct bleed, CMYK color and resolution for any printer." },
  { icon: Layers, title: "Editable source files", body: "Yours to keep, plus web-ready PNG and JPG versions." },
  { icon: Palette, title: "On-brand, every time", body: "Built from your logo, colors and fonts, so it all matches." },
  { icon: ShoppingBag, title: "Printing handled", body: "We send files to your printer or manage the order for you." },
  { icon: ShieldCheck, title: "Fixed price in writing", body: "Your quote is confirmed before any work starts." },
];

const STEP_ICONS = [MessageSquare, ClipboardList, Hammer, Rocket];

function buildSchemas(service: ServiceDefinition, items: MenuItem[]) {
  const serviceUrl = `${siteConfig.url}${service.path}`;
  return generateServicePageSchemas({
    serviceName: service.seo.serviceName,
    serviceDescription: service.seo.serviceDescription,
    serviceType: service.seo.serviceType,
    serviceUrl,
    category: service.seo.category,
    breadcrumbs: [
      { name: "Home", url: siteConfig.url },
      { name: "Services", url: `${siteConfig.url}/services` },
      { name: service.name, url: serviceUrl },
    ],
    faqs: service.faqs,
    offers: items.map((i) => ({ name: i.name, price: `${usd(i.price)}${i.from ? "+" : ""}`, billing: i.unit ?? "per piece", description: i.detail, features: [] })),
    duration: service.seo.duration,
    keywords: service.seo.keywords,
    features: service.included.map((f) => ({ title: f.title, description: f.description })),
  });
}

/* ── Quote state (shared with the contact forms through the quote store) ─────────────────────────── */
function useQuote(service: ServiceDefinition) {
  const [quote, setQuote] = useQuoteItems(service.slug);
  const [added, setAdded] = useState<{ name: string; key: number } | null>(null);
  const r = resolveQuote(service, quote);
  const set = (id: string, qty: number) => {
    if (qty > (quote[id] ?? 0)) {
      const name = service.menu?.flatMap((c) => c.items).find((i) => i.id === id)?.name ?? "Item";
      setAdded({ name, key: Date.now() });
    }
    const next = { ...quote };
    if (qty <= 0) delete next[id];
    else next[id] = Math.min(qty, 99);
    setQuote(next);
  };
  const clear = () => setQuote({});
  return { quote, set, clear, added, ...r };
}
type QuoteApi = ReturnType<typeof useQuote>;

/** The contact form, with this quote attached (also saved in the browser). */
const quoteHref = (service: ServiceDefinition, q: QuoteApi) => contactHref({ service: service.slug, quote: encodeQuote(q.quote), from: service.path });

function Stepper({ qty, onChange, label }: { qty: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-9 items-center rounded-full border border-gray-300 bg-white">
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={`Remove one ${label}`} className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-6 text-center text-sm font-semibold tabular-nums text-gray-900" aria-live="polite">
        {qty}
      </span>
      <button type="button" onClick={() => onChange(qty + 1)} aria-label={`Add one ${label}`} className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function AddButton({ item, q, compact }: { item: MenuItem; q: QuoteApi; compact?: boolean }) {
  const qty = q.quote[item.id] ?? 0;
  if (qty > 0) return <Stepper qty={qty} onChange={(n) => q.set(item.id, n)} label={item.name} />;
  return (
    <button
      type="button"
      onClick={() => q.set(item.id, 1)}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-gray-900 px-4 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-900 hover:text-white",
        compact && "px-3",
      )}
    >
      <Plus className="h-3.5 w-3.5" /> Add
    </button>
  );
}

function priceLabel(i: MenuItem) {
  return (
    <>
      {i.from && <span className="mr-1 text-xs font-medium text-gray-500">from</span>}
      {usd(i.price)}
      {i.unit && <span className="ml-1 text-xs font-medium text-gray-500">{i.unit}</span>}
    </>
  );
}

/* ── Hero collage ─────────────────────────────────────────────────────────────────────────────── */
function Collage() {
  const reduce = useReducedMotion();
  const float = (d: number, amp = 8) => (reduce ? {} : { animate: { y: [0, -amp, 0] }, transition: { duration: 6 + d, repeat: Infinity, ease: "easeInOut" as const, delay: d } });
  return (
    <div className="relative mx-auto aspect-[1/0.95] w-full max-w-[560px]" aria-label="Sample designs: a flyer, business cards, an Instagram post and a can label" role="img">
      <div aria-hidden className="absolute inset-[6%] rounded-[40%] bg-gradient-to-br from-brand-100/80 via-amber-50 to-sky-100/70 blur-2xl" />
      <motion.div {...float(0)} className="absolute left-[2%] top-[6%] w-[44%]" style={{ rotate: -6 }}>
        <Flyer />
      </motion.div>
      <motion.div {...float(1.2, 10)} className="absolute right-[3%] top-0 w-[30%]" style={{ rotate: 5 }}>
        <SocialPhone />
      </motion.div>
      <motion.div {...float(0.6, 6)} className="absolute bottom-[2%] left-[20%] w-[56%]">
        <BusinessCards />
      </motion.div>
      <motion.div {...float(1.8, 7)} className="absolute bottom-[14%] right-[-2%] w-[30%]" style={{ rotate: 4 }}>
        <CanLabels />
      </motion.div>
    </div>
  );
}

function FormatsMarquee() {
  const reduce = useReducedMotion();
  const row = [...FORMATS, ...FORMATS];
  return (
    <div className="relative overflow-hidden border-y border-gray-100 bg-gray-950 py-4" aria-label="Formats we design">
      <motion.div
        className="flex w-max gap-8"
        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      >
        {row.map((f, i) => (
          <span key={i} className="flex shrink-0 items-center gap-8 text-sm font-semibold uppercase tracking-[0.18em] text-white/80" aria-hidden={i >= FORMATS.length}>
            {f}
            <Sparkles className="h-3.5 w-3.5 text-brand-400" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ── Floating quote ───────────────────────────────────────────────────────────────────────────── */
const estimate = (q: QuoteApi) => `${q.hasFrom ? "from " : ""}${usd(q.total)}`;
const piecesLabel = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

/** The quote's contents: used in the desktop panel and the phone sheet. */
function QuotePanel({ q, service, onClose, closeRef }: { q: QuoteApi; service: ServiceDefinition; onClose: () => void; closeRef?: React.Ref<HTMLButtonElement> }) {
  const empty = q.lines.length === 0;
  return (
    <div className="flex max-h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div>
          <p className="font-display text-lg font-semibold text-gray-900">Your quote</p>
          <p className="text-xs text-gray-500">{empty ? "Nothing added yet" : `${piecesLabel(q.pieces)} · priced per piece`}</p>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close quote" className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900">
          <X className="h-5 w-5" />
        </button>
      </div>

      {empty ? (
        <div className="px-5 py-10 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <ShoppingBag className="h-6 w-6 text-brand-600" />
          </span>
          <p className="mt-4 font-semibold text-gray-900">Add the pieces you need</p>
          <p className="mx-auto mt-1 max-w-[260px] text-sm text-gray-500">Tap Add on any example or price. No packages, no commitment.</p>
          <a href="#prices" onClick={onClose} className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-gray-900 px-5 text-sm font-semibold text-gray-900 hover:bg-gray-900 hover:text-white">
            Browse the price list <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto overscroll-contain px-5">
          <AnimatePresence initial={false}>
            {q.lines.map(({ item, qty }) => (
              <motion.li key={item.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">
                <div className="flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-snug text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.from ? "from " : ""}
                      {usd(item.price)}
                      {item.unit ? ` ${item.unit}` : " each"}
                    </p>
                  </div>
                  <Stepper qty={qty} onChange={(n) => q.set(item.id, n)} label={item.name} />
                  <span className="w-16 text-right text-sm font-semibold tabular-nums text-gray-900">{usd(item.price * qty)}</span>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {!empty && (
        <div className="shrink-0 border-t border-gray-100 bg-gray-50/80 px-5 pb-5 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-gray-600">Estimated total</span>
            <span className="font-display text-3xl font-semibold tabular-nums text-gray-900">
              {q.hasFrom && <span className="mr-1 text-sm font-medium text-gray-500">from</span>}
              {usd(q.total)}
            </span>
          </div>
          <Link
            to={quoteHref(service, q)}
            className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-brand-600 font-semibold text-white shadow-[0_14px_30px_-14px_rgb(var(--brand-600)/0.7)] transition-colors hover:bg-brand-700"
          >
            Request this quote <ArrowRight className="h-4 w-4" />
          </Link>
          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-500">
            <span>Fixed price confirmed in writing. No commitment.</span>
            <button type="button" onClick={q.clear} className="shrink-0 font-semibold text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline">
              Clear all
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Always-visible quote: a dock at the bottom of the screen (full width on phones, bottom-right on
 * larger screens). Opens a panel on desktop and a swipe-down sheet on phones.
 */
function QuoteDock({ q, service }: { q: QuoteApi; service: ServiceDefinition }) {
  const [open, setOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [overForm, setOverForm] = useState(false);
  const [toast, setToast] = useState<{ name: string; key: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  const visible = (pastHero || q.pieces > 0) && !overForm;

  // Show after the hero; step aside for the contact form and footer
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const targets = [document.getElementById("start"), document.querySelector("footer")].filter(Boolean) as Element[];
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        setOverForm(seen.size > 0);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  // Feedback on every addition
  useEffect(() => {
    if (!q.added) return;
    setToast(q.added);
    if (!reduce) void controls.start({ scale: [1, 1.05, 1], transition: { duration: 0.45, ease: EASE } });
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [q.added, controls, reduce]);

  // Escape closes; the phone sheet locks page scrolling while open
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const phone = window.matchMedia("(max-width: 639px)").matches;
    const prev = document.body.style.overflow;
    if (phone) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);
  useEffect(() => {
    if (!visible) setOpen(false);
  }, [visible]);

  const has = q.pieces > 0;
  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-50 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px]"
          >
            {/* "Added" toast */}
            <AnimatePresence>
              {toast && !open && (
                <motion.div
                  key={toast.key}
                  role="status"
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="absolute bottom-full left-0 right-0 mb-2.5 flex justify-center sm:justify-end"
                >
                  <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-sm font-medium text-gray-900 shadow-[0_16px_36px_-14px_rgba(15,23,42,0.45)] ring-1 ring-gray-200">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span className="truncate">{toast.name} added</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Desktop and tablet: panel above the dock */}
            <AnimatePresence>
              {open && (
                <motion.div
                  role="dialog"
                  aria-label="Your quote"
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="absolute bottom-full right-0 mb-3 hidden max-h-[min(560px,calc(100vh-140px))] w-full origin-bottom-right overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-30px_rgba(15,23,42,0.55)] ring-1 ring-gray-200 sm:flex"
                >
                  <QuotePanel q={q} service={service} onClose={() => setOpen(false)} closeRef={closeRef} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* The dock */}
            <motion.div animate={controls} className="flex items-center gap-2 rounded-full bg-gray-950 p-1.5 text-white shadow-[0_24px_50px_-18px_rgba(15,23,42,0.75)] ring-1 ring-white/10">
              <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={has ? `Your quote: ${piecesLabel(q.pieces)}, estimated ${estimate(q)}. ${open ? "Close" : "Open"}` : "Open your quote"} className="flex min-w-0 flex-1 items-center gap-3 rounded-full py-1 pl-1 pr-2 text-left transition-colors hover:bg-white/5">
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <ShoppingBag className="h-5 w-5" />
                  <AnimatePresence>
                    {has && (
                      <motion.span
                        key={q.pieces}
                        initial={{ scale: 0.3, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.3, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 22 }}
                        className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold tabular-nums ring-2 ring-gray-950"
                      >
                        {q.pieces}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">{has ? "Your quote" : "Build a quote"}</span>
                  <span className="block truncate text-sm font-semibold">
                    {has ? (
                      <>
                        {piecesLabel(q.pieces)} · <span className="tabular-nums">{estimate(q)}</span>
                      </>
                    ) : (
                      "Tap Add on any piece"
                    )}
                  </span>
                </span>
                {has && <ChevronUp className={cn("h-4 w-4 shrink-0 text-white/60 transition-transform duration-300", open && "rotate-180")} />}
              </button>
              {has ? (
                <Link
                  to={quoteHref(service, q)}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-500 sm:px-5"
                >
                  Request<span className="hidden min-[380px]:inline"> quote</span> <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <a href="#prices" className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100">
                  See prices
                </a>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phones: bottom sheet */}
      <AnimatePresence>
        {open && (
          <div className="sm:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-[60] bg-gray-950/50 backdrop-blur-[2px]" aria-hidden />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Your quote"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 500) && setOpen(false)}
              className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[85vh] flex-col rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-24px_60px_-20px_rgba(15,23,42,0.5)]"
            >
              <span aria-hidden className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-gray-300" />
              <QuotePanel q={q} service={service} onClose={() => setOpen(false)} closeRef={closeRef} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────────────────────────────── */
export function GraphicDesignPage({ service }: { service: ServiceDefinition }) {
  const menu = useMemo(() => service.menu ?? [], [service.menu]);
  const items = useMemo(() => menu.flatMap((c) => c.items), [menu]);
  const q = useQuote(service);
  const [filter, setFilter] = useState<Category>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const related = service.related.map(getService);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const shown = EXAMPLES.filter((e) => filter === "All" || e.category === filter);
  useEffect(() => rememberService(service.slug), [service.slug]);

  return (
    <>
      <SEOHead title={service.seo.title} description={service.seo.description} keywords={service.seo.keywords} schemas={buildSchemas(service, items)} url={`${siteConfig.url}${service.path}`} />
      <div className="min-h-screen bg-white">
        <Header />
        <main>
          {/* ── HERO ───────────────────────────────────────────────────── */}
          <section id="overview" className="relative scroll-mt-32 overflow-hidden pb-12 pt-24 lg:pb-20 lg:pt-28">
            <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-brand-50/80 blur-3xl" />
            <Container className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
              <div>
                <nav aria-label="Breadcrumb" className="mb-5 text-sm text-gray-500">
                  <Link to="/" className="hover:text-gray-900">Home</Link>
                  <span className="mx-1.5">/</span>
                  <Link to="/services" className="hover:text-gray-900">Services</Link>
                  <span className="mx-1.5">/</span>
                  <span className="text-gray-900">{service.name}</span>
                </nav>
                <h1>
                  <motion.span initial={{ y: 14 }} animate={{ y: 0 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 py-1.5 pl-1.5 pr-4 font-sans tracking-normal">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-white">
                      <service.icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-sm font-semibold text-gray-900">{service.seo.title}</span>
                  </motion.span>
                  <span className="sr-only">: </span>
                  <motion.span initial={{ y: 22 }} animate={{ y: 0 }} transition={{ delay: 0.08, duration: 0.7, ease: EASE }} className="block font-display text-4xl leading-[1.04] text-gray-900 sm:text-5xl xl:text-[4rem]">
                    Business graphics that make people <span className="text-brand-600">stop, read and call</span>
                  </motion.span>
                </h1>
                <motion.p initial={{ y: 22 }} animate={{ y: 0 }} transition={{ delay: 0.16, duration: 0.7, ease: EASE }} className="service-description mt-5 max-w-xl text-lg leading-relaxed text-gray-600 lg:text-xl">
                  {service.summary}
                </motion.p>
                <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24, duration: 0.7, ease: EASE }} className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href="#prices" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-7 font-semibold text-white shadow-[0_14px_30px_-14px_rgb(var(--brand-600)/0.7)] transition-colors hover:bg-brand-700">
                    Build your quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a href="#examples" className="inline-flex h-12 items-center justify-center rounded-full bg-gray-900 px-7 font-semibold text-white transition-colors hover:bg-gray-800">
                    See examples
                  </a>
                </motion.div>
                <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.34 }} className="mt-7 grid gap-x-6 gap-y-2 text-sm text-gray-600 sm:flex sm:flex-wrap">
                  {[`Priced per piece, from ${service.startingAt}`, "First drafts in 3 – 5 days", "You own every file"].map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand-600" /> {b}
                    </li>
                  ))}
                </motion.ul>
              </div>
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, duration: 0.9, ease: EASE }}>
                <Collage />
              </motion.div>
            </Container>
          </section>

          <FormatsMarquee />

          {/* ── EXAMPLES ───────────────────────────────────────────────── */}
          <section id="examples" className="scroll-mt-24 bg-gray-50/70 py-14 lg:py-24">
            <Container>
              <motion.div {...fadeUp} className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">Examples</p>
                  <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl lg:text-[2.75rem]">See the kinds of pieces we design</h2>
                  <p className="mt-4 text-lg leading-relaxed text-gray-600">
                    Sample concepts for fictional businesses, made to show formats, layouts and finish. Like one? Add it to your quote.
                  </p>
                </div>
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter examples">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="tab"
                      aria-selected={filter === c}
                      onClick={() => setFilter(c)}
                      className={cn(
                        "h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
                        filter === c ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-700 hover:border-gray-900",
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </motion.div>

              <motion.ul layout className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {shown.map((e) => {
                    const item = byId.get(e.item);
                    return (
                      <motion.li
                        key={e.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white transition-shadow duration-500 hover:shadow-[0_30px_60px_-36px_rgba(17,24,39,0.45)]"
                      >
                        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden" style={{ background: e.tint }}>
                          <div className="transition-transform duration-700 group-hover:scale-[1.04]" style={{ width: e.width }}>
                            <e.Mock />
                          </div>
                          <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-gray-700 backdrop-blur">{e.category}</span>
                        </div>
                        <div className="flex flex-1 items-end justify-between gap-3 p-5">
                          <div className="min-w-0">
                            <h3 className="font-display text-lg font-semibold text-gray-900">{e.title}</h3>
                            <p className="truncate text-sm text-gray-500">Sample: {e.brand}</p>
                            {item && <p className="mt-1.5 text-sm font-semibold text-gray-900">{priceLabel(item)}</p>}
                          </div>
                          {item && <AddButton item={item} q={q} compact />}
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            </Container>
          </section>

          {/* ── PRICE LIST + QUOTE ─────────────────────────────────────── */}
          <section id="prices" className="scroll-mt-24 py-14 lg:py-24">
            <Container>
              <motion.div {...fadeUp} className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">À la carte pricing</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl lg:text-[2.75rem]">Pay only for the pieces you need</h2>
                <p className="mt-4 text-lg leading-relaxed text-gray-600">No packages to fit into. Add pieces to build a quote, then send it to us; your fixed price is confirmed in writing.</p>
              </motion.div>

              <div className="mt-10">
                <div className="grid items-start gap-6 lg:grid-cols-2">
                  {menu.map((cat, ci) => (
                    <motion.div key={cat.id} {...stagger(ci)} className="overflow-hidden rounded-3xl border border-gray-100 bg-white">
                      <div className="border-b border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-6">
                        <h3 className="font-display text-xl font-semibold text-gray-900">{cat.title}</h3>
                        <p className="text-sm text-gray-500">{cat.blurb}</p>
                      </div>
                      <ul className="divide-y divide-gray-100">
                        {cat.items.map((i) => (
                          <li key={i.id} className={cn("flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:px-6", q.quote[i.id] && "bg-brand-50/40")}>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-900">{i.name}</p>
                              <p className="mt-0.5 text-sm text-gray-500">{i.detail}</p>
                            </div>
                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                              <span className="whitespace-nowrap font-display text-lg font-semibold tabular-nums text-gray-900">{priceLabel(i)}</span>
                              <AddButton item={i} q={q} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
                <p className="mt-6 text-sm text-gray-500">
                  Need something not on the list, or design every week?{" "}
                  <a href="#start" className="font-semibold text-brand-600 hover:text-brand-700">Ask us</a> and we'll quote it, including ongoing monthly design support.
                </p>
              </div>
            </Container>
          </section>

          {/* ── INCLUDED WITH EVERY PIECE ──────────────────────────────── */}
          <section className="border-y border-gray-100 bg-gray-950 py-14 text-white lg:py-20">
            <Container>
              <motion.div {...fadeUp} className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">Included with every piece</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] md:text-4xl">Agency quality, without the agency package</h2>
              </motion.div>
              <div className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
                {INCLUDED.map((f, i) => (
                  <motion.div key={f.title} {...stagger(i)} className="bg-gray-950 p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-brand-300">
                      <f.icon className="h-5 w-5" />
                    </span>
                    <p className="mt-4 font-semibold">{f.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/60">{f.body}</p>
                  </motion.div>
                ))}
              </div>
            </Container>
          </section>

          {/* ── PROCESS ────────────────────────────────────────────────── */}
          <section id="process" className="scroll-mt-24 py-14 lg:py-20">
            <Container>
              <motion.div {...fadeUp} className="mb-10 max-w-2xl lg:mb-12">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">How it works</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl lg:text-[2.75rem]">From your idea to print-ready files</h2>
              </motion.div>
              <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
                {service.process.map((s, i) => {
                  const Icon = STEP_ICONS[i] ?? FileCheck2;
                  return (
                    <motion.li key={s.title} {...stagger(i)} className="relative">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-900">
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Step {i + 1}</p>
                      <p className="mt-1 font-display text-lg font-semibold text-gray-900">{s.title}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{s.description}</p>
                    </motion.li>
                  );
                })}
              </ol>
            </Container>
          </section>

          {/* ── RESEARCH ───────────────────────────────────────────────── */}
          {service.research && service.research.length > 0 && (
            <section className="border-t border-gray-100 bg-gray-50/70 py-14 lg:py-20">
              <Container>
                <motion.div {...fadeUp} className="mb-10">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">What the research says</p>
                  <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl">Why consistent, professional design pays off</h2>
                </motion.div>
                <div className="grid gap-10 md:grid-cols-2 lg:gap-14">
                  {service.research.map((r, i) => (
                    <motion.figure key={r.label} {...stagger(i)} className="border-t-2 border-brand-600 pt-6">
                      <div className="font-display text-5xl font-semibold tracking-tight text-gray-900 lg:text-6xl">{r.value}</div>
                      <p className="mt-3 max-w-md text-lg leading-relaxed text-gray-700">{r.label}</p>
                      <figcaption className="mt-4 text-xs text-gray-500">
                        Source:{" "}
                        {r.url ? (
                          <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand-600">{r.source}</a>
                        ) : (
                          r.source
                        )}
                        , {r.year}
                      </figcaption>
                    </motion.figure>
                  ))}
                </div>
              </Container>
            </section>
          )}

          {/* ── FAQ ────────────────────────────────────────────────────── */}
          <section id="faq" className="relative isolate scroll-mt-24 overflow-hidden border-t border-gray-100 py-14 lg:py-20">
            <CardinalMark />
            <Container className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
              <motion.div {...fadeUp} className="lg:sticky lg:top-32 lg:self-start">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">FAQ</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl lg:text-[2.75rem]">Graphic design questions, answered</h2>
              </motion.div>
              <div className="space-y-2">
                {service.faqs.map((faq, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={faq.question} className={cn("overflow-hidden rounded-2xl border bg-white transition-shadow", open ? "border-gray-200 shadow-[0_20px_40px_-30px_rgba(17,24,39,0.4)]" : "border-gray-100")}>
                      <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)} className="flex w-full items-start gap-4 p-5 text-left md:p-6">
                        <span className={cn("mt-0.5 font-display text-xs font-semibold tabular-nums", open ? "text-brand-600" : "text-gray-400")}>{String(i + 1).padStart(2, "0")}</span>
                        <span className="flex-1 font-semibold text-gray-900 md:text-lg">{faq.question}</span>
                        <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors", open ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 text-gray-500")}>
                          <Plus className={cn("h-4 w-4 transition-transform duration-300", open && "rotate-45")} />
                        </span>
                      </button>
                      <motion.div initial={false} animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden" aria-hidden={!open}>
                        <p className="px-5 pb-6 pl-[3.25rem] text-[15px] leading-relaxed text-gray-600 md:px-6 md:pl-14">{faq.answer}</p>
                      </motion.div>
                    </div>
                  );
                })}
              </div>
            </Container>
          </section>

          {/* ── START ──────────────────────────────────────────────────── */}
          <section id="start" className="scroll-mt-24 border-t border-gray-100 bg-gray-50/70 py-14 lg:py-20">
            <Container>
              <div className="grid overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-[0_40px_80px_-50px_rgba(17,24,39,0.4)] lg:grid-cols-[1fr_1.35fr]">
                <div className="relative overflow-hidden bg-gray-950 p-8 text-white lg:p-12">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-500" />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">Start a project</p>
                  <h2 className="mt-3 font-display text-3xl leading-tight lg:text-4xl">Tell us what you need designed</h2>
                  <p className="mt-4 text-white/60">One piece or twenty. Here's what happens next:</p>
                  <ol className="mt-8 space-y-5">
                    {["We reply within 24 hours", "You get a fixed price for exactly the pieces you need", "First drafts in about 3 to 5 business days"].map((s, i) => (
                      <li key={s} className="flex gap-4">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 font-display text-sm font-semibold">{i + 1}</span>
                        <span className="pt-1 text-white/85">{s}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-10 space-y-3 border-t border-white/10 pt-8 text-sm text-white/70">
                    <a href="tel:+12819017016" className="flex items-center gap-3 hover:text-white"><Phone className="h-4 w-4 text-brand-300" /> (281) 901-7016</a>
                    <a href="mailto:Hunain@visitcardinal.com" className="flex items-center gap-3 break-all hover:text-white"><Mail className="h-4 w-4 shrink-0 text-brand-300" /> Hunain@visitcardinal.com</a>
                    <p className="flex items-center gap-3"><MapPin className="h-4 w-4 shrink-0 text-brand-300" /> 2100 West Loop S Fwy, Houston, TX</p>
                  </div>
                </div>
                <div className="p-6 sm:p-8 lg:p-12">
                  <ContactForm formName="service-inquiry" defaultService={service.slug} />
                </div>
              </div>
            </Container>
          </section>

          {/* ── RELATED ────────────────────────────────────────────────── */}
          <section className="py-14 lg:py-20">
            <Container>
              <motion.div {...fadeUp} className="mb-10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">Keep exploring</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl">Services that work well together</h2>
              </motion.div>
              <div className="grid gap-4 md:grid-cols-3">
                {related.map((s, i) => (
                  <motion.div key={s.slug} {...stagger(i)}>
                    <Link to={s.path} className="group flex h-full flex-col rounded-3xl border border-gray-100 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_24px_50px_-34px_rgba(17,24,39,0.4)]">
                      <div className="flex items-center justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-50 text-gray-700 transition-colors group-hover:bg-brand-50 group-hover:text-brand-600">
                          <s.icon className="h-5 w-5" />
                        </span>
                        <ArrowUpRight className="h-5 w-5 text-gray-300 transition-all group-hover:rotate-45 group-hover:text-brand-600" />
                      </div>
                      <h3 className="mt-5 font-display text-lg font-semibold text-gray-900">{s.name}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">{s.summary}</p>
                      <p className="mt-4 text-sm font-semibold text-gray-900">From {s.startingAt}{s.startingBilling === "per month" ? "/mo" : ""}</p>
                    </Link>
                  </motion.div>
                ))}
              </div>
              {service.localLinks.length > 0 && (
                <div className="mt-10 flex flex-wrap gap-2 border-t border-gray-100 pt-8">
                  {service.localLinks.map((l) => (
                    <Link key={l.href} to={l.href} className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-brand-300 hover:text-brand-700">
                      {l.label} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              )}
            </Container>
          </section>
        </main>

        <QuoteDock q={q} service={service} />
        <Footer showCta={false} />
      </div>
    </>
  );
}
