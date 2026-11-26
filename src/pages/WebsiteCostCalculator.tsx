import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Calculator, Check, Clock, Plus, ShieldCheck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { siteConfig } from "@/lib/seo-config";
import { faqSchema, webPageSchema, HOUSTON_ENTITY, WEB_DESIGN_ENTITY } from "@/lib/site-schema";
import { carePlans, getService, priceBounds, type ServiceTier } from "@/lib/services-catalog";
import { contactHref } from "@/lib/contact-intent";
import { cn } from "@/lib/utils";

/**
 * Interactive website cost calculator. Every price comes from services-catalog.ts, so the estimate
 * always matches the published packages. It recommends a package; it never invents per-feature fees.
 */

const PATH = "/website-cost-calculator";
const URL = `${siteConfig.url}${PATH}`;
const TITLE = "Website Cost Calculator: Houston Web Design Pricing";
const DESCRIPTION =
  "Estimate what your website will cost in Houston in under a minute. Pick your pages and features to see the right package, price range, timeline and monthly costs.";

const web = getService("web-development");
const brand = getService("brand-identity");
const seo = getService("seo-analytics");
const [marketing, growth, platform] = web.tiers;

type PageBand = "small" | "medium" | "large";
const PAGE_BANDS: { id: PageBand; label: string; hint: string }[] = [
  { id: "small", label: "Up to 10 pages", hint: "Home, services, about, contact, a few more" },
  { id: "medium", label: "11 to 30 pages", hint: "A page per service, location or product line" },
  { id: "large", label: "More than 30 pages", hint: "Large catalogs, many locations, deep content" },
];

/** Features that move a site from the Marketing to the Business Growth package (per the package lists). */
const GROWTH_FEATURES = [
  { id: "store", label: "Sell online", hint: "Catalog, checkout, payments, shipping and tax" },
  { id: "booking", label: "Online booking", hint: "Customers schedule appointments themselves" },
  { id: "crm", label: "CRM or system integrations", hint: "Leads flow into HubSpot, Salesforce and similar" },
  { id: "portal", label: "Customer logins or portal", hint: "Secure accounts, documents, order history" },
  { id: "ai", label: "AI assistant or automations", hint: "Answer questions, qualify leads, smart forms" },
];

const PLATFORM_FEATURE = { id: "platform", label: "Custom web app or dashboard", hint: "Software that runs a core part of your business" };

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const low = (t: ServiceTier) => priceBounds(t.price).min ?? 0;

const faqs = [
  {
    question: "How much does a website cost in Houston?",
    answer: `With Cardinal Consulting, a custom marketing website of up to 10 pages starts at ${marketing.price}. A business growth website of up to 30 pages, with integrations, booking, customer portals, AI features or online sales, starts at ${growth.price}. Larger sites and custom platforms start at ${platform.price}. Every project gets a written scope and a fixed price before work begins.`,
  },
  {
    question: "Why do website prices vary so much?",
    answer:
      "Price follows scope: how many pages need to be planned, written and designed; whether the site has to take payments, bookings or logins; how many outside systems it connects to; and how much custom functionality is involved. Two sites that look similar can differ a lot in what happens behind the scenes.",
  },
  {
    question: "Is this calculator a quote?",
    answer:
      "It's an estimate based on our published packages. Your fixed price comes in a written scope after a free consultation, once we understand your goals, content and integrations. The price you approve is the price you pay.",
  },
  {
    question: "What ongoing costs should I plan for?",
    answer: `Hosting setup is included at launch. Optional care plans for updates, backups, security and monitoring start at ${carePlans[0].price} per month, and ongoing SEO starts at ${seo.tiers[0].price} per month. Neither is required.`,
  },
  {
    question: "How are payments structured?",
    answer: "Projects are typically billed 50% at kickoff and 50% at launch. For projects over $5,000 we can split payments by milestone instead.",
  },
];

