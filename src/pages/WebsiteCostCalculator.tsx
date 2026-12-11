import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Copy, Link2, Loader2, Minus, Pencil, Plus, Printer, ShieldCheck, Sparkles } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { siteConfig } from "@/lib/seo-config";
import { faqSchema, webPageSchema, HOUSTON_ENTITY, WEB_DESIGN_ENTITY } from "@/lib/site-schema";
import { submitLead } from "@/lib/leads";
import { cn } from "@/lib/utils";
import {
  BRAND_OPTIONS,
  BUDGETS,
  CONTENT_OPTIONS,
  DEFAULT_ANSWERS,
  FEATURES,
  GOALS,
  INDUSTRIES,
  INCLUDED,
  INDUSTRY_NOTES,
  PRICING,
  PROJECTS,
  TIMING,
  answersSummary,
  buildLabel,
  careTiers,
  decodeAnswers,
  encodeAnswers,
  estimate,
  featureList,
  low,
  money,
  pagesCost,
  recommended,
  seoTiers,
  unitPrice,
  type Answers,
  type Estimate,
  type Feature,
} from "@/lib/cost-estimator";

/**
 * Website cost calculator: visitors build their site from a base, and each page and feature adds a
 * clear amount. Live estimate, shareable link, printable summary, and a request form that sends the
 * itemized estimate to the admin lead pipeline. Every price lives in src/lib/cost-estimator.ts.
 */

const PATH = "/website-cost-calculator";
const URL = `${siteConfig.url}${PATH}`;
const TITLE = "Website Cost Calculator: Houston Web Design Pricing";
const DESCRIPTION =
  "Estimate what your website will cost in about two minutes. Start from $0, add pages and features, and see the price, timeline and monthly costs as you go.";

const STEPS = ["Project", "Business", "Scope", "Brand", "Timing"] as const;
const SUMMARY = STEPS.length;
const GROUPS = ["Content", "Sales & scheduling", "Connections", "Smart features", "Software"] as const;

const faqs = [
  {
    question: "How much does a website cost in Houston?",
    answer: `With Cardinal Consulting, a custom five-page website comes to about ${money(pagesCost(5) + PRICING.launch)} and a ten-page website about ${money(pagesCost(10) + PRICING.launch)}, including design, build and launch. Features such as online booking, an online store, integrations or an AI assistant each add a set amount. Every project gets a written scope and a fixed price before work begins.`,
  },
  {
    question: "Why do website prices vary so much?",
    answer:
      "Price follows scope: how many pages need to be planned, written and designed; whether the site has to take payments, bookings or logins; how many outside systems it connects to; and how much custom functionality is involved. Two sites that look similar can differ a lot in what happens behind the scenes.",
  },
  {
    question: "Is this calculator a quote?",
    answer:
      "It's an estimate built from our standard rates for each page and feature. Your fixed price comes in a written scope after a free consultation, once we understand your goals, content and integrations. The price you approve is the price you pay.",
  },
  {
    question: "What ongoing costs should I plan for?",
    answer: `Hosting setup is included at launch. Optional care plans for updates, backups, security and monitoring start at ${careTiers[0].price} per month, and ongoing SEO starts at ${seoTiers[0].price} per month. Neither is required.`,
  },
  {
    question: "How are payments structured?",
    answer: "Projects are typically billed 50% at kickoff and 50% at launch. For projects over $5,000 we can split payments by milestone instead.",
  },
  {
    question: "Can I launch in phases?",
    answer: "Yes. Many clients launch the core site first and add features such as booking, a store or a portal in a second phase. Build the full version here, then tell us what matters first.",
  },
  {
    question: "Can I share this estimate with my team?",
    answer: "Yes. Every estimate has its own link that reopens your exact answers, and you can print it or save it as a PDF.",
  },
];

const DRIVERS = [
  { t: "Number of pages", b: `Each page is planned, designed and built. The home page sets the design for the rest, so it costs the most; inner pages start at ${money(PRICING.pageBands[0].rate)} and get less expensive as the site grows.` },
  { t: "What the site has to do", b: "Payments, bookings, customer logins and integrations add engineering, testing and security work." },
  { t: "Content and branding", b: "Ready-to-use copy, photos and a logo shorten the project. Creating them is extra scope." },
  { t: "Custom functionality", b: "Dashboards, portals and internal tools are software, scoped together and priced by what they need to do." },
];

/** A dollar amount that counts smoothly to its new value. */
function Money({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => money(v));
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.45, ease: "easeOut" });
    return () => c.stop();
  }, [mv, value]);
  return <motion.span>{text}</motion.span>;
}

