import { useEffect, useRef, useState, type RefObject } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Building2, Calculator, Check, ChevronDown, Clock, FileSignature, Landmark, MessageSquare, Minus, Phone, Plus, Receipt, Repeat, Rocket, ShieldCheck, Store } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/seo-config";
import { generateBreadcrumbSchema, generateWebPageSchema } from "@/lib/schema-generators";
import { faqSchema } from "@/lib/site-schema";
import { priceSpecification, serviceGroups, services, tierAssurance, tierLabel, type ServiceDefinition, type ServiceTier } from "@/lib/services-catalog";
import { contactHref } from "@/lib/contact-intent";
import { INDUSTRY_SOLUTIONS, SEGMENTS, segmentFrom, usd, type Bundle, type IndustryPackage, type PackageItem, type SegmentId, type Totals } from "@/lib/pricing-plans";

/**
 * Pricing, organized around the visitor: they pick their business size, see the packages
 * businesses like theirs start with, then a package tailored to their industry, then the full
 * price list. Every figure comes from services-catalog.ts (via pricing-plans.ts).
 */

const URL = `${siteConfig.url}/pricing`;
const SEG_ICONS: Record<SegmentId, typeof Store> = { small: Store, mid: Building2, enterprise: Landmark };

const faqs = [
  { q: "Which package is right for my business?", a: "Start with the size that describes you, then the package that matches what you need the website to do. Not sure? Book a free consultation and we'll recommend one, with a written price, before you commit to anything." },
  { q: "What do “from” and “+” mean?", a: "A package total adds up the starting price of each part. A “+” means at least one part is scoped to your project, so the final number can be higher, never lower. Either way, you get an exact fixed price in writing before any work begins." },
  { q: "What is the fixed-price guarantee?", a: "After a free consultation we send a written scope and a fixed price. Once you approve it, the price is locked. It only changes if you ask for new work and approve the change in writing." },
  { q: "What are the payment terms?", a: "Projects are typically billed 50% at kickoff and 50% at launch. Projects over $5,000 can be billed by milestone. Monthly services are billed monthly." },
  { q: "Are monthly services locked into a contract?", a: "No. SEO, marketing, social media and care plans are month-to-month." },
  { q: "Is ad spend included in marketing plans?", a: "No. Our fee covers strategy, creative and campaign management. Your ad budget is paid directly to the ad platforms, so you always see where it goes." },
  { q: "How do enterprise engagements work?", a: "Most start with a paid technical assessment or discovery phase that produces a written plan for your stakeholders. From there we prepare a detailed proposal and statement of work for your procurement process, and price the program to its scope." },
  { q: "Can we start small and add more later?", a: "Yes. Many clients launch the core site first and add SEO, automation or a care plan later. Plans can be changed or added at any time." },
  { q: "Do you offer nonprofit pricing?", a: "Yes. Special pricing is available for qualified nonprofits. Contact us to discuss your project and budget." },
];

const STEPS = [
  { icon: MessageSquare, title: "Free consultation", body: "Tell us your goals and budget. No cost, no obligation." },
  { icon: FileSignature, title: "Written proposal", body: "Scope, fixed price and timeline in writing before work starts." },
  { icon: Rocket, title: "Kickoff", body: "Projects: 50% to begin, or the first milestone. Monthly plans: the first month." },
  { icon: Repeat, title: "Launch and grow", body: "The balance at launch. Monthly plans continue month-to-month." },
];

const PROMISES = [
  { icon: FileSignature, title: "Fixed-price guarantee", body: "The price you approve is the price you pay." },
  { icon: MessageSquare, title: "Free consultation", body: "Every engagement starts with a no-cost conversation." },
  { icon: Clock, title: "Reply within one business day", body: "Every inquiry gets a response from our team." },
  { icon: Repeat, title: "No long-term contracts", body: "Monthly services are month-to-month." },
  { icon: Receipt, title: "Milestone payments", body: "Projects over $5,000 can be split into milestones." },
  { icon: ShieldCheck, title: "You own your work", body: "Your website, content and accounts belong to you." },
];

