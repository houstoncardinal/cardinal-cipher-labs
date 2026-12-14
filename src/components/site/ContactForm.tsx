import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { services } from "@/lib/services-catalog";
import { isMonthly, MONTHLY_BUDGETS, NEEDS, ONE_TIME_BUDGETS, PROMPTS, TIMELINES } from "@/lib/contact-options";
import { trackEvent } from "@/lib/analytics";
import { getAttribution } from "@/lib/contact-intent";
import { submitLead } from "@/lib/leads";
import {
  adoptQuote, clearQuote, decodeQuote, needsForQuote, quoteEstimate, quoteJson, quoteSummary, resolveQuote, serviceWithMenu, storedQuoteService,
  usd, useQuoteItems, type QuoteMap, type ResolvedQuote,
} from "@/lib/quote-store";
import type { ServiceDefinition } from "@/lib/services-catalog";

/** The visitor's itemized quote, editable right in the form. */
function QuoteBox({ service, q, items, onChange }: { service: ServiceDefinition; q: ResolvedQuote; items: QuoteMap; onChange: (next: QuoteMap) => void }) {
  const set = (id: string, qty: number) => {
    const next = { ...items };
    if (qty <= 0) delete next[id];
    else next[id] = Math.min(qty, 99);
    onChange(next);
  };
  return (
    <div className="overflow-hidden border border-foreground/15 bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ShoppingBag className="h-4 w-4 text-primary" /> Your {service.name.toLowerCase()} quote
          <span className="font-normal text-muted-foreground">
            · {q.pieces} {q.pieces === 1 ? "piece" : "pieces"}
          </span>
        </p>
        <Link to={`${service.path}#prices`} className="shrink-0 text-xs font-semibold text-primary hover:underline">
          + Add pieces
        </Link>
      </div>
      <ul className="divide-y divide-border">
        <AnimatePresence initial={false}>
          {q.lines.map(({ item, qty, line }) => (
            <motion.li key={item.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.from ? "from " : ""}
                    {usd(item.price)}
                    {item.unit ? ` ${item.unit}` : " each"}
                  </p>
                </div>
                <div className="inline-flex h-8 shrink-0 items-center border border-input">
                  <button type="button" onClick={() => set(item.id, qty - 1)} aria-label={`Remove one ${item.name}`} className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-secondary">
                    {qty === 1 ? <X className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                  </button>
                  <span className="w-6 text-center text-sm font-semibold tabular-nums text-foreground">{qty}</span>
                  <button type="button" onClick={() => set(item.id, qty + 1)} aria-label={`Add one ${item.name}`} className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-secondary">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="w-16 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">{usd(line)}</span>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="flex items-baseline justify-between gap-3 border-t border-border px-4 py-3">
        <span className="text-xs text-muted-foreground">Estimate · your fixed price is confirmed in writing</span>
        <span className="font-display text-xl font-semibold tabular-nums text-foreground">{quoteEstimate(q)}</span>
      </div>
    </div>
  );
}

/** Budget range that covers a quote total */
const budgetFor = (total: number, options: string[]) =>
  total < 5000 ? options[0] : total < 15000 ? options[1] : total < 50000 ? options[2] : options[3];

/**
 * Netlify Forms: every field name below must also appear in the static form copies in
 * index.html, which Netlify parses at deploy time (it can't see forms React renders).
 */

const field =
  "w-full border border-input bg-background px-4 py-3 text-[15px] text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring/20";
const label = "mb-2 block text-sm font-medium text-foreground";

export function ContactForm({
  formName,
  defaultService,
}: {
  formName: "contact" | "contact-page" | "service-inquiry";
  /** Pre-selects a service (used by the inline form on service pages) */
  defaultService?: string;
}) {
  const location = useLocation();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);

  // First render matches the pre-rendered page (no query string); the link's choices apply right after mount
  const [serviceSlug, setServiceSlug] = useState<string>(() => (defaultService && services.some((s) => s.slug === defaultService) ? defaultService : ""));
  const [plan, setPlan] = useState("");
  const [sourcePage, setSourcePage] = useState(location.pathname);
  const [needs, setNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const budgetTouched = useRef(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [sentQuote, setSentQuote] = useState<ResolvedQuote | null>(null);
  const [attribution, setAttribution] = useState({ landing: "", referrer: "", utmSource: "", utmMedium: "", utmCampaign: "" });

  const service = services.find((s) => s.slug === serviceSlug);

  // À la carte quote: from the link (?quote=) or saved in this browser; stays editable here
  const [quoteItems, setQuoteItems] = useQuoteItems(service?.menu ? serviceSlug : undefined);
  const quote = resolveQuote(service, quoteItems);
  const hasQuote = quote.lines.length > 0;
  const quoteKey = quote.lines.map((l) => `${l.item.id}.${l.qty}`).join("~");
  useEffect(() => {
    const fromLink = params.get("quote");
    const svc = serviceWithMenu(params.get("service") ?? defaultService);
    if (fromLink && svc) adoptQuote(svc.slug, decodeQuote(fromLink));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The quote ticks the matching "What do you need?" options and the budget range
  useEffect(() => {
    if (!hasQuote) return;
    const implied = needsForQuote(service, quote);
    setNeeds((prev) => [...new Set([...prev, ...implied])]);
    if (!budgetTouched.current && !isMonthly(service)) setBudget(budgetFor(quote.total, ONE_TIME_BUDGETS));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey]);

  // Client-only intelligence: the service a link or saved quote points to, and how the visit
  // started. Pages the visitor merely browsed don't preselect anything, so a general "Start a
  // project" click (header, home page) opens a neutral form.
  useEffect(() => {
    const fromUrl = params.get("service");
    const linked = fromUrl && services.some((s) => s.slug === fromUrl) ? fromUrl : null;
    if (linked) setServiceSlug(linked);
    if (params.get("plan")) setPlan(params.get("plan")!);
    if (params.get("from")) setSourcePage(params.get("from")!);
    if (!serviceSlug && !linked) {
      const quoted = storedQuoteService();
      if (quoted && services.some((s) => s.slug === quoted)) setServiceSlug(quoted);
    }
    const a = getAttribution();
    if (a) setAttribution({ landing: a.landingPage, referrer: a.referrer, utmSource: a.utmSource, utmMedium: a.utmMedium, utmCampaign: a.utmCampaign });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeService = (slug: string) => {
    setServiceSlug(slug);
    setNeeds([]);
    budgetTouched.current = false;
    setBudget("");
    if (slug !== params.get("service")) setPlan("");
  };
  const toggleNeed = (n: string) => setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("submitting");
    try {
      // FormData values are strings here (the form has no file inputs)
      await submitLead(Object.fromEntries(new FormData(form)) as Record<string, string>);
      // GA4 recommended lead event — mark "generate_lead" as a key event in GA4 to count conversions.
      trackEvent("generate_lead", {
        form_name: formName,
        service: service?.name ?? "Not sure yet",
        plan: (hasQuote ? quoteSummary(quote) : plan) || "not specified",
        quote_estimate: hasQuote ? quote.total : undefined,
        needs: needs.join(", ") || "not specified",
        timeline: (form.elements.namedItem("timeline") as HTMLSelectElement | null)?.value || "not specified",
        budget: (form.elements.namedItem("budget") as HTMLSelectElement | null)?.value || "not specified",
        source_page: sourcePage,
      });
      setSentQuote(hasQuote ? quote : null);
      if (hasQuote) clearQuote();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="flex flex-col items-start py-10" role="status">
        <CheckCircle2 className="mb-5 h-10 w-10 text-primary" />
        <h3 className="font-display text-2xl text-foreground">Thank you — we've got it.</h3>
        <p className="mt-3 max-w-md text-muted-foreground">
          {service ? `A member of our team will follow up about ${service.name.toLowerCase()} within 24 hours` : "A member of our team will follow up within 24 hours"}, usually sooner during business hours. Need us now? Call{" "}
          <a href="tel:281-901-7016" className="font-medium text-foreground underline">(281) 901-7016</a>.
        </p>
        {sentQuote && (
          <div className="mt-6 w-full max-w-md border border-border">
            <p className="border-b border-border bg-secondary px-4 py-2.5 text-sm font-semibold text-foreground">Your quote request · est. {quoteEstimate(sentQuote)}</p>
            <ul className="divide-y divide-border text-sm">
              {sentQuote.lines.map((l) => (
                <li key={l.item.id} className="flex justify-between gap-3 px-4 py-2">
                  <span className="text-foreground">
                    {l.item.name} <span className="text-muted-foreground">×{l.qty}</span>
                  </span>
                  <span className="tabular-nums text-foreground">{usd(l.line)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  const budgets = isMonthly(service) ? MONTHLY_BUDGETS : ONE_TIME_BUDGETS;

  return (
    <form name={formName} method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={handleSubmit} className="space-y-6">
      <input type="hidden" name="form-name" value={formName} />
      <p className="hidden">
        <label>Don't fill this out: <input name="bot-field" /></label>
      </p>
      {/* Lead context, sent with every submission */}
      <input type="hidden" name="plan" value={hasQuote ? quoteSummary(quote) : plan} />
      <input type="hidden" name="quote_items" value={hasQuote ? quoteJson(quote) : ""} />
      <input type="hidden" name="quote_total" value={hasQuote ? String(quote.total) : ""} />
      <input type="hidden" name="needs" value={needs.join(", ")} />
      <input type="hidden" name="source_page" value={sourcePage} />
      <input type="hidden" name="landing_page" value={attribution.landing} />
      <input type="hidden" name="referrer" value={attribution.referrer} />
      <input type="hidden" name="utm_source" value={attribution.utmSource} />
      <input type="hidden" name="utm_medium" value={attribution.utmMedium} />
      <input type="hidden" name="utm_campaign" value={attribution.utmCampaign} />

      {service && (
        <div className="flex items-start justify-between gap-4 border-l-2 border-primary bg-secondary px-4 py-3 text-sm">
          <p className="text-foreground">
            You're asking about <strong>{service.name}</strong>
            {plan && !hasQuote && <> · <strong>{plan}</strong></>}
          </p>
          {plan && !hasQuote && (
            <button type="button" onClick={() => setPlan("")} className="inline-flex shrink-0 items-center gap-1 text-muted-foreground hover:text-foreground" aria-label="Remove selected plan">
              <X className="h-3.5 w-3.5" /> Clear plan
            </button>
          )}
        </div>
      )}

      {service && hasQuote && <QuoteBox service={service} q={quote} items={quoteItems} onChange={setQuoteItems} />}

      <div>
        <label htmlFor={`${formName}-service`} className={label}>What can we help with?</label>
        <select id={`${formName}-service`} name="service" value={serviceSlug} onChange={(e) => changeService(e.target.value)} className={field}>
          <option value="">Not sure yet — help me decide</option>
          {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </select>
      </div>

      {serviceSlug && NEEDS[serviceSlug] && (
        <fieldset>
          <legend className={label}>What do you need? <span className="font-normal text-muted-foreground">(choose any)</span></legend>
          <div className="flex flex-wrap gap-2">
            {NEEDS[serviceSlug].map((n) => {
              const on = needs.includes(n);
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleNeed(n)}
                  className={cn(
                    "inline-flex items-center gap-2 border px-3 py-2 text-sm transition-colors",
                    on ? "border-foreground bg-foreground text-background" : "border-input text-text-secondary hover:border-foreground",
                  )}
                >
                  {on && <Check className="h-3.5 w-3.5" />}
                  {n}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor={`${formName}-name`} className={label}>Your name *</label>
          <input id={`${formName}-name`} name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor={`${formName}-email`} className={label}>Email *</label>
          <input id={`${formName}-email`} name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor={`${formName}-phone`} className={label}>Phone <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id={`${formName}-phone`} name="phone" type="tel" autoComplete="tel" className={field} />
        </div>
        <div>
          <label htmlFor={`${formName}-company`} className={label}>Company or website <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id={`${formName}-company`} name="company" autoComplete="organization" className={field} />
        </div>
        <div>
          <label htmlFor={`${formName}-timeline`} className={label}>Timeline</label>
          <select id={`${formName}-timeline`} name="timeline" defaultValue="" className={field}>
            <option value="">Select one</option>
            {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${formName}-budget`} className={label}>Budget <span className="font-normal text-muted-foreground">(optional)</span></label>
          <select
            id={`${formName}-budget`}
            name="budget"
            value={budget}
            onChange={(e) => {
              budgetTouched.current = true;
              setBudget(e.target.value);
            }}
            className={field}
          >
            <option value="">Select a range</option>
            {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${formName}-message`} className={label}>Tell us a little more <span className="font-normal text-muted-foreground">(optional)</span></label>
        <textarea
          id={`${formName}-message`}
          name="message"
          rows={4}
          placeholder={PROMPTS[serviceSlug] ?? "What are you working on, and what would a great outcome look like?"}
          className={cn(field, "resize-none")}
        />
      </div>

      {status === "error" && (
        <p role="alert" className="border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-sm text-foreground">
          Something went wrong sending your message. Please try again, or email{" "}
          <a href="mailto:Hunain@visitcardinal.com" className="underline">Hunain@visitcardinal.com</a> or call{" "}
          <a href="tel:281-901-7016" className="underline">(281) 901-7016</a>.
        </p>
      )}

      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">We reply within 24 hours. No obligation.</p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-12 items-center justify-center gap-2 bg-ink px-7 font-semibold text-ink-foreground transition-colors hover:bg-primary disabled:opacity-60"
        >
          {status === "submitting" ? "Sending…" : <>{hasQuote ? "Send quote request" : "Send message"} <ArrowRight className="h-4 w-4" /></>}
        </button>
      </div>
    </form>
  );
}