// ── Inputs ──────────────────────────────────────────────────────────────────────────────────────
function Box({ on, multi }: { on: boolean; multi?: boolean }) {
  return (
    <span className={cn("mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center border transition-colors", multi ? "rounded-[4px]" : "rounded-full", on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/25")}>
      {on && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}

function Choice({ on, onClick, label, hint, multi, price }: { on: boolean; onClick: () => void; label: string; hint?: string; multi?: boolean; price?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "flex w-full items-start gap-3 rounded-[6px] border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        on ? "border-primary bg-primary/[0.04] ring-1 ring-primary" : "border-border bg-background hover:border-foreground/30",
      )}
    >
      <Box on={on} multi={multi} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug text-foreground">{label}</span>
        {hint && <span className="mt-0.5 block text-[13.5px] leading-snug text-muted-foreground">{hint}</span>}
      </span>
      {price && <span className="shrink-0 pt-px text-[13.5px] font-semibold tabular-nums text-foreground">{price}</span>}
    </button>
  );
}

function FeatureCard({ f, value, onChange, recommended: rec, pages }: { f: Feature; value: number; onChange: (v: number) => void; recommended: boolean; pages: number }) {
  const on = value > 0;
  const each = unitPrice(f, pages);
  const price = f.levels ? `+${money(f.levels[0].price)} to ${money(f.levels[f.levels.length - 1].price)}` : f.unit ? `+${money(each)} each` : `+${money(each)}${f.from ? "+" : ""}`;
  return (
    <div className={cn("rounded-[6px] border transition-colors", on ? "border-primary bg-primary/[0.04] ring-1 ring-primary" : "border-border bg-background hover:border-foreground/30")}>
      <button type="button" aria-pressed={on} onClick={() => onChange(on ? 0 : 1)} className="flex w-full items-start gap-3 p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <Box on={on} multi />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[15px] font-semibold leading-snug text-foreground">{f.label}</span>
            {rec && !on && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">Recommended</span>}
          </span>
          <span className="mt-0.5 block text-[13.5px] leading-snug text-muted-foreground">{f.hint}</span>
        </span>
        <span className={cn("shrink-0 pt-px text-right text-[13px] font-semibold tabular-nums", on ? "text-primary" : "text-foreground")}>{on && f.levels ? `+${money(f.levels[Math.min(value, f.levels.length) - 1].price)}` : price}</span>
      </button>
      {on && f.levels && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-4 pl-[2.75rem]" role="radiogroup" aria-label={`${f.label} size`}>
          {f.levels.map((l, i) => (
            <button key={l.label} type="button" role="radio" aria-checked={value === i + 1} onClick={() => onChange(i + 1)} className={cn("rounded-[6px] border px-3 py-2 text-left text-[13px] transition-colors", value === i + 1 ? "border-foreground bg-foreground text-background" : "border-border bg-background text-foreground hover:border-foreground/40")}>
              <span className="block font-medium">{l.label}</span>
              <span className="block tabular-nums opacity-70">+{money(l.price)}</span>
            </button>
          ))}
        </div>
      )}
      {on && f.unit && (
        <div className="flex items-center gap-3 px-4 pb-4 pl-[2.75rem]">
          <button type="button" aria-label={`Fewer ${f.unit.plural}`} onClick={() => onChange(Math.max(0, value - 1))} className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-background hover:border-foreground/40">
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[7rem] text-center text-[14px] font-medium tabular-nums text-foreground">
            {value} {value === 1 ? f.unit.name : f.unit.plural}
          </span>
          <button type="button" aria-label={`More ${f.unit.plural}`} disabled={value >= f.unit.max} onClick={() => onChange(Math.min(f.unit!.max, value + 1))} className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-background hover:border-foreground/40 disabled:opacity-40">
            <Plus className="h-3.5 w-3.5" />
          </button>
          <span className="ml-auto text-[13px] font-semibold tabular-nums text-primary">+{money(each * value)}</span>
        </div>
      )}
    </div>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        on ? "border-foreground bg-foreground text-background" : "border-border bg-background text-foreground hover:border-foreground/40",
      )}
    >
      {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      {children}
    </button>
  );
}

function Question({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="border-t border-border pt-7 first:border-t-0 first:pt-0">
      <legend className="font-display text-[19px] font-semibold leading-snug text-foreground">{title}</legend>
      {hint && <p className="mt-1 text-[14px] leading-snug text-muted-foreground">{hint}</p>}
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function PagesSlider({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const pct = (value / 60) * 100;
  const hint =
    value === 0 ? "Drag the slider or use + to choose" : value === 1 ? "A single landing page" : value <= 5 ? "Home, services, about and contact" : value <= 10 ? "A page for each main service" : value <= 30 ? "A page per service, location or product line" : "Large catalogs, many locations or deep content";
  const next = value < 10 ? PRICING.pageBands[0].rate : value < 30 ? PRICING.pageBands[1].rate : PRICING.pageBands[2].rate;
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p className="font-display text-[34px] font-semibold leading-none tabular-nums text-foreground">
          {value === 60 ? "60+" : value}
          <span className="ml-2 text-[15px] font-normal text-muted-foreground">{value === 1 ? "page" : "pages"}</span>
        </p>
        <div className="flex items-center gap-1.5">
          <button type="button" aria-label="Fewer pages" onClick={() => onChange(Math.max(0, value - 1))} className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border hover:border-foreground/40">
            <Minus className="h-4 w-4" />
          </button>
          <button type="button" aria-label="More pages" onClick={() => onChange(Math.min(60, value + 1))} className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border hover:border-foreground/40">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="mt-2 text-[14px] text-muted-foreground">
        {hint}.{" "}
        {value > 0 ? (
          <span className="font-medium text-foreground">
            Pages: {money(pagesCost(value))}. Next page +{money(next)}.
          </span>
        ) : (
          <span className="font-medium text-foreground">Home page and design {money(PRICING.homePage)}, then {money(PRICING.pageBands[0].rate)} per page.</span>
        )}
      </p>
      <div className="relative mt-5">
        <input
          type="range"
          min={0}
          max={60}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Number of pages"
          className="calc-range h-2 w-full cursor-pointer appearance-none rounded-full bg-transparent"
          style={{ background: `linear-gradient(to right, hsl(var(--primary)) ${pct}%, hsl(var(--border)) ${pct}%)` }}
        />
        <div aria-hidden className="relative mt-2 h-8 text-[12px] text-muted-foreground">
          {[
            [10, `${money(PRICING.pageBands[1].rate)}/page after 10`],
            [30, `${money(PRICING.pageBands[2].rate)}/page after 30`],
          ].map(([n, l]) => (
            <span key={n} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${((n as number) / 60) * 100}%` }}>
              <span className="mx-auto mb-1 block h-1.5 w-px bg-foreground/30" />
              {l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Estimate panel ──────────────────────────────────────────────────────────────────────────────
function EstimatePanel({ e, onFinish, onCopy, copied, summary }: { e: Estimate; onFinish: () => void; onCopy: () => void; copied: boolean; summary: boolean }) {
  const oneTimeLines = e.lines.filter((l) => !l.monthly);
  return (
    <div className="overflow-hidden rounded-[8px] border border-border bg-background shadow-[0_1px_2px_rgba(15,23,42,0.05),0_24px_48px_-28px_rgba(15,23,42,0.25)]">
      <div className="h-1 bg-primary" />
      <div className="p-6">
        <p className="text-[13px] font-semibold text-muted-foreground">Estimated investment</p>
        <p className="mt-2 font-display text-[42px] font-semibold leading-none tracking-tight tabular-nums text-foreground">
          <Money value={e.oneTime} />
          {e.openEnded && "+"}
        </p>
        {e.oneTime > 0 && (
          <p className="mt-2 text-[13.5px] text-muted-foreground">
            Typical range {money(e.oneTime)} to {money(e.high)}
          </p>
        )}
        {e.monthly > 0 && (
          <p className="mt-1 text-[15px] text-foreground">
            + <Money value={e.monthly} /> <span className="text-muted-foreground">per month</span>
          </p>
        )}
        <p className="mt-3 flex items-center gap-2 text-[14px] text-muted-foreground">
          <Clock className="h-4 w-4" /> {e.timeline}
        </p>

        <div className="mt-5 border-t border-border pt-4">
          <p className="text-[13px] font-semibold text-foreground">Your build</p>
          {oneTimeLines.length === 0 && <p className="mt-2 text-[13.5px] leading-snug text-muted-foreground">Nothing added yet. Choose your pages in the Scope step and the estimate will build as you go.</p>}
          <ul className="mt-2 space-y-1.5">
            <AnimatePresence initial={false}>
              {oneTimeLines.map((l) => (
                <motion.li key={l.name} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="flex justify-between gap-3 overflow-hidden text-[13.5px]">
                  <span className="min-w-0 text-muted-foreground">
                    {l.name}
                    {l.qty > 1 && <span className="tabular-nums"> × {l.qty}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums text-foreground">{money(l.total)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-foreground">Estimate detail</span>
            <span className="tabular-nums text-muted-foreground">{Math.round(e.confidence * 7)} of 7 answered</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
            <motion.div className="h-full rounded-full bg-foreground" animate={{ width: `${Math.max(8, e.confidence * 100)}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>

        {!summary && (
          <button type="button" onClick={onFinish} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-ink font-semibold text-ink-foreground transition-colors hover:bg-primary">
            See full estimate <ArrowRight className="h-4 w-4" />
          </button>
        )}
        <button type="button" onClick={onCopy} className={cn("flex h-11 w-full items-center justify-center gap-2 rounded-[6px] border border-border text-[14px] font-medium text-foreground transition-colors hover:border-foreground/40", summary ? "mt-6" : "mt-2.5")}>
          {copied ? <Check className="h-4 w-4 text-primary" /> : <Link2 className="h-4 w-4" />} {copied ? "Link copied" : "Copy link to this estimate"}
        </button>
        <p className="mt-4 flex gap-2 text-[12.5px] leading-snug text-muted-foreground">
          <ShieldCheck className="mt-px h-4 w-4 shrink-0" /> An estimate from our standard rates. Your fixed price comes in writing after a free consultation.
        </p>
      </div>
    </div>
  );
}

// ── Request form ────────────────────────────────────────────────────────────────────────────────
function RequestForm({ a, e }: { a: Answers; e: Estimate }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [contact, setContact] = useState("email");

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    setState("sending");
    const notes = get("notes");
    try {
      await submitLead({
        "form-name": "cost-calculator",
        "bot-field": get("bot-field"),
        name: get("name"),
        email: get("email"),
        phone: get("phone"),
        company: get("company") || a.url,
        preferred_contact: contact,
        service: "web-development",
        plan: buildLabel(a),
        quote_items: JSON.stringify(e.lines.map(({ monthly: _m, ...l }) => l)),
        quote_total: String(e.oneTime),
        needs: featureList(a),
        timeline: `${TIMING.find((t) => t.id === a.timing)?.label ?? "Not answered"}${a.rush ? " (rush delivery)" : ""}`,
        budget: BUDGETS.find((b) => b.id === a.budget)?.label ?? "",
        expedited: a.rush || a.timing === "asap" ? "Yes" : "No",
        message: `${answersSummary(a, e)}\nEstimate link: ${URL}?${encodeAnswers(a)}${notes ? `\n\nTheir notes:\n${notes}` : ""}`,
        source_page: PATH,
      });
      setState("sent");
    } catch {
      setState("error");
    }
  };

  if (state === "sent")
    return (
      <div className="rounded-[8px] border border-border bg-background p-6 lg:p-7">
        <CheckCircle2 className="h-8 w-8 text-primary" />
        <p className="mt-4 font-display text-[22px] font-semibold leading-tight text-foreground">Estimate sent</p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">We've received your answers and your {money(e.oneTime)} estimate. Someone from our team will reply within one business day to set up a free consultation.</p>
        <ol className="mt-5 space-y-3 border-t border-border pt-5 text-[14px]">
          {["We review your answers and any current site", "A 30-minute consultation to confirm goals and scope", "A written plan and a fixed price to approve"].map((s, i) => (
            <li key={s} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-[12px] font-semibold tabular-nums text-foreground">{i + 1}</span>
              <span className="pt-0.5 text-muted-foreground">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    );

  const field = "mt-1.5 h-11 w-full rounded-[6px] border border-input bg-background px-3 text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  return (
    <form onSubmit={onSubmit} className="rounded-[8px] border border-border bg-background p-6 lg:p-7">
      <p className="font-display text-[22px] font-semibold leading-tight text-foreground">Get this estimate in writing</p>
      <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">We'll review your answers and reply within one business day with next steps and a time for a free consultation.</p>
      <input type="hidden" name="form-name" value="cost-calculator" />
      <p className="hidden">
        <label>
          Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="mt-5 grid gap-4">
        <label className="block text-[13.5px] font-medium text-foreground">
          Full name
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="block text-[13.5px] font-medium text-foreground">
          Work email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <label className="block text-[13.5px] font-medium text-foreground">
            Phone <span className="font-normal text-muted-foreground">(optional)</span>
            <input name="phone" type="tel" autoComplete="tel" className={field} />
          </label>
          <label className="block text-[13.5px] font-medium text-foreground">
            Company <span className="font-normal text-muted-foreground">(optional)</span>
            <input name="company" autoComplete="organization" className={field} />
          </label>
        </div>
        <div>
          <p className="text-[13.5px] font-medium text-foreground">Best way to reach you</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {[
              ["email", "Email"],
              ["phone", "Phone call"],
            ].map(([id, l]) => (
              <button key={id} type="button" aria-pressed={contact === id} onClick={() => setContact(id)} className={cn("h-10 rounded-[6px] border text-[14px] font-medium transition-colors", contact === id ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/40")}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <label className="block text-[13.5px] font-medium text-foreground">
          Anything else we should know? <span className="font-normal text-muted-foreground">(optional)</span>
          <textarea name="notes" rows={3} className={cn(field, "h-auto py-2.5")} placeholder="Deadlines, sites you like, systems you use" />
        </label>
      </div>
      {state === "error" && (
        <p role="alert" className="mt-4 text-[14px] text-destructive">
          Your estimate didn't send. Check your connection and try again, or call{" "}
          <a href="tel:281-901-7016" className="font-semibold underline">
            (281) 901-7016
          </a>
          .
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-primary font-semibold text-primary-foreground transition-colors hover:bg-brand-700 disabled:opacity-70">
        {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {state === "sending" ? "Sending" : "Send my estimate"}
      </button>
      <p className="mt-3 text-[12.5px] leading-snug text-muted-foreground">
        Your answers are sent with your request. We use them only to reply to you. See our{" "}
        <Link to="/privacy-policy" className="underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}

// ── Summary ─────────────────────────────────────────────────────────────────────────────────────
function Summary({ a, e, edit, onCopy, copied }: { a: Answers; e: Estimate; edit: (step: number) => void; onCopy: () => void; copied: boolean }) {
  const label = <T extends readonly { id: string; label: string }[]>(list: T, id: string | null) => list.find((x) => x.id === id)?.label;
  const industryNotes = a.industry ? INDUSTRY_NOTES[a.industry] : undefined;
  const answers: [string, string, number][] = [
    ["Project", `${label(PROJECTS, a.project) ?? "Not answered"}${a.url ? `, ${a.url}` : ""}`, 0],
    ["Industry", label(INDUSTRIES, a.industry) ?? "Not answered", 1],
    ["Goals", a.goals.map((g) => label(GOALS, g)).join(", ") || "Not answered", 1],
    ["Pages", a.pages ? String(a.pages) : "Not chosen", 2],
    ["Features", featureList(a) || "None selected", 2],
    ["Brand", label(BRAND_OPTIONS, a.brand) ?? "Not answered", 3],
    ["Content", label(CONTENT_OPTIONS, a.content) ?? "Not answered", 3],
    ["Launch", `${label(TIMING, a.timing) ?? "Not answered"}${a.rush ? ", rush delivery" : ""}`, 4],
    ["Budget", label(BUDGETS, a.budget) ?? "Not answered", 4],
  ];
  const btn = "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[6px] border border-border px-3.5 text-[14px] font-medium hover:border-foreground/40";
  return (
    <div className="space-y-10">
      <div>
        <p className="text-[14px] font-semibold text-primary">Your estimate</p>
        <p className="mt-1 font-display text-[40px] font-semibold leading-none tracking-tight tabular-nums text-foreground sm:text-[48px]">
          {money(e.oneTime)}
          {e.openEnded && "+"}
        </p>
        <p className="mt-3 text-[15px] text-muted-foreground">
          Typical range {money(e.oneTime)} to {money(e.high)}
          {e.monthly > 0 && <>, plus {money(e.monthly)} per month</>}. {e.timeline}.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={() => edit(2)} className={btn}>
            <Pencil className="h-4 w-4" /> Edit your build
          </button>
          <button type="button" onClick={onCopy} className={btn}>
            {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />} {copied ? "Link copied" : "Share link"}
          </button>
          <button type="button" onClick={() => window.print()} className={btn}>
            <Printer className="h-4 w-4" /> Save PDF
          </button>
        </div>
      </div>

      {/* Breakdown */}
      <div className="overflow-hidden rounded-[8px] border border-border">
        <table className="w-full text-[15px]">
          <caption className="sr-only">Estimate breakdown</caption>
          <thead>
            <tr className="border-b border-border bg-secondary text-left text-[13px] text-muted-foreground">
              <th className="px-4 py-3 font-semibold sm:px-5">Item</th>
              <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">Rate</th>
              <th className="px-4 py-3 text-right font-semibold sm:px-5">Amount</th>
            </tr>
          </thead>
          <tbody>
            {e.lines.map((l) => (
              <tr key={l.name} className="border-b border-border last:border-0">
                <td className="px-4 py-3.5 text-foreground sm:px-5">
                  {l.name}
                  {l.qty > 1 && <span className="text-muted-foreground sm:hidden"> × {l.qty}</span>}
                </td>
                <td className="hidden px-4 py-3.5 text-right tabular-nums text-muted-foreground sm:table-cell">{l.qty > 1 ? `${l.qty} × ${money(l.price)}` : l.unit === "per month" ? "Monthly" : ""}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-foreground sm:px-5">
                  {money(l.total)}
                  {l.from && "+"}
                  {l.monthly && <span className="text-muted-foreground"> /mo</span>}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-border bg-secondary/60">
            <tr>
              <td className="px-4 py-3.5 font-semibold text-foreground sm:px-5">One-time total</td>
              <td className="hidden sm:table-cell" />
              <td className="px-4 py-3.5 text-right font-display text-[20px] font-semibold tabular-nums text-foreground sm:px-5">
                {money(e.oneTime)}
                {e.openEnded && "+"}
              </td>
            </tr>
            {e.monthly > 0 && (
              <tr>
                <td className="px-4 pb-3.5 text-muted-foreground sm:px-5">Monthly</td>
                <td className="hidden sm:table-cell" />
                <td className="px-4 pb-3.5 text-right font-semibold tabular-nums text-foreground sm:px-5">{money(e.monthly)} /mo</td>
              </tr>
            )}
          </tfoot>
        </table>
      </div>

      {e.notes.length > 0 && (
        <div className={cn("rounded-[8px] border p-5", e.overBudget ? "border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10" : "border-border bg-secondary/60")}>
          <p className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" /> Good to know
          </p>
          <ul className="mt-2 space-y-1.5 text-[14.5px] leading-relaxed text-muted-foreground">
            {e.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="text-[16px] font-semibold text-foreground">Included in every website</h3>
          <ul className="mt-3 space-y-2">
            {INCLUDED.map((f) => (
              <li key={f} className="flex gap-2.5 text-[15px] leading-snug text-muted-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {f}
              </li>
            ))}
          </ul>
        </div>
        {industryNotes && (
          <div>
            <h3 className="text-[16px] font-semibold text-foreground">What {label(INDUSTRIES, a.industry)?.toLowerCase()} websites usually include</h3>
            <ul className="mt-3 space-y-2">
              {industryNotes.map((n) => (
                <li key={n} className="flex gap-2.5 text-[15px] leading-snug text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground/50" /> {n}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Answers */}
      <div>
        <h3 className="text-[16px] font-semibold text-foreground">Your answers</h3>
        <dl className="mt-3 divide-y divide-border border-y border-border">
          {answers.map(([k, v, step]) => (
            <div key={k} className="grid grid-cols-[90px_1fr_auto] items-start gap-4 py-3 text-[14.5px] sm:grid-cols-[110px_1fr_auto]">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-foreground">{v}</dd>
              <button type="button" onClick={() => edit(step)} className="text-[13px] font-semibold text-primary hover:underline print:hidden" aria-label={`Edit ${k.toLowerCase()}`}>
                Edit
              </button>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────────────────────────
export default function WebsiteCostCalculator() {
  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS);
  const [step, setStep] = useState(0);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [barVisible, setBarVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const restored = useRef(false);

  const e = useMemo(() => estimate(a), [a]);
  const rec = useMemo(() => recommended(a), [a]);
  const set = useCallback(<K extends keyof Answers>(k: K, v: Answers[K]) => setA((x) => ({ ...x, [k]: v })), []);
  const setFeature = (id: string, v: number) => setA((x) => ({ ...x, features: { ...x.features, [id]: v } }));
  const toggleGoal = (id: Answers["goals"][number]) => setA((x) => ({ ...x, goals: x.goals.includes(id) ? x.goals.filter((y) => y !== id) : [...x.goals, id] }));

  // Reopen a shared estimate (after hydration, so the pre-rendered page stays identical)
  useEffect(() => {
    const saved = decodeAnswers(window.location.search);
    if (saved) {
      setA(saved);
      setStep(SUMMARY);
    }
    restored.current = true;
  }, []);

  // Keep the address bar in sync so the estimate can be bookmarked or shared
  useEffect(() => {
    if (!restored.current) return;
    const touched = JSON.stringify(a) !== JSON.stringify(DEFAULT_ANSWERS);
    window.history.replaceState(null, "", touched ? `${PATH}?${encodeAnswers(a)}` : PATH);
  }, [a]);

  // Show the mobile estimate bar while the calculator is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([en]) => setBarVisible(en.isIntersecting), { rootMargin: "-120px 0px -80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (n: number) => {
    setStep(n);
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80 || top > window.innerHeight * 0.6) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const copyLink = async () => {
    const link = `${URL}?${encodeAnswers(a)}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      window.prompt("Copy this link to your estimate", link);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const schemas = [
    {
      ...webPageSchema({ url: URL, name: TITLE, description: DESCRIPTION }),
      about: [WEB_DESIGN_ENTITY, HOUSTON_ENTITY],
      breadcrumb: { "@id": `${URL}#breadcrumb` },
      mainEntity: { "@id": `${URL}#calculator` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${URL}#calculator`,
      name: "Website Cost Calculator",
      url: URL,
      description: DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (web browser)",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      provider: { "@id": `${siteConfig.url}#organization` },
      areaServed: HOUSTON_ENTITY,
    },
    faqSchema(URL, faqs),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Pricing", item: `${siteConfig.url}/pricing` },
        { "@type": "ListItem", position: 3, name: "Website Cost Calculator", item: URL },
      ],
    },
  ];

  const summary = step === SUMMARY;
  const industryLabel = INDUSTRIES.find((x) => x.id === a.industry)?.label;
  const rushFee = Math.round((e.build * PRICING.rushRate) / 50) * 50;

  const body = [
    // 0 Project
    <div key="p" className="space-y-7">
      <Question title="What are you planning?">
        <div className="grid gap-3 sm:grid-cols-2">
          {PROJECTS.map((p) => (
            <Choice key={p.id} on={a.project === p.id} onClick={() => set("project", p.id)} label={p.label} hint={p.hint} />
          ))}
        </div>
      </Question>
      {a.project === "redesign" && (
        <Question title="Your current website" hint="Optional. We'll look at it before we talk.">
          <input value={a.url} onChange={(ev) => set("url", ev.target.value.slice(0, 200))} placeholder="yourcompany.com" inputMode="url" aria-label="Your current website" className="h-11 w-full max-w-md rounded-[6px] border border-input bg-background px-3 text-[15px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
        </Question>
      )}
    </div>,
    // 1 Business
    <div key="b" className="space-y-7">
      <Question title="What's your industry?" hint="We'll point out the features businesses like yours often add.">
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((x) => (
            <Pill key={x.id} on={a.industry === x.id} onClick={() => set("industry", a.industry === x.id ? null : x.id)}>
              {x.label}
            </Pill>
          ))}
        </div>
      </Question>
      <Question title="What should the website do for you?" hint="Choose any.">
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Pill key={g.id} on={a.goals.includes(g.id)} onClick={() => toggleGoal(g.id)}>
              {g.label}
            </Pill>
          ))}
        </div>
      </Question>
    </div>,
    // 2 Scope
    <div key="s" className="space-y-7">
      <Question title="About how many pages?" hint="Count each service, location or product line that needs its own page.">
        <PagesSlider value={a.pages} onChange={(n) => set("pages", n)} />
      </Question>
      <Question
        title="Add what your site needs to do"
        hint={
          <>
            Every site already includes lead forms, click-to-call, Google Maps, analytics and an SEO foundation. Add features one at a time and watch the estimate update.
            {rec.size > 0 && <> Features marked Recommended are common {industryLabel ? `for ${industryLabel.toLowerCase()}` : "for your goals"}; nothing is added until you choose it.</>}
          </>
        }
      >
        <div className="space-y-6">
          {GROUPS.map((g) => (
            <div key={g}>
              <p className="mb-2.5 text-[13px] font-semibold text-muted-foreground">{g}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {FEATURES.filter((f) => f.group === g).map((f) => (
                  <FeatureCard key={f.id} f={f} value={a.features[f.id] ?? 0} onChange={(v) => setFeature(f.id, v)} recommended={rec.has(f.id)} pages={a.pages} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Question>
    </div>,
    // 3 Brand & content
    <div key="c" className="space-y-7">
      <Question title="Where is your brand today?">
        <div className="grid gap-3 sm:grid-cols-2">
          {BRAND_OPTIONS.map((b) => (
            <Choice key={b.id} on={a.brand === b.id} onClick={() => set("brand", b.id)} label={b.label} hint={b.hint} price={b.price ? `+${money(b.price)}` : "Included"} />
          ))}
        </div>
      </Question>
      <Question title="Who's writing the content?" hint="Copy for each page, plus photos of your team, work or products.">
        <div className="grid gap-3 sm:grid-cols-3">
          {CONTENT_OPTIONS.map((c) => (
            <Choice key={c.id} on={a.content === c.id} onClick={() => set("content", c.id)} label={c.label} hint={c.perPage ? `${c.hint}. ${money(c.perPage)} per page` : c.hint} price={c.perPage ? `+${money(c.perPage * a.pages)}` : "Included"} />
          ))}
        </div>
      </Question>
    </div>,
    // 4 Timing & support
    <div key="t" className="space-y-7">
      <Question title="When do you want to launch?">
        <div className="flex flex-wrap gap-2">
          {TIMING.map((t) => (
            <Pill key={t.id} on={a.timing === t.id} onClick={() => set("timing", t.id)}>
              {t.label}
            </Pill>
          ))}
        </div>
        <div className="mt-4 max-w-xl">
          <Choice multi on={a.rush} onClick={() => set("rush", !a.rush)} label="Add rush delivery" hint={`About a third faster. ${Math.round(PRICING.rushRate * 100)}% of the build.`} price={`+${money(rushFee)}`} />
        </div>
      </Question>
      <Question title="What budget are you working with?" hint="Optional. It helps us suggest the right starting point.">
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => (
            <Pill key={b.id} on={a.budget === b.id} onClick={() => set("budget", a.budget === b.id ? null : b.id)}>
              {b.label}
            </Pill>
          ))}
        </div>
      </Question>
      <Question title="Help after launch?" hint="Optional. Neither is required.">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-2.5 text-[14px] font-semibold text-foreground">SEO to rank on Google</p>
            <div className="space-y-2">
              <Choice on={a.seo === null} onClick={() => set("seo", null)} label="Not now" hint="Your site still launches SEO-ready" />
              {seoTiers.slice(0, 2).map((t, i) => (
                <Choice key={t.name} on={a.seo === i} onClick={() => set("seo", i)} label={t.name} price={`${money(low(t))}/mo`} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2.5 text-[14px] font-semibold text-foreground">Care plan: updates, backups, security</p>
            <div className="space-y-2">
              <Choice on={a.care === null} onClick={() => set("care", null)} label="Not now" hint="Post-launch support is included either way" />
              {careTiers.slice(0, 2).map((t, i) => (
                <Choice key={t.name} on={a.care === i} onClick={() => set("care", i)} label={t.name} price={`${money(low(t))}/mo`} />
              ))}
            </div>
          </div>
        </div>
      </Question>
    </div>,
  ];

  return (
    <>
      <SEOHead
        title={TITLE}
        description={DESCRIPTION}
        url={URL}
        keywords={["website cost calculator", "how much does a website cost in Houston", "website design cost Houston", "web design pricing Houston", "website price estimate", "small business website cost"]}
        schemas={schemas}
      />
      <div className="calc-root min-h-screen bg-background">
        <Header />
        <main id="main">
          {/* Intro */}
          <section className="pb-12 pt-28 lg:pb-14 lg:pt-36 print:pt-0">
            <Container>
              <nav aria-label="Breadcrumb" className="mb-8 text-[13px] text-muted-foreground print:hidden">
                <Link to="/" className="hover:text-foreground">
                  Home
                </Link>
                <span className="mx-2 opacity-50">/</span>
                <Link to="/pricing" className="hover:text-foreground">
                  Pricing
                </Link>
                <span className="mx-2 opacity-50">/</span>
                <span className="text-foreground" aria-current="page">
                  Website cost calculator
                </span>
              </nav>
              <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <h1 className="font-display text-[2.5rem] font-semibold leading-[1.04] tracking-tight text-foreground sm:text-[3.25rem] xl:text-[3.75rem]">
                    <span className="mb-4 block text-[15px] font-medium tracking-normal text-primary">Website cost calculator</span>
                    What will your website cost?
                  </h1>
                </div>
                <p className="text-[17px] leading-relaxed text-muted-foreground lg:col-span-5 lg:pb-2">
                  Start from $0 and build your site the way you'd scope it with us: choose your pages, then add the features you need. Every price is shown up front. No email needed.
                </p>
              </div>
              <dl className="mt-10 grid border-y border-border sm:grid-cols-3 print:hidden">
                {[
                  ["About 2 minutes", "Five short steps"],
                  ["Every price shown", "See what each page and feature adds"],
                  ["Shareable", "A link and a PDF for your team"],
                ].map(([t, d], i) => (
                  <div key={t} className={cn("py-5", i > 0 && "border-t border-border sm:border-l sm:border-t-0 sm:pl-8")}>
                    <dt className="text-[15px] font-semibold text-foreground">{t}</dt>
                    <dd className="mt-0.5 text-[14px] text-muted-foreground">{d}</dd>
                  </div>
                ))}
              </dl>
            </Container>
          </section>

          {/* Calculator */}
          <section ref={sectionRef} aria-label="Website cost calculator" className="border-y border-border bg-secondary pb-28 pt-10 lg:py-14 print:border-0 print:bg-transparent print:py-0">
            <Container className="grid items-start gap-8 lg:grid-cols-12">
              <div ref={cardRef} className="scroll-mt-24 lg:col-span-8">
                <div className="overflow-hidden rounded-[8px] border border-border bg-background print:border-0">
                  {/* Steps */}
                  <div className="border-b border-border print:hidden">
                    <ol className="flex overflow-x-auto px-2 [scrollbar-width:none] sm:px-4">
                      {[...STEPS, "Estimate"].map((s, i) => {
                        const on = step === i;
                        const done = i < step;
                        return (
                          <li key={s} className="shrink-0">
                            <button type="button" onClick={() => go(i)} aria-current={on ? "step" : undefined} className={cn("relative flex h-14 items-center gap-2 px-3 text-[14px] font-medium transition-colors sm:px-4", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                              <span className={cn("flex h-6 w-6 items-center justify-center rounded-full border text-[12px] font-semibold tabular-nums", on ? "border-foreground bg-foreground text-background" : done ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                              </span>
                              <span className={cn(!on && "hidden md:inline")}>{s}</span>
                              {on && <motion.span layoutId="calc-step" className="absolute inset-x-2 bottom-0 h-[2px] bg-foreground" />}
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  <div className="p-5 sm:p-8">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                        {summary ? <Summary a={a} e={e} edit={go} onCopy={copyLink} copied={copied} /> : body[step]}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {!summary && (
                    <div className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-8">
                      <button type="button" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0} className="inline-flex h-11 items-center gap-2 rounded-[6px] px-3 text-[15px] font-medium text-foreground transition-colors hover:bg-secondary disabled:invisible">
                        <ArrowLeft className="h-4 w-4" /> Back
                      </button>
                      <p className="hidden text-[13px] text-muted-foreground sm:block">
                        Step {step + 1} of {STEPS.length}
                      </p>
                      <button type="button" onClick={() => go(step + 1)} className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-ink px-5 text-[15px] font-semibold text-ink-foreground transition-colors hover:bg-primary">
                        {step === STEPS.length - 1 ? "See my estimate" : "Continue"} <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <aside aria-live="polite" className="space-y-4 lg:sticky lg:top-24 lg:col-span-4 print:hidden">
                <div className="hidden lg:block">
                  <EstimatePanel e={e} onFinish={() => go(SUMMARY)} onCopy={copyLink} copied={copied} summary={summary} />
                </div>
                {summary && <RequestForm a={a} e={e} />}
              </aside>
            </Container>
          </section>

          {/* What drives cost */}
          <section className="py-20 lg:py-28 print:hidden">
            <Container>
              <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
                <h2 className="font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-foreground md:text-[2.5rem] lg:col-span-7">What drives the cost of a website</h2>
                <p className="text-[17px] leading-relaxed text-muted-foreground lg:col-span-5 lg:pt-2">
                  Most of a website's price comes from four things. Knowing them makes any quote, ours or anyone else's, easier to compare.{" "}
                  <Link to="/blog/how-much-does-a-website-cost-houston" className="font-semibold text-primary underline-offset-4 hover:underline">
                    Read the Houston website cost guide
                  </Link>
                  .
                </p>
              </div>
              <ul className="mt-12 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
                {DRIVERS.map((x, i) => (
                  <li key={x.t} className={cn("py-8 lg:pr-8", i > 0 && "border-t border-border sm:border-t-0", i % 2 === 1 && "sm:border-l sm:pl-8", i >= 2 && "sm:border-t lg:border-t-0", i === 2 && "lg:border-l lg:pl-8", i === 3 && "lg:pl-8")}>
                    <h3 className="text-[17px] font-semibold text-foreground">{x.t}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{x.b}</p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* FAQ */}
          <section className="border-t border-border bg-secondary py-20 lg:py-28 print:hidden">
            <Container className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-foreground md:text-[2.5rem]">Website cost questions</h2>
                <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
                  Looking for a Houston web design company?{" "}
                  <Link to="/houston-web-design" className="font-semibold text-foreground underline-offset-4 hover:underline">
                    See how we design websites for Houston businesses
                  </Link>
                  .
                </p>
              </div>
              <div className="border-t border-border lg:col-span-8">
                {faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.question} className="border-b border-border">
                      <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)} className="flex w-full items-start gap-6 py-6 text-left">
                        <span className="flex-1 text-[17px] font-semibold leading-snug text-foreground">{f.question}</span>
                        {open ? <Minus className="mt-1 h-5 w-5 shrink-0 text-primary" /> : <Plus className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />}
                      </button>
                      {/* Answers stay in the HTML so search engines read every one */}
                      <div className={cn("max-w-2xl pb-6 pr-10 text-[15.5px] leading-relaxed text-muted-foreground", !open && "hidden")}>{f.answer}</div>
                    </div>
                  );
                })}
              </div>
            </Container>
          </section>
        </main>
        <Footer />

        {/* Mobile: the estimate stays in reach while answering */}
        <AnimatePresence>
          {barVisible && !summary && (
            <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ duration: 0.25 }} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden print:hidden">
              <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] text-muted-foreground">Estimated investment</p>
                  <p className="font-display text-[20px] font-semibold leading-tight tabular-nums text-foreground">
                    <Money value={e.oneTime} />
                    {e.openEnded && "+"}
                    {e.monthly > 0 && <span className="ml-1.5 text-[13px] font-normal text-muted-foreground">+ {money(e.monthly)}/mo</span>}
                  </p>
                </div>
                <button type="button" onClick={() => go(SUMMARY)} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[6px] bg-ink px-4 text-[14px] font-semibold text-ink-foreground">
                  Estimate <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