function Option({ on, onClick, label, hint, multi }: { on: boolean; onClick: () => void; label: string; hint: string; multi?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all",
        on ? "border-brand-600 bg-brand-50/60 shadow-[0_10px_30px_-20px_rgb(var(--brand-600)/0.8)]" : "border-gray-200 bg-white hover:border-gray-400",
      )}
    >
      <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border", multi ? "rounded-md" : "rounded-full", on ? "border-brand-600 bg-brand-600 text-white" : "border-gray-300")}>
        {on && <Check className="h-3 w-3" />}
      </span>
      <span>
        <span className="block font-semibold text-gray-900">{label}</span>
        <span className="mt-0.5 block text-sm leading-snug text-gray-500">{hint}</span>
      </span>
    </button>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-gray-100 pt-8 first:border-t-0 first:pt-0">
      <legend className="flex items-center gap-3 font-display text-xl font-semibold text-gray-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-sm text-white">{n}</span>
        {title}
      </legend>
      <div className="mt-5">{children}</div>
    </fieldset>
  );
}

export default function WebsiteCostCalculator() {
  const [pages, setPages] = useState<PageBand>("small");
  const [features, setFeatures] = useState<string[]>([]);
  const [brandTier, setBrandTier] = useState<number | null>(null);
  const [seoTier, setSeoTier] = useState<number | null>(null);
  const [careTier, setCareTier] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggle = (id: string) => setFeatures((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const result = useMemo(() => {
    const tier =
      pages === "large" || features.includes("platform") ? platform : pages === "medium" || GROWTH_FEATURES.some((g) => features.includes(g.id)) ? growth : marketing;
    const brandT = brandTier !== null ? brand.tiers[brandTier] : null;
    const oneTime = low(tier) + (brandT ? low(brandT) : 0);
    const openEnded = tier === platform || (brandT ? priceBounds(brandT.price).open : false);
    const monthly = (seoTier !== null ? low(seo.tiers[seoTier]) : 0) + (careTier !== null ? low(carePlans[careTier]) : 0);
    const reasons: string[] = [];
    if (tier === platform) reasons.push(pages === "large" ? "More than 30 pages" : "Custom web app or dashboard functionality");
    else if (tier === growth) {
      if (pages === "medium") reasons.push("11 to 30 pages");
      GROWTH_FEATURES.filter((g) => features.includes(g.id)).forEach((g) => reasons.push(g.label));
    } else reasons.push("Up to 10 pages with lead capture, no complex integrations");
    return { tier, brandT, oneTime, openEnded, monthly, reasons };
  }, [pages, features, brandTier, seoTier, careTier]);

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

  const { tier, brandT, oneTime, openEnded, monthly, reasons } = result;

  return (
    <>
      <SEOHead
        title={TITLE}
        description={DESCRIPTION}
        url={URL}
        keywords={["website cost calculator", "how much does a website cost in Houston", "website design cost Houston", "web design pricing Houston", "website price estimate", "small business website cost"]}
        schemas={schemas}
      />
      <div className="min-h-screen bg-white">
        <Header />
        <main id="main">
          <section className="relative overflow-hidden pb-10 pt-24 lg:pt-28">
            <div aria-hidden className="pointer-events-none absolute -right-48 -top-48 h-[620px] w-[620px] rounded-full bg-brand-50/80 blur-3xl" />
            <Container className="relative">
              <nav aria-label="Breadcrumb" className="mb-5 text-sm text-gray-500">
                <Link to="/" className="hover:text-gray-900">Home</Link>
                <span className="mx-1.5">/</span>
                <Link to="/pricing" className="hover:text-gray-900">Pricing</Link>
                <span className="mx-1.5">/</span>
                <span className="text-gray-900" aria-current="page">Website Cost Calculator</span>
              </nav>
              <h1 className="max-w-4xl font-display text-4xl leading-[1.06] text-gray-900 sm:text-5xl xl:text-6xl">
                Website cost calculator: <span className="text-brand-600">what will your website cost?</span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-600 lg:text-xl">
                Answer four quick questions to see which package fits, the starting price, the typical timeline and any monthly costs. The prices are the same ones we quote Houston businesses every week.
              </p>
            </Container>
          </section>

          <section className="pb-16 lg:pb-24">
            <Container className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
              <div className="space-y-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_40px_80px_-56px_rgba(15,23,42,0.45)] sm:p-8">
                <Step n={1} title="How big is the site?">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {PAGE_BANDS.map((b) => (
                      <Option key={b.id} on={pages === b.id} onClick={() => setPages(b.id)} label={b.label} hint={b.hint} />
                    ))}
                  </div>
                </Step>
                <Step n={2} title="What should it do?">
                  <p className="-mt-2 mb-4 text-sm text-gray-500">Choose any. Every site includes lead forms, click-to-call, Google Maps, analytics and an SEO foundation.</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[...GROWTH_FEATURES, PLATFORM_FEATURE].map((f) => (
                      <Option key={f.id} multi on={features.includes(f.id)} onClick={() => toggle(f.id)} label={f.label} hint={f.hint} />
                    ))}
                  </div>
                </Step>
                <Step n={3} title="Do you need a logo or brand?">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Option on={brandTier === null} onClick={() => setBrandTier(null)} label="No, I have one" hint="We'll use your existing logo and colors" />
                    {brand.tiers.slice(0, 2).map((t, i) => (
                      <Option key={t.name} on={brandTier === i} onClick={() => setBrandTier(i)} label={`${t.name} brand`} hint={`From ${t.price} · ${t.bestFor}`} />
                    ))}
                  </div>
                </Step>
                <Step n={4} title="Ongoing help after launch? (optional)">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <p className="mb-3 text-sm font-semibold text-gray-900">SEO to rank on Google</p>
                      <div className="space-y-2">
                        <Option on={seoTier === null} onClick={() => setSeoTier(null)} label="Not now" hint="Your site still launches SEO-ready" />
                        {seo.tiers.slice(0, 2).map((t, i) => (
                          <Option key={t.name} on={seoTier === i} onClick={() => setSeoTier(i)} label={t.name} hint={`${t.price}/month · ${t.bestFor}`} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-3 text-sm font-semibold text-gray-900">Care plan (updates, backups, security)</p>
                      <div className="space-y-2">
                        <Option on={careTier === null} onClick={() => setCareTier(null)} label="Not now" hint="Includes post-launch support either way" />
                        {carePlans.slice(0, 2).map((t, i) => (
                          <Option key={t.name} on={careTier === i} onClick={() => setCareTier(i)} label={t.name} hint={`${t.price}/month`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </Step>
              </div>

              {/* Result */}
              <aside aria-live="polite" className="lg:sticky lg:top-28">
                <motion.div key={`${tier.name}-${oneTime}-${monthly}`} initial={{ opacity: 0.6, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ink-island relative overflow-hidden rounded-3xl bg-gray-950 p-7 text-white shadow-[0_40px_80px_-40px_rgba(15,23,42,0.7)] lg:p-8">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-500" />
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-300">
                    <Calculator className="h-4 w-4" /> Your estimate
                  </p>
                  <p className="mt-4 text-sm text-white/60">Recommended package</p>
                  <p className="font-display text-2xl font-semibold">{tier.name}</p>
                  <div className="mt-5 border-t border-white/10 pt-5">
                    <p className="text-sm text-white/60">One-time investment</p>
                    <p className="font-display text-5xl font-semibold tracking-tight">
                      {money(oneTime)}
                      {openEnded && "+"}
                    </p>
                    <p className="mt-1 text-sm text-white/60">
                      Starting price{brandT ? `: website ${tier.price} + ${brandT.name.toLowerCase()} brand ${brandT.price}` : ""}
                    </p>
                    {monthly > 0 && (
                      <p className="mt-4 flex items-center gap-2 text-lg font-semibold">
                        <Plus className="h-4 w-4 text-brand-300" /> {money(monthly)} <span className="text-sm font-normal text-white/60">per month</span>
                      </p>
                    )}
                    {tier.timeline && (
                      <p className="mt-4 flex items-center gap-2 text-sm text-white/70">
                        <Clock className="h-4 w-4" /> {tier.timeline}
                      </p>
                    )}
                  </div>
                  <div className="mt-5 border-t border-white/10 pt-5">
                    <p className="text-sm text-white/60">Why this package</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-white/85">
                      {reasons.map((r) => (
                        <li key={r} className="flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" /> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to={contactHref({ service: "web-development", plan: tier.name, from: PATH })}
                    className="group mt-7 flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600"
                  >
                    Get my fixed quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <p className="mt-4 flex items-start gap-2 text-xs leading-snug text-white/55">
                    <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-brand-300" /> An estimate from our published packages. Your fixed price comes in writing after a free consultation.
                  </p>
                </motion.div>
                <div className="mt-4 rounded-2xl border border-gray-100 p-5">
                  <p className="text-sm font-semibold text-gray-900">Included in the {tier.name}</p>
                  <ul className="mt-3 space-y-2 text-sm text-gray-600">
                    {tier.features.slice(0, 6).map((f) => (
                      <li key={f} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </Container>
          </section>

          {/* Explainer content */}
          <section className="border-t border-gray-100 bg-gray-50/70 py-14 lg:py-20">
            <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">How pricing works</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl">What drives the cost of a website</h2>
                <p className="mt-4 text-lg leading-relaxed text-gray-600">
                  Most of a website's price comes from four things. Knowing them makes any quote, ours or anyone else's, easier to compare.
                </p>
                <Link to="/blog/how-much-does-a-website-cost-houston" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700">
                  Read the full Houston website cost guide <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <ol className="grid gap-4 sm:grid-cols-2">
                {[
                  { t: "Number of pages", b: "Each page is planned, written, designed and built. A 10-page site and a 30-page site are different projects." },
                  { t: "What the site has to do", b: "Payments, bookings, customer logins and integrations add engineering, testing and security work." },
                  { t: "Content and branding", b: "Ready-to-use copy, photos and a logo shorten the project. Creating them is extra scope." },
                  { t: "Custom functionality", b: "Dashboards, calculators, portals and internal tools are software, priced as a custom platform." },
                ].map((x, i) => (
                  <li key={x.t} className="rounded-3xl border border-gray-100 bg-white p-6">
                    <span className="font-display text-sm font-semibold text-brand-600">0{i + 1}</span>
                    <h3 className="mt-2 font-display text-lg font-semibold text-gray-900">{x.t}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{x.b}</p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          <section className="py-14 lg:py-20">
            <Container className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">FAQ</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl">Website cost questions</h2>
                <p className="mt-4 text-gray-600">
                  Looking for a Houston web design company? <Link to="/houston-web-design" className="font-semibold text-brand-600 hover:text-brand-700">See how we design websites for Houston businesses</Link>.
                </p>
              </div>
              <div className="space-y-2">
                {faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.question} className={cn("overflow-hidden rounded-2xl border bg-white", open ? "border-gray-200" : "border-gray-100")}>
                      <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)} className="flex w-full items-start gap-4 p-5 text-left md:p-6">
                        <span className="flex-1 font-semibold text-gray-900 md:text-lg">{f.question}</span>
                        <Plus className={cn("h-5 w-5 shrink-0 text-gray-500 transition-transform", open && "rotate-45")} />
                      </button>
                      {/* Answers stay in the HTML so search engines read every one */}
                      <div className={cn("px-5 text-[15px] leading-relaxed text-gray-600 md:px-6", open ? "pb-6" : "hidden")}>{f.answer}</div>
                    </div>
                  );
                })}
              </div>
            </Container>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
