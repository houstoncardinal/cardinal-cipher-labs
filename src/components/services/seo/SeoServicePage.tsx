// /services/seo-analytics: the shared service layout plus SEO-specific sections. The free SEO
// analyzer is built in: a launcher in the hero (and again mid-page) starts an audit on /seo-audit.
import { useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bot, Check, Globe, LineChart, MapPin, Phone, Plus, Radar, Search, Sparkles, Star, TrendingUp } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { ServicePageLayout } from "@/components/services/ServicePageLayout";
import { ScoreDial } from "@/components/seo-audit/PublicReport";
import type { ServiceDefinition } from "@/lib/services-catalog";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;
const fadeUp = { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.7, ease: EASE } } as const;
const stagger = (i: number) => ({ ...fadeUp, transition: { ...fadeUp.transition, delay: i * 0.08 } });

function Heading({ eyebrow, title, intro, center }: { eyebrow: string; title: ReactNode; intro?: string; center?: boolean }) {
  return (
    <motion.div {...fadeUp} className={cn("mb-10 lg:mb-14", center ? "mx-auto max-w-2xl text-center" : "max-w-2xl")}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl leading-[1.1] text-gray-900 md:text-4xl lg:text-[2.75rem]">{title}</h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-gray-600">{intro}</p>}
    </motion.div>
  );
}

