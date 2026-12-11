// Technology & SaaS: engineered, exact, quiet. White pages, one cobalt accent, Geist throughout.
// The hero is the product itself: a working window that switches between the four surfaces a
// software buyer touches (marketing site, pricing, docs, the app), set on an engineering-grid plate.
// Northwind is a fictional company; every figure in these mockups is illustrative.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BookOpen, Check, ChevronDown, Copy, Globe, KeyRound, LayoutDashboard, Lock, Search, Server, Activity, Tag, Users } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, Browser, Scaled, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";

const INK = "#101828";
const PRODUCT = "Northwind";
const TABS = [
  { label: "Marketing site", icon: Globe, i: 0, url: "northwind.dev" },
  { label: "Pricing", icon: Tag, i: 1, url: "northwind.dev/pricing" },
  { label: "Docs", icon: BookOpen, i: 3, url: "docs.northwind.dev" },
  { label: "App", icon: LayoutDashboard, i: 4, url: "app.northwind.dev" },
];

const Mark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={cn("h-5 w-5", className)} aria-hidden>
    <rect x="1" y="1" width="11" height="11" rx="2.5" fill="#2f54eb" />
    <rect x="8" y="8" width="11" height="11" rx="2.5" fill="#2f54eb" fillOpacity="0.35" />
  </svg>
);