// ── Small pieces ────────────────────────────────────────────────────────────────────────────────
const priceSuffix = (t: ServiceTier) => (t.billing === "per month" ? "/mo" : t.billing === "starting price" || t.billing === "one-time" ? "" : ` ${t.billing}`);

function TotalsBlock({ t, size = "lg" }: { t: Totals; size?: "lg" | "md" }) {
  return (
    <div>
      {t.oneTime > 0 && (
        <p className="flex items-baseline gap-2">
          <span className="text-[13px] text-muted-foreground">from</span>
          <span className={cn("font-display font-semibold tracking-tight tabular-nums text-foreground", size === "lg" ? "text-[2.25rem] leading-none" : "text-[1.75rem] leading-none")}>
            {usd(t.oneTime)}
            {t.openOneTime && "+"}
          </span>
          <span className="text-[13px] text-muted-foreground">one-time</span>
        </p>
      )}
      {t.monthly > 0 && (
        <p className={cn("tabular-nums", t.oneTime > 0 ? "mt-2 text-[15px] text-foreground" : "font-display text-[2rem] font-semibold leading-none")}>
          {t.oneTime > 0 && "+ "}
          {usd(t.monthly)}
          {t.openMonthly && "+"}
          <span className="text-[13px] font-normal text-muted-foreground"> per month</span>
        </p>
      )}
    </div>
  );
}