// ── Audit launcher ───────────────────────────────────────────────────────────────────────────────
function AuditLauncher({ variant = "card" }: { variant?: "card" | "inline" }) {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [keyword, setKeyword] = useState("");
  const [showKw, setShowKw] = useState(false);
  const go = (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    const q = new URLSearchParams({ url: url.trim(), run: "1" });
    if (showKw && keyword.trim()) q.set("keyword", keyword.trim());
    navigate(`/seo-audit?${q}`);
  };
  const form = (
    <form onSubmit={go} className="space-y-3">
      <div className="flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-1.5 sm:flex-row">
        <label htmlFor={`launch-${variant}`} className="sr-only">Your website</label>
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
          <Globe className="h-5 w-5 shrink-0 text-gray-400" />
          <input id={`launch-${variant}`} value={url} onChange={(e) => setUrl(e.target.value)} required inputMode="url" autoComplete="url" placeholder="yourwebsite.com" className="h-12 w-full min-w-0 bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-400" />
        </div>
        <button type="submit" className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700">
          Get my score <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      {showKw ? (
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Keyword you want to rank for, e.g. plumber houston" className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-[15px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-900" />
      ) : (
        <button type="button" onClick={() => setShowKw(true)} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
          <Plus className="h-4 w-4" /> Add a keyword to see who outranks you
        </button>
      )}
    </form>
  );
  if (variant === "inline") return form;
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease: EASE }} className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.45)] sm:p-7">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-600" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            <Radar className="h-3.5 w-3.5" /> Free SEO analyzer
          </p>
          <p className="mt-2 font-display text-2xl leading-tight text-gray-900">Where does your site stand today?</p>
        </div>
        <ScoreDial score={74} grade="C" size={76} caption="" />
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-gray-600">The same audit we run on day one with every client: 70+ checks, AI search readiness and a fix-it roadmap, in about a minute.</p>
      <div className="mt-5">{form}</div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-gray-100 pt-4 text-sm text-gray-600">
        {["Free", "No sign-up for your score", "About 60 seconds"].map((t) => (
          <li key={t} className="flex items-center gap-1.5">
            <Check className="h-4 w-4 text-brand-600" /> {t}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// ── Where customers find you ─────────────────────────────────────────────────────────────────────
function MapPack() {
  const rows = [
    { name: "Your business", rating: "4.9", reviews: 87, you: true },
    { name: "Bayou City Pros", rating: "4.7", reviews: 64 },
    { name: "Galleria Services Co.", rating: "4.6", reviews: 41 },
  ];
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <svg viewBox="0 0 320 96" className="block h-24 w-full bg-[#eef2f0]" aria-hidden>
        {[16, 40, 64, 88].map((y) => <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#dfe6e2" strokeWidth="6" />)}
        {[50, 130, 210, 290].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="96" stroke="#dfe6e2" strokeWidth="6" />)}
        <path d="M0 70 C80 50 140 90 320 30" stroke="#c9dbe8" strokeWidth="10" fill="none" />
        {[[96, 30, "#b5401f"], [178, 54, "#9ca3af"], [246, 26, "#9ca3af"]].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 0 a10 10 0 0 1 10 10 c0 8 -10 16 -10 16 s-10 -8 -10 -16 a10 10 0 0 1 10 -10z" transform="translate(-0 -16)" fill={c as string} />
          </g>
        ))}
      </svg>
      <ul className="divide-y divide-gray-100">
        {rows.map((r, i) => (
          <li key={r.name} className={cn("flex items-center gap-3 px-4 py-3", r.you && "bg-brand-50/60")}>
            <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold", r.you ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-500")}>{String.fromCharCode(65 + i)}</span>
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate text-sm font-semibold", r.you ? "text-gray-900" : "text-gray-700")}>{r.name}</span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                {r.rating} <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> ({r.reviews})
              </span>
            </span>
            {r.you && <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">Call</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function OrganicResult() {
  return (
    <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4">
      {[true, false].map((you, i) => (
        <div key={i} className={cn("rounded-xl p-3", you && "bg-brand-50/60 ring-1 ring-brand-100")}>
          <p className="flex items-center gap-2 text-xs text-gray-500">
            <span className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold", you ? "bg-brand-600 text-white" : "bg-gray-200 text-gray-500")}>{you ? "Y" : "C"}</span>
            {you ? "yourbusiness.com › services" : "competitor.com › blog"}
          </p>
          <p className={cn("mt-1 text-[15px] leading-snug", you ? "text-[#1a0dab]" : "text-[#1a0dab]/70")}>{you ? "Emergency Plumbing in Houston | Same-Day Service" : "10 Plumbing Tips Every Homeowner Should Know"}</p>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">{you ? "Licensed Houston plumbers available 24/7. Upfront pricing, 4.9★ from 87 reviews…" : "From leaky faucets to water heaters, here's what you can fix yourself…"}</p>
        </div>
      ))}
    </div>
  );
}

function AiAnswer() {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
        <Sparkles className="h-3.5 w-3.5 text-brand-600" /> AI answer
      </p>
      <p className="mt-2 rounded-xl bg-gray-50 p-3 text-sm leading-relaxed text-gray-700">
        For same-day plumbing near the Galleria, <span className="font-semibold text-gray-900">Your Business</span> is well reviewed, licensed and lists upfront prices on its website.
        <sup className="ml-0.5 rounded bg-brand-600 px-1 text-[10px] font-bold text-white">1</sup>
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {["yourbusiness.com", "google.com/maps", "yelp.com"].map((s, i) => (
          <span key={s} className={cn("rounded-full px-2.5 py-1 text-xs", i === 0 ? "bg-brand-50 font-semibold text-brand-700 ring-1 ring-brand-100" : "bg-gray-100 text-gray-600")}>
            {i + 1}. {s}
          </span>
        ))}
      </div>
    </div>
  );
}

const SURFACES = [
  { icon: MapPin, title: "The Maps pack", body: "The three businesses under the map get most local calls. Your Google Business Profile, reviews and distance decide who's there.", work: ["Business Profile optimization", "Review program that follows Google's rules", "Consistent listings everywhere"], Mock: MapPack },
  { icon: Search, title: "The search results", body: "The results below the map. Pages that answer the search, a fast technically sound site and trusted links decide the order.", work: ["Technical fixes first", "Service pages for every offer", "Links from real local sources"], Mock: OrganicResult },
  { icon: Bot, title: "AI answers", body: "Google AI Overviews, ChatGPT and Perplexity name the businesses they can read and trust. More customers ask them every month.", work: ["Content crawlers can read", "Structured data for your business", "Mentions on trusted sites"], Mock: AiAnswer },
];

function Surfaces() {
  return (
    <section id="visibility" className="scroll-mt-32 border-t border-gray-100 bg-gray-50/70 py-14 lg:py-24">
      <Container>
        <Heading eyebrow="Where customers find you" title="Three places you need to show up" intro="Each one ranks on different signals, so a real SEO plan works on all three at once." />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {SURFACES.map((s, i) => (
            <motion.article key={s.title} {...stagger(i)} className="flex min-w-0 flex-col rounded-3xl border border-gray-100 bg-white p-5 shadow-[0_30px_60px_-45px_rgba(17,24,39,0.45)] sm:p-6">
              <div aria-hidden className="rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100">
                <s.Mock />
              </div>
              <div className="mt-6 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <s.icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="font-display text-xl font-semibold text-gray-900">{s.title}</h3>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-gray-600">{s.body}</p>
              <ul className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                {s.work.map((w) => (
                  <li key={w} className="flex items-start gap-2 text-sm text-gray-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {w}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  );
}

// ── The analyzer ─────────────────────────────────────────────────────────────────────────────────
function AnalyzerShowcase() {
  const areas: [string, number][] = [
    ["Crawling & indexing", 96],
    ["On-page SEO", 64],
    ["AI search readiness", 58],
    ["Speed & mobile", 71],
    ["Structured data", 88],
  ];
  const col = (v: number) => (v >= 90 ? "#059669" : v >= 70 ? "#d97706" : "#e11d48");
  return (
    <section id="free-audit" className="scroll-mt-32 py-14 lg:py-24">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="min-w-0">
          <Heading eyebrow="Free SEO analyzer" title={<>See your site the way <span className="text-brand-600">Google sees it</span></>} intro="Every engagement starts with this audit. Run it yourself, free: we render your pages in a real browser, check 70+ ranking factors and hand you a plan." />
          <motion.ul {...fadeUp} className="-mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["A score for 10 areas", "From crawling and on-page SEO to speed, images and trust"],
              ["AI search readiness", "Whether ChatGPT and Perplexity can actually read you"],
              ["A fix-it roadmap", "This week, this month and later, by impact and effort"],
              ["You vs. who ranks", "Add a keyword to compare with the top results"],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-gray-100 bg-white p-4">
                <p className="flex items-center gap-2 font-semibold text-gray-900">
                  <Check className="h-4 w-4 text-brand-600" /> {t}
                </p>
                <p className="mt-1 text-sm text-gray-600">{d}</p>
              </li>
            ))}
          </motion.ul>
          <motion.div {...fadeUp} className="mt-8 max-w-xl">
            <AuditLauncher variant="inline" />
          </motion.div>
        </div>

        {/* Report preview */}
        <motion.div {...fadeUp} aria-hidden className="min-w-0">
          <div className="rounded-[28px] border border-gray-100 bg-gray-50 p-3 shadow-[0_50px_100px_-60px_rgba(17,24,39,0.6)] sm:p-4">
            <div className="rounded-3xl bg-white p-5 ring-1 ring-gray-100 sm:p-6">
              <div className="flex items-center gap-4">
                <ScoreDial score={74} grade="C" size={96} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Sample report</p>
                  <p className="truncate font-display text-xl font-semibold text-gray-900">yourbusiness.com</p>
                  <p className="text-sm text-gray-500">Decent, but these issues are costing you rankings.</p>
                </div>
              </div>
              <div className="mt-5 space-y-2.5">
                {areas.map(([k, v]) => (
                  <div key={k}>
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>{k}</span>
                      <span className="font-semibold tabular-nums" style={{ color: col(v) }}>{v}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                      <div className="h-full rounded-full" style={{ width: `${v}%`, background: col(v) }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  ["This week", 5],
                  ["This month", 7],
                  ["Later", 9],
                ].map(([k, v]) => (
                  <div key={k as string} className="rounded-xl bg-gray-50 px-2 py-2.5 ring-1 ring-gray-100">
                    <p className="font-display text-xl font-semibold tabular-nums text-gray-900">{v}</p>
                    <p className="text-xs text-gray-500">{k}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ["High", "Content only appears after JavaScript runs", "bg-orange-500"],
                  ["Medium", "Several pages share the same title", "bg-amber-500"],
                  ["Medium", "No page clearly targets \"plumber houston\"", "bg-amber-500"],
                ].map(([sev, t, dot]) => (
                  <div key={t} className="flex items-center gap-2.5 rounded-xl bg-gray-50 px-3 py-2.5 text-sm text-gray-800">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", dot)} />
                    <span className="min-w-0 flex-1 truncate">{t}</span>
                    <span className="shrink-0 text-xs text-gray-500">{sev}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

// ── First 90 days + reporting ────────────────────────────────────────────────────────────────────
const PLAN = [
  { when: "Month 1", title: "Foundation", body: "Audit and baseline, technical fixes, Google Business Profile completed, tracking for calls and form leads." },
  { when: "Month 2", title: "Visibility", body: "Service pages improved or added, listings cleaned up, review requests flowing, first content published." },
  { when: "Month 3", title: "Authority", body: "Links and mentions from real local sources, content that answers what customers ask, a review of what's working." },
  { when: "Every month", title: "Report and adjust", body: "A plain-English report on rankings, calls and leads, and a plan for next month. Month-to-month, no contract." },
];

function Reporting() {
  const pts = [22, 26, 25, 31, 34, 33, 40, 44, 47, 52, 55, 61];
  const max = 64;
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"}${(i / (pts.length - 1)) * 300} ${100 - (v / max) * 90}`).join(" ");
  return (
    <section id="first-90-days" className="scroll-mt-32 border-t border-gray-100 bg-gray-50/70 py-14 lg:py-24">
      <Container className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="min-w-0">
          <Heading eyebrow="Your first 90 days" title="What happens after you say yes" intro="Google says SEO usually needs four months to a year to show its full benefit. Here's how we spend the first three." />
          <ol className="-mt-2 space-y-3">
            {PLAN.map((p, i) => (
              <motion.li key={p.title} {...stagger(i)} className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-5">
                <span className="w-20 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-brand-600">{p.when}</span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-semibold text-gray-900">{p.title}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-gray-600">{p.body}</span>
                </span>
              </motion.li>
            ))}
          </ol>
        </div>
        <motion.div {...fadeUp} className="min-w-0 self-center" aria-hidden>
          <div className="rounded-[28px] border border-gray-100 bg-white p-5 shadow-[0_50px_100px_-60px_rgba(17,24,39,0.6)] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Sample monthly report</p>
                <p className="font-display text-xl font-semibold text-gray-900">Leads from search</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <TrendingUp className="h-3.5 w-3.5" /> Trending up
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                [Phone, "Calls", "61"],
                [LineChart, "Form leads", "24"],
                [MapPin, "Map views", "3.1k"],
                [Search, "Top-10 keywords", "38"],
              ].map(([Icon, k, v]) => {
                const I = Icon as typeof Phone;
                return (
                  <div key={k as string} className="rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100">
                    <I className="h-4 w-4 text-gray-400" />
                    <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-gray-900">{v as string}</p>
                    <p className="text-xs text-gray-500">{k as string}</p>
                  </div>
                );
              })}
            </div>
            <svg viewBox="0 0 300 104" className="mt-5 h-36 w-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="seo-area" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="rgb(var(--brand-600))" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="rgb(var(--brand-600))" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 50, 75].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="#eef0f3" />)}
              <path d={`${path} L300 104 L0 104 Z`} fill="url(#seo-area)" />
              <path d={path} fill="none" stroke="rgb(var(--brand-600))" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">What we did</p>
                <ul className="mt-1.5 space-y-1 text-gray-700">
                  <li>· Rebuilt 3 service pages</li>
                  <li>· 12 new Google reviews</li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Next month</p>
                <ul className="mt-1.5 space-y-1 text-gray-700">
                  <li>· Two local links in progress</li>
                  <li>· Katy service-area page</li>
                </ul>
              </div>
            </div>
            <p className="mt-4 text-xs text-gray-400">Illustration with sample numbers. Your report shows your real data from Google Search Console, Analytics and call tracking.</p>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

export function SeoServicePage({ service }: { service: ServiceDefinition }) {
  return (
    <ServicePageLayout
      service={service}
      slots={{
        heroAside: <AuditLauncher />,
        afterFit: <Surfaces />,
        afterIncluded: <AnalyzerShowcase />,
        afterProcess: <Reporting />,
        nav: [
          { id: "overview", label: "Overview" },
          { id: "visibility", label: "Where you show up" },
          { id: "included", label: "What's included" },
          { id: "free-audit", label: "Free audit" },
          { id: "process", label: "Process" },
          { id: "first-90-days", label: "First 90 days" },
          { id: "plans", label: "Packages" },
          { id: "faq", label: "FAQ" },
        ],
      }}
    />
  );
}