function Hero(props: SectionProps) {
  const [tab, setTab] = useState(0);
  const [touched, setTouched] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (touched || reduce) return;
    const t = setTimeout(() => setTab((x) => (x + 1) % TABS.length), 6000);
    return () => clearTimeout(t);
  }, [tab, touched, reduce]);
  return (
    <section className="relative overflow-hidden">
      <Container className="relative grid lg:grid-cols-12 lg:gap-12">
        <div className="pb-14 pt-28 lg:col-span-5 lg:pb-28 lg:pt-36">
          <HeroCopy {...props} h1Class="text-[2.7rem] leading-[1.03] sm:text-[3.3rem] xl:text-[3.85rem]" />
        </div>
        <div className="relative pb-16 lg:col-span-7 lg:pb-20 lg:pt-28">
          {/* The plate runs from the column to the right edge of the screen */}
          <div
            aria-hidden
            className="absolute -left-8 bottom-0 right-[-50vw] top-0 hidden border-l border-[#e4e7ec] bg-[#f6f7f9] lg:block"
            style={{ backgroundImage: "linear-gradient(#e9ecf1 1px, transparent 1px), linear-gradient(90deg, #e9ecf1 1px, transparent 1px)", backgroundSize: "40px 40px" }}
          />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }} className="relative lg:pl-4">
            <div role="tablist" aria-label="Product surfaces" className="inline-flex flex-wrap gap-1 rounded-[10px] border border-[#e4e7ec] bg-white p-1">
              {TABS.map((t, k) => (
                <button
                  key={t.label}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => {
                    setTab(k);
                    setTouched(true);
                  }}
                  className={cn("relative inline-flex h-8 items-center gap-2 rounded-[7px] px-3 text-[13px] font-medium transition-colors", tab === k ? "text-white" : "text-[#475467] hover:text-[#101828]")}
                >
                  {tab === k && <motion.span layoutId="tech-tab" className="absolute inset-0 rounded-[7px] bg-[#101828]" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <t.icon className="relative hidden h-3.5 w-3.5 sm:block" />
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 lg:mr-[-48px] xl:mr-[-72px]">
              <Browser url={TABS[tab].url}>
                <Scaled w={800} h={513}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
                      <Preview i={TABS[tab].i} page={props.page} />
                    </motion.div>
                  </AnimatePresence>
                </Scaled>
              </Browser>
            </div>
            <p className="mt-4 text-[12.5px] text-[#667085]">Northwind is a fictional product, shown to illustrate the surfaces we design and build.</p>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

// ── Capability previews (800 × 513) ─────────────────────────────────────────────────────────────
const wrap = "relative h-full bg-white text-[#101828] [font-family:var(--i-body)]";
const btn = "inline-flex h-9 items-center justify-center rounded-[7px] px-4 text-[12.5px] font-semibold";
const solid = `${btn} bg-[#2f54eb] text-white`;
const ghost = `${btn} border border-[#d0d5dd] text-[#101828]`;

function SiteNav({ active }: { active?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-[#eaecf0] px-7 py-3.5 text-[12px]">
      <span className="flex items-center gap-2 text-[13px] font-semibold">
        <Mark /> {PRODUCT}
      </span>
      <span className="flex gap-6 text-[#475467]">
        {["Product", "Customers", "Pricing", "Docs"].map((x) => (
          <span key={x} className={cn(active === x && "font-medium text-[#101828]")}>
            {x}
          </span>
        ))}
      </span>
      <span className="flex items-center gap-4">
        <span className="text-[#475467]">Sign in</span>
        <span className={cn(solid, "h-8 px-3.5 text-[11.5px]")}>Start free trial</span>
      </span>
    </div>
  );
}

function Pricing() {
  const [annual, setAnnual] = useState(true);
  const plans = [
    { n: "Starter", p: 0, d: "For small teams getting started", f: ["Up to 3 projects", "1M events a month", "Community support"] },
    { n: "Growth", p: 49, d: "For teams running experiments", f: ["Unlimited projects", "SSO and roles", "Priority support"] },
    { n: "Enterprise", p: null, d: "For security-reviewed rollouts", f: ["Audit logs", "Data residency", "Custom SLA"] },
  ];
  return (
    <div className={wrap}>
      <SiteNav active="Pricing" />
      <div className="px-8 pt-7">
        <div className="flex items-end justify-between">
          <div>
            <p className="i-display text-[30px] leading-tight">Simple pricing that scales with you</p>
            <p className="mt-1 text-[12.5px] text-[#475467]">Every plan includes unlimited dashboards and a 14-day trial.</p>
          </div>
          <button type="button" onClick={() => setAnnual((a) => !a)} className="flex items-center rounded-[8px] border border-[#e4e7ec] bg-[#f6f7f9] p-0.5 text-[11.5px] font-medium" aria-label="Switch between monthly and annual billing">
            <span className={cn("rounded-[6px] px-3 py-1.5 transition-colors", !annual ? "bg-white shadow-sm" : "text-[#667085]")}>Monthly</span>
            <span className={cn("rounded-[6px] px-3 py-1.5 transition-colors", annual ? "bg-white shadow-sm" : "text-[#667085]")}>
              Annual <span className="text-[#2f54eb]">save 20%</span>
            </span>
          </button>
        </div>
        <div className="mt-6 grid grid-cols-3 overflow-hidden rounded-[10px] border border-[#e4e7ec]">
          {plans.map((pl, k) => (
            <div key={pl.n} className={cn("relative p-5", k > 0 && "border-l border-[#e4e7ec]", k === 1 && "bg-[#f8f9ff]")}>
              {k === 1 && <span className="absolute inset-x-0 top-0 h-[3px] bg-[#2f54eb]" />}
              <p className="text-[13px] font-semibold">{pl.n}</p>
              <p className="mt-0.5 text-[11px] text-[#667085]">{pl.d}</p>
              <p className="i-display mt-4 text-[32px] leading-none tabular-nums">
                {pl.p === null ? "Custom" : `$${annual ? Math.round(pl.p * 0.8) : pl.p}`}
                {pl.p !== null && pl.p > 0 && <span className="text-[12px] font-normal text-[#667085]"> per seat / mo</span>}
              </p>
              <span className={cn(k === 1 ? solid : ghost, "mt-5 w-full")}>{k === 2 ? "Talk to sales" : "Start free trial"}</span>
              <div className="mt-5 space-y-2 border-t border-[#eaecf0] pt-4">
                {pl.f.map((x) => (
                  <p key={x} className="flex items-center gap-2 text-[12px] text-[#344054]">
                    <Check className="h-3.5 w-3.5 text-[#2f54eb]" strokeWidth={2.5} /> {x}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[#667085]">Switch to monthly billing to see the price change.</p>
      </div>
    </div>
  );
}

function Preview({ i }: PreviewProps) {
  if (i === 0)
    return (
      <div className={wrap}>
        <SiteNav active="Product" />
        <div className="grid grid-cols-[1.05fr_1fr] gap-8 px-8 pt-9">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e4e7ec] px-2.5 py-1 text-[11px] text-[#475467]">
              <span className="rounded-full bg-[#eef2ff] px-1.5 text-[10px] font-semibold text-[#2f54eb]">New</span> Warehouse-native metrics
            </span>
            <p className="i-display mt-4 text-[36px] leading-[1.05]">Product analytics your whole team can trust</p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#475467]">Northwind turns raw events in your warehouse into metrics, funnels and experiments that product, sales and finance read the same way.</p>
            <div className="mt-5 flex gap-2.5">
              <span className={solid}>Start free trial</span>
              <span className={ghost}>Book a demo</span>
            </div>
            <p className="mt-3 text-[11px] text-[#667085]">14 days free. No credit card required.</p>
          </div>
          <div className="mt-2 rounded-[10px] border border-[#e4e7ec] p-4 shadow-[0_12px_32px_-16px_rgba(16,24,40,0.18)]">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">Activation rate</span>
              <span className="rounded-[5px] bg-[#ecfdf3] px-1.5 py-0.5 font-medium text-[#067647]">+4.1 pts</span>
            </div>
            <p className="i-display mt-1 text-[26px] tabular-nums">42.8%</p>
            <svg viewBox="0 0 300 110" className="mt-2 h-[110px] w-full" aria-hidden>
              {[20, 50, 80].map((y) => (
                <path key={y} d={`M0 ${y} H300`} stroke="#f2f4f7" />
              ))}
              <path d="M0 92 L30 86 L60 88 L90 74 L120 77 L150 62 L180 58 L210 49 L240 44 L270 31 L300 26" fill="none" stroke="#2f54eb" strokeWidth="2" />
              <path d="M0 98 L30 95 L60 96 L90 90 L120 91 L150 86 L180 84 L210 82 L240 80 L270 76 L300 74" fill="none" stroke="#98a2b3" strokeWidth="1.5" strokeDasharray="3 4" />
            </svg>
            <div className="mt-1 flex gap-4 text-[10.5px] text-[#667085]">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-[#2f54eb]" /> This quarter
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-[#98a2b3]" /> Last quarter
              </span>
            </div>
          </div>
        </div>
        <div className="mx-8 mt-8 grid grid-cols-3 border-t border-[#eaecf0] pt-5">
          {[
            ["One definition per metric", "Shared, versioned and reviewed in code."],
            ["Runs in your warehouse", "Snowflake, BigQuery and Postgres."],
            ["Experiments built in", "Ship, measure and roll back safely."],
          ].map(([t, d], k) => (
            <div key={t} className={cn("pr-4", k > 0 && "border-l border-[#eaecf0] pl-4")}>
              <p className="text-[12.5px] font-semibold">{t}</p>
              <p className="mt-1 text-[11.5px] leading-snug text-[#667085]">{d}</p>
            </div>
          ))}
        </div>
      </div>
    );
  if (i === 1) return <Pricing />;
  if (i === 2)
    return (
      <div className={wrap}>
        <SiteNav />
        <div className="grid grid-cols-[1.25fr_1fr] gap-7 px-8 pt-7">
          <div>
            <p className="text-[12px] font-medium text-[#2f54eb]">Trust center</p>
            <p className="i-display mt-1 text-[28px] leading-tight">Security at {PRODUCT}</p>
            <p className="mt-1.5 text-[12.5px] text-[#475467]">How we protect your data, and the documents your security team will ask for.</p>
            <div className="mt-5 divide-y divide-[#eaecf0] rounded-[10px] border border-[#e4e7ec]">
              {[
                [Lock, "Encryption", "AES-256 at rest, TLS 1.2+ in transit"],
                [KeyRound, "Single sign-on", "SAML SSO and SCIM provisioning"],
                [Server, "Data residency", "US and EU hosting regions"],
                [Activity, "Availability", "Public status page and uptime history"],
                [Users, "Subprocessors", "Full list, with change notices"],
              ].map(([I, t, d]) => {
                const Icon = I as typeof Lock;
                return (
                  <div key={t as string} className="flex items-center gap-3 px-4 py-2.5">
                    <Icon className="h-4 w-4 text-[#475467]" />
                    <span className="w-[108px] text-[12.5px] font-semibold">{t as string}</span>
                    <span className="flex-1 text-[11.5px] text-[#475467]">{d as string}</span>
                    <Check className="h-4 w-4 text-[#067647]" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-[10px] border border-[#e4e7ec] bg-[#f9fafb] p-5">
            <p className="text-[13px] font-semibold">Request security documents</p>
            <p className="mt-1 text-[11.5px] leading-snug text-[#475467]">Policies, penetration test summary and questionnaire answers, shared under NDA.</p>
            <div className="mt-4 space-y-3 text-[12px]">
              <div>
                <p className="mb-1 text-[11px] font-medium text-[#344054]">Work email</p>
                <div className="flex h-9 items-center rounded-[7px] border border-[#2f54eb] bg-white px-3 ring-4 ring-[#2f54eb]/10">jordan@company.com</div>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-medium text-[#344054]">Documents</p>
                <div className="flex h-9 items-center justify-between rounded-[7px] border border-[#d0d5dd] bg-white px-3">
                  Security questionnaire <ChevronDown className="h-3.5 w-3.5 text-[#667085]" />
                </div>
              </div>
            </div>
            <span className={cn(solid, "mt-5 w-full")}>Request documents</span>
            <p className="mt-3 text-[10.5px] text-[#667085]">Most requests are answered within one business day.</p>
          </div>
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "grid grid-cols-[190px_1fr]")}>
        <div className="border-r border-[#eaecf0] bg-[#fcfcfd] p-4 text-[12px]">
          <p className="flex items-center gap-2 px-2 text-[13px] font-semibold">
            <Mark className="h-4 w-4" /> Docs
          </p>
          <div className="mt-3 flex h-8 items-center gap-2 rounded-[7px] border border-[#e4e7ec] bg-white px-2.5 text-[11.5px] text-[#98a2b3]">
            <Search className="h-3.5 w-3.5" /> Search docs
          </div>
          <p className="mb-1.5 mt-5 px-2 text-[11px] font-medium text-[#667085]">Get started</p>
          {["Introduction", "Quickstart", "Authentication", "Tracking events"].map((t, k) => (
            <p key={t} className={cn("rounded-[6px] px-2 py-1.5", k === 1 ? "bg-[#eef2ff] font-medium text-[#2f54eb]" : "text-[#344054]")}>
              {t}
            </p>
          ))}
          <p className="mb-1.5 mt-4 px-2 text-[11px] font-medium text-[#667085]">Reference</p>
          {["REST API", "SDKs", "Webhooks"].map((t) => (
            <p key={t} className="rounded-[6px] px-2 py-1.5 text-[#344054]">
              {t}
            </p>
          ))}
        </div>
        <div className="px-8 py-6">
          <p className="text-[11px] text-[#667085]">Get started / Quickstart</p>
          <p className="i-display mt-2 text-[28px]">Quickstart</p>
          <p className="mt-2 max-w-[460px] text-[12.5px] leading-relaxed text-[#475467]">Install the SDK, add your project key, and send your first event. It takes about five minutes.</p>
          <div className="mt-5 overflow-hidden rounded-[9px] border border-[#e4e7ec]">
            <div className="flex items-center justify-between border-b border-[#e4e7ec] bg-[#f9fafb] px-3.5 py-2 text-[11px]">
              <span className="flex gap-4">
                <span className="font-medium text-[#101828]">Node.js</span>
                <span className="text-[#667085]">Python</span>
                <span className="text-[#667085]">cURL</span>
              </span>
              <Copy className="h-3.5 w-3.5 text-[#667085]" />
            </div>
            <pre className="i-mono bg-white px-4 py-3.5 text-[12px] leading-[1.8] text-[#344054]">
              <span className="text-[#98a2b3]">// npm install @northwind/sdk</span>
              {"\n"}
              <span className="text-[#2f54eb]">import</span> {"{ Northwind }"} <span className="text-[#2f54eb]">from</span> <span className="text-[#067647]">"@northwind/sdk"</span>;{"\n\n"}
              <span className="text-[#2f54eb]">const</span> nw = <span className="text-[#2f54eb]">new</span> Northwind({"{"} key: process.env.NW_KEY {"}"});{"\n"}
              <span className="text-[#2f54eb]">await</span> nw.track(<span className="text-[#067647]">"signup_completed"</span>, {"{"} plan: <span className="text-[#067647]">"growth"</span> {"}"});
            </pre>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-[9px] border border-[#e4e7ec] px-4 py-3 text-[12px]">
            <span>
              <span className="block text-[11px] text-[#667085]">Next</span>
              <span className="font-semibold">Authentication</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#667085]" />
          </div>
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className={cn(wrap, "grid grid-cols-[170px_1fr]")}>
        <div className="border-r border-[#eaecf0] bg-[#fcfcfd] p-4 text-[12px]">
          <p className="mb-4 flex items-center gap-2 px-2 text-[13px] font-semibold">
            <Mark className="h-4 w-4" /> {PRODUCT}
          </p>
          {["Overview", "Metrics", "Funnels", "Experiments", "Accounts", "Settings"].map((t, k) => (
            <p key={t} className={cn("rounded-[6px] px-2 py-1.5", k === 0 ? "bg-[#f2f4f7] font-medium" : "text-[#475467]")}>
              {t}
            </p>
          ))}
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-[17px] font-semibold">Overview</p>
            <div className="flex rounded-[7px] border border-[#e4e7ec] p-0.5 text-[11px]">
              {["7 days", "30 days", "Quarter"].map((x, k) => (
                <span key={x} className={cn("rounded-[5px] px-2.5 py-1", k === 1 ? "bg-[#f2f4f7] font-medium" : "text-[#667085]")}>
                  {x}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 divide-x divide-[#eaecf0] rounded-[9px] border border-[#e4e7ec]">
            {[
              ["Weekly active users", "12,480", "+8.2%"],
              ["Trial to paid", "18.4%", "+1.1 pts"],
              ["Net revenue retention", "112%", "+3 pts"],
            ].map(([k, v, d]) => (
              <div key={k} className="px-4 py-3">
                <p className="text-[11px] text-[#667085]">{k}</p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="text-[20px] font-semibold tabular-nums">{v}</span>
                  <span className="text-[10.5px] font-medium text-[#067647]">{d}</span>
                </p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-[9px] border border-[#e4e7ec] px-4 pb-2 pt-3">
            <p className="text-[11.5px] font-medium">Weekly active users</p>
            <svg viewBox="0 0 560 130" className="mt-1 h-[130px] w-full" aria-hidden>
              {[25, 60, 95].map((y) => (
                <path key={y} d={`M28 ${y} H560`} stroke="#f2f4f7" />
              ))}
              {["15k", "10k", "5k"].map((t, k) => (
                <text key={t} x="0" y={28 + k * 35} fontSize="10" fill="#98a2b3">
                  {t}
                </text>
              ))}
              {Array.from({ length: 13 }, (_, k) => {
                const h = [52, 55, 58, 54, 62, 66, 64, 71, 74, 72, 79, 83, 86][k];
                return <rect key={k} x={40 + k * 40} y={120 - h} width="22" height={h} rx="3" fill={k === 12 ? "#2f54eb" : "#d6defe"} />;
              })}
            </svg>
          </div>
          <div className="mt-3 rounded-[9px] border border-[#e4e7ec] text-[11.5px]">
            {[
              ["Acme Logistics", "Enterprise", "1,204 seats", "Healthy"],
              ["Brightline Health", "Growth", "312 seats", "Expanding"],
            ].map((r, k) => (
              <div key={r[0]} className={cn("grid grid-cols-[1.4fr_1fr_1fr_auto] items-center px-4 py-2", k > 0 && "border-t border-[#eaecf0]")}>
                <span className="font-medium">{r[0]}</span>
                <span className="text-[#475467]">{r[1]}</span>
                <span className="tabular-nums text-[#475467]">{r[2]}</span>
                <span className="rounded-[5px] bg-[#ecfdf3] px-1.5 py-0.5 text-[10.5px] font-medium text-[#067647]">{r[3]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  return (
    <div className={wrap}>
      <SiteNav />
      <div className="px-8 pt-7">
        <div className="flex items-end justify-between">
          <div>
            <p className="i-display text-[28px] leading-tight">Guides for data and product teams</p>
            <p className="mt-1 text-[12.5px] text-[#475467]">Written around the questions buyers search, and linked to the features that answer them.</p>
          </div>
          <div className="flex h-9 w-[190px] items-center gap-2 rounded-[7px] border border-[#d0d5dd] px-3 text-[11.5px] text-[#98a2b3]">
            <Search className="h-3.5 w-3.5" /> Search guides
          </div>
        </div>
        <div className="mt-5 flex gap-2 text-[11.5px]">
          {["All", "Metrics", "Experiments", "Retention", "Data stack"].map((x, k) => (
            <span key={x} className={cn("rounded-full border px-3 py-1", k === 0 ? "border-[#101828] bg-[#101828] text-white" : "border-[#e4e7ec] text-[#475467]")}>
              {x}
            </span>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-5">
          {[
            ["Retention", "How to define an active user your whole company agrees on", "8 min read", "Metrics"],
            ["Experiments", "Sample sizes for B2B experiments with low traffic", "11 min read", "Experiments"],
            ["Data stack", "Warehouse-native analytics vs. event pipelines", "9 min read", "Comparison"],
          ].map(([tag, t, m, f], k) => (
            <div key={t}>
              <div className={cn("flex aspect-[16/9] items-end rounded-[9px] border border-[#e4e7ec] p-3", ["bg-[#eef2ff]", "bg-[#f2f4f7]", "bg-[#f0f9ff]"][k])}>
                <svg viewBox="0 0 120 40" className="h-10 w-full" aria-hidden>
                  <path d={["M0 34 L20 30 L40 31 L60 22 L80 18 L100 12 L120 8", "M0 20 H120 M0 10 H70", "M0 30 H40 V18 H80 V8 H120"][k]} fill="none" stroke="#2f54eb" strokeWidth="2" />
                </svg>
              </div>
              <p className="mt-2.5 text-[11px] font-medium text-[#2f54eb]">{tag}</p>
              <p className="mt-0.5 text-[13px] font-semibold leading-snug">{t}</p>
              <p className="mt-1.5 text-[11px] text-[#667085]">
                {m}, links to {f}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const technology: IndustryTheme = {
  key: "technology",
  fontHref: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap",
  vars: {
    "--i-bg": "#ffffff",
    "--i-fg": INK,
    "--i-muted": "#475467",
    "--i-accent": "#2f54eb",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#e4e7ec",
    "--i-soft": "#f6f7f9",
    "--i-display": "'Geist', system-ui, sans-serif",
    "--i-display-weight": "600",
    "--i-display-track": "-0.035em",
    "--i-body": "'Geist', system-ui, sans-serif",
    "--i-mono": "'Geist Mono', ui-monospace, monospace",
    "--i-r": "12px",
    "--i-btn": "8px",
  },
  Hero,
  Preview,
  stage: { url: "northwind.dev" },
  fixes: [0, 3, 2, 4],
  labels: {
    problems: { kicker: "", title: "Where software companies lose deals online", intro: "Strong products still lose buyers to unclear positioning, slow release cycles and missing security answers. Pick an issue to see how we fix it." },
    capabilities: { kicker: "", title: "Every surface a software buyer touches", intro: "Marketing site, pricing, trust center, docs and the app itself, designed as one system and engineered by senior developers." },
    research: "What the research says",
    work: "Work for technology companies",
    pricing: { kicker: "", title: "Clear starting prices" },
    faq: "Questions from founders and product teams",
    cta: { title: "Ship a website as good as your product", body: "Book a free consultation. We'll review your positioning and site, then send a written plan and a fixed price." },
  },
};