function ItemList({ items }: { items: PackageItem[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((i) => (
        <li key={`${i.service.slug}-${i.tier.level}`} className="flex items-start justify-between gap-4 text-[14px]">
          <span className="flex min-w-0 gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} />
            <span className="min-w-0">
              <Link to={i.service.path} className="font-medium text-foreground underline-offset-4 hover:underline">
                {i.service.name}
              </Link>
              <span className="text-muted-foreground">: {i.tier.name}</span>
            </span>
          </span>
          <span className="shrink-0 whitespace-nowrap tabular-nums text-muted-foreground">
            {i.tier.price}
            {priceSuffix(i.tier)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BundleCard({ b, segment }: { b: Bundle; segment: string }) {
  const primary = b.items[0];
  return (
    <div className={cn("relative flex h-full flex-col rounded-[10px] border bg-background p-6 lg:p-7", b.recommended ? "border-foreground shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)] lg:-my-3 lg:py-9" : "border-border")}>
      {b.recommended && <span className="absolute -top-3 left-6 rounded-full bg-foreground px-3 py-1 text-[12px] font-semibold text-background">Recommended</span>}
      <p className="font-display text-[22px] font-semibold leading-tight text-foreground">{b.name}</p>
      <p className="mt-2 min-h-[4.5rem] text-[14.5px] leading-relaxed text-muted-foreground">{b.outcome}</p>
      <div className="mt-6 border-t border-border pt-6">
        <TotalsBlock t={b.totals} />
      </div>
      <div className="mt-6 flex-1 border-t border-border pt-5">
        <p className="mb-3 text-[13px] font-semibold text-foreground">What's included</p>
        <ItemList items={b.items} />
      </div>
      <Link
        to={contactHref({ service: primary.service.slug, plan: `${b.name} package (${segment})`, from: "/pricing" })}
        className={cn("mt-7 inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[6px] text-[15px] font-semibold transition-colors", b.recommended ? "bg-primary text-primary-foreground hover:bg-brand-700" : "border border-border text-foreground hover:border-foreground/50")}
      >
        Get a fixed quote <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function SegmentTabs({ seg, onChange, compact }: { seg: SegmentId; onChange: (s: SegmentId) => void; compact?: boolean }) {
  if (compact)
    return (
      <div role="tablist" aria-label="Business size" className="inline-flex rounded-[8px] border border-border bg-background p-1">
        {SEGMENTS.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={seg === s.id} onClick={() => onChange(s.id)} className={cn("h-11 rounded-[6px] px-4 text-[14px] font-medium transition-colors lg:h-10 lg:px-3.5 lg:text-[13.5px]", seg === s.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
            {s.short}
          </button>
        ))}
      </div>
    );
  return (
    <div role="tablist" aria-label="Business size" className="grid gap-3 md:grid-cols-3">
      {SEGMENTS.map((s) => {
        const Icon = SEG_ICONS[s.id];
        const on = seg === s.id;
        const from = segmentFrom(s);
        return (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={`segment-${s.id}`}
            onClick={() => onChange(s.id)}
            className={cn(
              "group relative flex items-start gap-4 rounded-[10px] border p-4 text-left sm:p-5 md:flex-col md:gap-3 lg:flex-row lg:gap-4 transition-[border-color,box-shadow] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:p-6",
              on ? "border-foreground bg-background shadow-[0_16px_32px_-20px_rgba(15,23,42,0.4)]" : "border-border bg-background hover:border-foreground/40",
            )}
          >
            <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] transition-colors", on ? "bg-foreground text-background" : "bg-secondary text-foreground")}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1 md:w-full lg:w-auto">
              <span className="flex items-center justify-between gap-3">
                <span className="text-[17px] font-semibold text-foreground">{s.label}</span>
                <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-foreground bg-foreground text-background" : "border-border")}>{on && <Check className="h-3 w-3" strokeWidth={3} />}</span>
              </span>
              <span className="mt-1 block text-[13.5px] leading-snug text-muted-foreground">{s.who}</span>
              <span className="mt-3 block text-[13.5px] text-foreground">
                Packages from <span className="font-semibold tabular-nums">{usd(from.oneTime)}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ── Sections ────────────────────────────────────────────────────────────────────────────────────
function BundleCarousel({ bundles, segment }: { bundles: Bundle[]; segment: string }) {
  // Recommended first on phones and tablets, where packages are swiped one at a time
  const ordered = [...bundles].sort((a, b) => Number(!!b.recommended) - Number(!!a.recommended));
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return;
    setActive(Math.round(el.scrollLeft / (card.offsetWidth + 16)));
  };
  const show = (i: number) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 24, behavior: "smooth" });
  };
  return (
    <div>
      <div
        ref={track}
        onScroll={onScroll}
        className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-6 pt-4 [scrollbar-width:none] lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:items-stretch lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {/* Desktop keeps the published order (recommended in the middle) */}
        {ordered.map((b) => (
          <div key={b.name} className={cn("w-[86%] shrink-0 snap-center sm:w-[62%] md:w-[46%] lg:w-auto", !b.recommended && "lg:order-none", b.name === bundles[0].name && "lg:order-first", b.name === bundles[2].name && "lg:order-last")}>
            <BundleCard b={b} segment={segment} />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-1 lg:hidden">
        {ordered.map((b, i) => (
          <button key={b.name} type="button" onClick={() => show(i)} aria-label={`Show the ${b.name} package`} className="flex h-11 w-11 items-center justify-center">
            <span className={cn("block h-2 rounded-full transition-all", active === i ? "w-6 bg-foreground" : "w-2 bg-foreground/25")} />
          </button>
        ))}
      </div>
      <p className="-mt-1 text-center text-[13px] text-muted-foreground lg:hidden">Swipe to compare packages</p>
    </div>
  );
}

function SegmentPanel({ id, active }: { id: SegmentId; active: boolean }) {
  const s = SEGMENTS.find((x) => x.id === id)!;
  return (
    <div id={`segment-${s.id}`} role="tabpanel" aria-label={`${s.label} packages`} className={cn("grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-12", !active && "hidden")}>
      <div className="order-1 lg:col-span-7">
        <p className="text-[14px] font-semibold text-primary">For {s.label === "Enterprise" ? "enterprise organizations" : `${s.label.toLowerCase()}es`}</p>
        <h2 className="mt-2 font-display text-[1.85rem] font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[2.2rem] md:text-[2.5rem]">{s.headline}</h2>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">{s.intro}</p>
      </div>
      {/* On phones the packages come first; what matters to this buyer follows them */}
      <div className="order-2 min-w-0 lg:order-3 lg:col-span-12">
        <BundleCarousel bundles={s.bundles} segment={s.label} />
      </div>
      <div className="order-3 flex flex-col gap-2 rounded-[8px] border border-border bg-background px-5 py-4 text-[13.5px] text-muted-foreground lg:order-4 lg:col-span-12 lg:flex-row lg:items-center lg:gap-6">
        <span className="shrink-0 font-semibold text-foreground">Other costs to plan for</span>
        <span>{s.otherCosts.join(". ")}.</span>
      </div>
      <dl className="order-4 grid content-start gap-x-8 gap-y-5 sm:grid-cols-2 lg:order-2 lg:col-span-5 lg:pt-8">
        {s.priorities.map((p) => (
          <div key={p.title} className="border-t border-border pt-4">
            <dt className="text-[15px] font-semibold text-foreground">{p.title}</dt>
            <dd className="mt-1 text-[14px] leading-snug text-muted-foreground">{p.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Phones and tablets: the chosen size, its starting price and two ways to reach us, always in reach. */
function MobileBar({ seg, after, before }: { seg: SegmentId; after: RefObject<HTMLElement>; before: RefObject<HTMLElement> }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const a = after.current?.getBoundingClientRect();
      const b = before.current?.getBoundingClientRect();
      setShow(!!a && !!b && a.bottom < 0 && b.top > window.innerHeight);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [after, before]);
  const s = SEGMENTS.find((x) => x.id === seg)!;
  const rec = s.bundles.find((b) => b.recommended) ?? s.bundles[0];
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 96 }} animate={{ y: 0 }} exit={{ y: 96 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] text-muted-foreground">{s.label} packages</p>
              <p className="font-display text-[18px] font-semibold leading-tight tabular-nums text-foreground">from {usd(segmentFrom(s).oneTime)}</p>
            </div>
            <a href="tel:281-901-7016" aria-label="Call (281) 901-7016" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-border text-foreground">
              <Phone className="h-4 w-4" />
            </a>
            <Link to={contactHref({ service: rec.items[0].service.slug, plan: `${s.label} packages`, from: "/pricing" })} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[6px] bg-primary px-4 text-[14px] font-semibold text-primary-foreground">
              Get a quote <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function IndustryCard({ p, href, seg }: { p: IndustryPackage; href: string; seg: SegmentId }) {
  return (
    <div className="grid gap-8 rounded-[10px] border border-border bg-background p-6 lg:grid-cols-12 lg:gap-10 lg:p-8">
      <div className="lg:col-span-7">
        <p className="text-[13px] font-semibold text-primary">{SEGMENTS.find((s) => s.id === seg)!.label} package</p>
        <p className="mt-1 font-display text-[26px] font-semibold leading-tight text-foreground">{p.title}</p>
        <p className="mt-2 max-w-xl text-[15.5px] leading-relaxed text-muted-foreground">{p.summary}</p>
        <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {p.includes.map((x) => (
            <li key={x} className="flex gap-2.5 text-[14.5px] text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} />
              {x}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col border-t border-border pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        <TotalsBlock t={p.totals} size="md" />
        <div className="mt-5 flex-1 border-t border-border pt-5">
          <ItemList items={p.items} />
        </div>
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          <Link to={contactHref({ service: p.items[0].service.slug, plan: `${p.title} package`, from: "/pricing" })} className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-ink px-4 text-[14px] font-semibold text-ink-foreground transition-colors hover:bg-primary">
            Get a fixed quote <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to={href} className="inline-flex h-11 items-center justify-center rounded-[6px] border border-border px-4 text-[14px] font-semibold text-foreground transition-colors hover:border-foreground/50">
            See the industry page
          </Link>
        </div>
      </div>
    </div>
  );
}

function PlanDetails({ s }: { s: ServiceDefinition }) {
  return (
    <div className="grid gap-4 pb-8 pt-2 md:grid-cols-3">
      {s.tiers.map((t) => (
        <div key={t.level} className={cn("flex flex-col rounded-[8px] border bg-background p-5", t.popular ? "border-foreground" : "border-border")}>
          <p className="flex items-center justify-between text-[12.5px] font-semibold text-muted-foreground">
            {tierLabel(t)}
            {t.popular && <span className="rounded-full bg-secondary px-2 py-0.5 text-[12px] text-foreground">Most popular</span>}
          </p>
          <p className="mt-1 text-[16px] font-semibold text-foreground">{t.name}</p>
          <p className="mt-2 font-display text-[1.6rem] font-semibold leading-none tabular-nums text-foreground">
            {t.price}
            <span className="text-[13px] font-normal text-muted-foreground">{priceSuffix(t)}</span>
          </p>
          <p className="mt-3 text-[13.5px] leading-snug text-muted-foreground">{t.bestFor}</p>
          {t.timeline && (
            <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> {t.timeline}
            </p>
          )}
          <ul className="mt-4 flex-1 space-y-1.5 border-t border-border pt-4">
            {t.features.map((f) => (
              <li key={f} className="flex gap-2 text-[13.5px] leading-snug text-foreground">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2.5} /> {f}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-muted-foreground">{tierAssurance(t)}</p>
          <Link
            to={s.menu ? `${s.path}#prices` : contactHref({ service: s.slug, plan: t.name, from: "/pricing" })}
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-[6px] border border-border text-[13.5px] font-semibold text-foreground transition-colors hover:border-foreground/50"
          >
            {s.menu ? "See the full price list" : "Get a fixed quote"} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ))}
    </div>
  );
}

function PriceList() {
  const [group, setGroup] = useState<string>("all");
  const [open, setOpen] = useState<string | null>(null);
  const shown = services.filter((s) => group === "all" || s.group === group);
  return (
    <section id="price-list" className="scroll-mt-24 py-20 lg:py-28">
      <Container>
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
          <h2 className="font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-foreground md:text-[2.5rem] lg:col-span-7">Every service, every plan</h2>
          <p className="text-[17px] leading-relaxed text-muted-foreground lg:col-span-5 lg:pt-2">
            The full price list behind every package. Open any service to compare its plans and see everything included. Prefer to build your own?{" "}
            <Link to="/website-cost-calculator" className="font-semibold text-primary underline-offset-4 hover:underline">
              Use the website cost calculator
            </Link>
            .
          </p>
        </div>

        <div role="tablist" aria-label="Service groups" className="mt-10 flex flex-wrap gap-2">
          {[{ group: "all", title: "All services" }, ...serviceGroups].map((g) => (
            <button key={g.group} type="button" role="tab" aria-selected={group === g.group} onClick={() => setGroup(g.group)} className={cn("h-10 rounded-full border px-4 text-[14px] font-medium transition-colors", group === g.group ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/40")}>
              {g.title}
            </button>
          ))}
        </div>

        <div className="mt-6 border-t border-border">
          <div className="hidden grid-cols-[1.6fr_1fr_1fr_1fr_40px] gap-6 border-b border-border py-3 text-[12.5px] font-semibold text-muted-foreground lg:grid">
            <span>Service</span>
            <span>Foundation</span>
            <span>Growth</span>
            <span>Enterprise</span>
            <span />
          </div>
          {shown.map((s) => {
            const on = open === s.slug;
            return (
              <div key={s.slug} id={s.slug} className="scroll-mt-28 border-b border-border">
                <button type="button" aria-expanded={on} aria-controls={`plans-${s.slug}`} onClick={() => setOpen(on ? null : s.slug)} className="grid w-full grid-cols-[1fr_auto] items-center gap-4 py-5 text-left lg:grid-cols-[1.6fr_1fr_1fr_1fr_40px] lg:gap-6">
                  <span className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-secondary text-foreground">
                      <s.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold text-foreground">{s.name}</span>
                      <span className="block truncate text-[13.5px] text-muted-foreground lg:whitespace-normal">{s.menuBlurb}</span>
                    </span>
                  </span>
                  {s.tiers.map((t) => (
                    <span key={t.level} className="hidden lg:block">
                      <span className="block font-semibold tabular-nums text-foreground">
                        {t.price}
                        <span className="text-[12.5px] font-normal text-muted-foreground">{priceSuffix(t)}</span>
                      </span>
                      <span className="block text-[13px] text-muted-foreground">{t.name}</span>
                    </span>
                  ))}
                  <span className="flex items-center gap-3">
                    <span className="text-right text-[13.5px] lg:hidden">
                      <span className="block text-muted-foreground">from</span>
                      <span className="font-semibold tabular-nums text-foreground">{s.tiers[0].price}</span>
                    </span>
                    <span className={cn("flex h-8 w-8 items-center justify-center rounded-full border transition-colors", on ? "border-foreground bg-foreground text-background" : "border-border text-foreground")}>
                      {on ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </span>
                </button>
                {/* Plan details stay in the HTML when collapsed so search engines read every plan */}
                <div id={`plans-${s.slug}`} className={cn(!on && "hidden")}>
                  <PlanDetails s={s} />
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────────────────────────
export default function Pricing() {
  const [seg, setSeg] = useState<SegmentId>("small");
  const [industry, setIndustry] = useState(INDUSTRY_SOLUTIONS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

  // Deep links: /pricing?for=enterprise&industry=legal (read after hydration)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const f = q.get("for");
    if (f && SEGMENTS.some((s) => s.id === f)) setSeg(f as SegmentId);
    const i = q.get("industry");
    if (i && INDUSTRY_SOLUTIONS.some((x) => x.id === i)) setIndustry(i);
  }, []);

  const chooseSegment = (s: SegmentId) => {
    setSeg(s);
    const q = new URLSearchParams(window.location.search);
    q.set("for", s);
    window.history.replaceState(null, "", `/pricing?${q.toString()}`);
  };

  const sol = INDUSTRY_SOLUTIONS.find((x) => x.id === industry)!;
  const allOffers = services.flatMap((s) => s.tiers.map((t) => ({ ...t, serviceName: s.name })));

  const schemas = [
    generateWebPageSchema({
      name: "Pricing — Cardinal Consulting",
      description: "Pricing for small businesses, mid-sized companies and enterprises: packages by business size and industry, plus every plan for web development, apps, branding, UX/UI, SEO, marketing, social media, AI automation, technical consulting and website care.",
      url: URL,
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: siteConfig.url },
      { name: "Pricing", url: URL },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "OfferCatalog",
      "@id": `${URL}#catalog`,
      name: "Cardinal Consulting Pricing",
      description: "Plans and pricing for every Cardinal Consulting service.",
      provider: { "@id": `${siteConfig.url}#organization` },
      numberOfItems: allOffers.length,
      itemListElement: allOffers.map((tier, i) => {
        const spec = priceSpecification(tier);
        return { "@type": "Offer", position: i + 1, name: `${tier.serviceName} — ${tier.name}`, description: tier.bestFor, ...(spec && { priceSpecification: spec }) };
      }),
    },
    faqSchema(URL, faqs.map((f) => ({ question: f.q, answer: f.a }))),
  ];

  return (
    <>
      <SEOHead
        title="Pricing for Small, Mid-Sized & Enterprise Businesses"
        description="Website, SEO, app and AI pricing by business size and industry. Packages from $3,500, every plan published, and a fixed price in writing before work begins."
        url={URL}
        schemas={schemas}
        keywords={["web design pricing houston", "website cost for small business", "SEO pricing", "enterprise web development pricing", "mobile app development cost", "AI automation pricing", "website maintenance pricing"]}
      />

      <div className="min-h-screen bg-background">
        <Header />
        <main id="main">
          {/* Hero: who are you? */}
          <section className="pb-14 pt-28 lg:pb-16 lg:pt-36">
            <Container>
              <nav aria-label="Breadcrumb" className="mb-8 text-[13px] text-muted-foreground">
                <Link to="/" className="hover:text-foreground">
                  Home
                </Link>
                <span className="mx-2 opacity-50">/</span>
                <span className="text-foreground" aria-current="page">
                  Pricing
                </span>
              </nav>
              <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                <h1 className="font-display text-[2.5rem] font-semibold leading-[1.04] tracking-tight text-foreground sm:text-[3.25rem] lg:col-span-7 xl:text-[3.75rem]">
                  <span className="mb-4 block text-[15px] font-medium tracking-normal text-primary">Pricing</span>
                  Priced for the size of your business
                </h1>
                <p className="text-[17px] leading-relaxed text-muted-foreground lg:col-span-5 lg:pb-2">
                  Choose what describes you. You'll see the packages businesses like yours start with, what they cost, and a package built for your industry. Every price is fixed in writing before work begins.
                </p>
              </div>
              <div ref={heroRef} className="mt-10 sm:mt-12">
                <p className="mb-4 text-[14px] font-semibold text-foreground">Which describes your business?</p>
                <SegmentTabs seg={seg} onChange={chooseSegment} />
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2.5 text-[14px] text-muted-foreground">
                {["Free consultation", "Fixed price in writing", "Month-to-month monthly plans", "Milestone payments over $5,000"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" strokeWidth={2.5} /> {t}
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* Packages for the chosen size */}
          <section aria-label="Packages by business size" className="border-y border-border bg-secondary py-16 lg:py-24">
            <Container>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={seg} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {SEGMENTS.map((s) => (
                    <SegmentPanel key={s.id} id={s.id} active={seg === s.id} />
                  ))}
                </motion.div>
              </AnimatePresence>
            </Container>
          </section>

          {/* By industry */}
          <section id="industries" className="scroll-mt-24 py-20 lg:py-28">
            <Container>
              <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
                <h2 className="font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-foreground md:text-[2.5rem] lg:col-span-7">Packages built for your industry</h2>
                <p className="text-[17px] leading-relaxed text-muted-foreground lg:col-span-5 lg:pt-2">Every industry has its own must-haves. Pick yours to see what it needs and the package we'd typically recommend for a business your size.</p>
              </div>
              <div className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative min-w-0">
                <div role="tablist" aria-label="Industry" className="-mx-6 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden">
                  {INDUSTRY_SOLUTIONS.map((x) => (
                    <button key={x.id} type="button" role="tab" aria-selected={industry === x.id} onClick={() => setIndustry(x.id)} className={cn("h-11 shrink-0 rounded-full border px-4 text-[14px] font-medium transition-colors lg:h-10", industry === x.id ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/40")}>
                      {x.name}
                    </button>
                  ))}
                </div>
                <div aria-hidden className="pointer-events-none absolute -right-6 top-0 h-10 w-12 bg-gradient-to-l from-background to-transparent lg:hidden" />
                </div>
                <div className="shrink-0">
                  <SegmentTabs seg={seg} onChange={chooseSegment} compact />
                </div>
              </div>
              <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <p className="text-[13px] font-semibold text-muted-foreground">{sol.name} websites usually need</p>
                  <ul className="mt-3 space-y-2.5">
                    {sol.needs.map((n) => (
                      <li key={n} className="flex gap-2.5 border-b border-border pb-2.5 text-[14.5px] text-foreground">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} /> {n}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="lg:col-span-9">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={`${industry}-${seg}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                      <IndustryCard p={sol.packages[seg]} href={sol.href} seg={seg} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </Container>
          </section>

          <div className="border-t border-border" />
          <PriceList />

          {/* How it works */}
          <section className="border-y border-border bg-secondary py-20 lg:py-24">
            <Container>
              <h2 className="font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-foreground md:text-[2.5rem]">How engagements work</h2>
              <ol className="mt-12 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((step, i) => (
                  <li key={step.title} className={cn("py-8 sm:pr-8", i > 0 && "border-t border-border sm:border-t-0", i % 2 === 1 && "sm:border-l sm:pl-8", i >= 2 && "sm:border-t lg:border-t-0", i === 2 && "lg:border-l lg:pl-8", i === 3 && "lg:pl-8")}>
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground text-[13px] font-semibold tabular-nums text-foreground">{i + 1}</span>
                      <step.icon className="h-4 w-4 text-muted-foreground" />
                    </span>
                    <h3 className="mt-5 text-[17px] font-semibold text-foreground">{step.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{step.body}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-6 grid gap-x-8 gap-y-6 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-3">
                {PROMISES.map((p) => (
                  <div key={p.title} className="flex gap-3.5">
                    <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-[15px] font-semibold text-foreground">{p.title}</p>
                      <p className="mt-0.5 text-[14px] leading-snug text-muted-foreground">{p.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Container>
          </section>

          {/* FAQ */}
          <section className="py-20 lg:py-28">
            <Container className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-foreground md:text-[2.5rem]">Pricing questions</h2>
                <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
                  Don't see your question? Call{" "}
                  <a href="tel:281-901-7016" className="font-semibold text-foreground underline-offset-4 hover:underline">
                    (281) 901-7016
                  </a>{" "}
                  or{" "}
                  <Link to={contactHref({ from: "/pricing" })} className="font-semibold text-foreground underline-offset-4 hover:underline">
                    send us a message
                  </Link>
                  . We reply within one business day.
                </p>
              </div>
              <div className="border-t border-border lg:col-span-8">
                {faqs.map((f, i) => {
                  const on = openFaq === i;
                  return (
                    <div key={f.q} className="border-b border-border">
                      <button type="button" aria-expanded={on} onClick={() => setOpenFaq(on ? null : i)} className="flex w-full items-start gap-6 py-6 text-left">
                        <span className="flex-1 text-[17px] font-semibold leading-snug text-foreground">{f.q}</span>
                        <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform", on && "rotate-180 text-primary")} />
                      </button>
                      {/* Answers stay in the HTML so search engines read every one */}
                      <div className={cn("max-w-2xl pb-6 pr-10 text-[15.5px] leading-relaxed text-muted-foreground", !on && "hidden")}>{f.a}</div>
                    </div>
                  );
                })}
              </div>
            </Container>
          </section>

          {/* CTA */}
          <section ref={ctaRef} className="border-t border-border bg-secondary py-20 lg:py-28">
            <Container className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
              <h2 className="font-display text-[2.2rem] sm:text-[2.4rem] font-semibold leading-[1.04] tracking-tight text-foreground md:text-[3.2rem] lg:col-span-7">Not sure where you fit? We'll tell you, for free.</h2>
              <div className="lg:col-span-5">
                <p className="max-w-md text-[17px] leading-relaxed text-muted-foreground">Tell us your goals and budget. We'll recommend the right package and send a written, fixed quote, with no obligation.</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link to={contactHref({ from: "/pricing" })} className="inline-flex h-12 items-center justify-center gap-2 rounded-[6px] bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-brand-700">
                    Get a recommendation <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/website-cost-calculator" className="inline-flex h-12 items-center justify-center gap-2 rounded-[6px] border border-border bg-background px-6 font-semibold text-foreground transition-colors hover:border-foreground/50">
                    <Calculator className="h-4 w-4" /> Estimate your website
                  </Link>
                </div>
                <a href="tel:281-901-7016" className="mt-3 inline-flex h-11 items-center gap-2 text-[15px] font-semibold text-foreground hover:text-primary">
                  <Phone className="h-4 w-4" /> (281) 901-7016
                </a>
              </div>
            </Container>
          </section>
        </main>
        <Footer showCta={false} />
        <MobileBar seg={seg} after={heroRef} before={ctaRef} />
      </div>
    </>
  );
}
