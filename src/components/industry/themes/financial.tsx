// Financial services: the private bank. Deep green-black, brass, a newspaper serif with mono
// numerals. The hero rolls a brass wireframe terrain (Three.js) under a glass client-portal
// composition; previews include a working savings calculator and a compliance approval workflow.
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CheckCircle2, Clock3, FileCheck2, FileText, Landmark, Lock, ShieldCheck, Upload } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, Browser, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Scene3D } from "../Scene3D";
import { Avatar, Btn, Chip, Layer, Line, Parallax, Tick } from "../mock";

const loadTerrain = () => import("../three/terrain");
const FIRM = "Meridian Wealth Partners";

function TerrainFallback() {
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="none" className="h-full w-full opacity-60">
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M0 ${120 + i * 14} C200 ${90 + i * 16} 400 ${150 + i * 12} 800 ${80 + i * 15}`} fill="none" stroke="#c9a227" strokeOpacity={0.12 + i * 0.02} />
      ))}
    </svg>
  );
}

const DOCS = [
  ["2026 Tax return draft", "PDF · 2.4 MB"],
  ["Q4 portfolio statement", "PDF · 860 KB"],
  ["Signed engagement letter", "PDF · 310 KB"],
];

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Scene3D load={loadTerrain} fallback={<TerrainFallback />} className="pointer-events-none !absolute inset-x-0 bottom-0 h-[50%] [mask-image:linear-gradient(to_top,black_40%,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#ffffff_0%,rgba(255,255,255,0.92)_36%,rgba(255,255,255,0.3)_62%,transparent_85%)]" />
      <Container className="relative grid items-center gap-16 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
        <HeroCopy {...props} h1Class="text-[2.6rem] leading-[1.02] sm:text-[3.6rem] xl:text-[4.3rem]" accentClass="italic text-[color:var(--i-accent)]" />
        <Parallax className="relative h-[460px] sm:h-[520px]">
          <Layer depth={8} className="absolute right-0 top-0 w-[92%]">
            <Browser url="portal.meridianwealth.com">
              <div className="grid grid-cols-[150px_1fr] bg-white text-[#10231b]">
                <div className="space-y-1 border-r border-[#e7e1d3] p-3 text-[11.5px]">
                  <p className="i-display px-2 pb-3 pt-1 text-[15px] text-[#9a7414]">Meridian</p>
                  {["Overview", "Documents", "Messages", "Billing"].map((n, k) => (
                    <p key={n} className={cn("rounded px-2 py-1.5", k === 1 ? "bg-[#0f5132]/10 text-[#0f5132]" : "text-[#646d66]")}>
                      {n}
                    </p>
                  ))}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="i-display text-[20px]">Secure documents</p>
                    <span className="i-mono flex items-center gap-1.5 text-[10px] text-emerald-700">
                      <Lock className="h-3 w-3" /> Encrypted
                    </span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {DOCS.map(([n, m]) => (
                      <div key={n} className="flex items-center gap-3 rounded border border-[#e7e1d3] bg-[#faf8f2] px-3 py-2.5">
                        <FileText className="h-4 w-4 text-[#9a7414]" />
                        <div className="flex-1">
                          <p className="text-[12px]">{n}</p>
                          <p className="i-mono text-[9.5px] text-[#737b74]">{m}</p>
                        </div>
                        <Lock className="h-3.5 w-3.5 text-[#8b938c]" />
                      </div>
                    ))}
                    <div className="rounded border border-dashed border-[#c9a227]/40 px-3 py-3">
                      <p className="flex items-center gap-2 text-[11.5px] text-[#3d4a43]">
                        <Upload className="h-3.5 w-3.5 text-[#9a7414]" /> W-2_2026.pdf
                      </p>
                      <div className="mt-2 h-1 overflow-hidden rounded bg-[#efeadd]">
                        <div className="ix-progress h-full bg-[#c9a227]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Browser>
          </Layer>
          <Layer depth={26} delay={0.3} className="absolute bottom-2 left-0 w-[52%] min-w-[260px]">
            <div className="rounded-md border border-[#c9a227]/30 bg-white/95 p-5 shadow-[0_40px_80px_-30px_rgba(16,35,27,0.35)] backdrop-blur">
              <p className="i-mono text-[10px] uppercase tracking-[0.22em] text-[#9a7414]">Content approval</p>
              <p className="i-display mt-2 text-[18px]">“Year-end tax planning checklist”</p>
              <div className="mt-4 space-y-2 text-[12px]">
                {[
                  ["Drafted", true],
                  ["Compliance review", true],
                  ["Approved to publish", false],
                ].map(([t, done]) => (
                  <p key={t as string} className="flex items-center gap-2">
                    {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Clock3 className="h-4 w-4 text-[#9a7414]" />}
                    <span className={cn(!done && "text-[#0f5132]")}>{t as string}</span>
                  </p>
                ))}
              </div>
            </div>
          </Layer>
          <Layer depth={36} delay={0.55} className="absolute right-4 top-[56%] w-[220px]">
            <div className="flex items-center gap-3 rounded-md border border-[#e7e1d3] bg-white p-3.5 text-[#10231b] shadow-[0_30px_60px_-24px_rgba(16,35,27,0.35)]" style={{ ["--dur" as string]: "7s" }}>
              <ShieldCheck className="h-8 w-8 text-[#0f5132]" strokeWidth={1.6} />
              <div>
                <p className="text-[12.5px] font-semibold">Upload complete</p>
                <p className="text-[10.5px] opacity-60">Shared only with your advisor</p>
              </div>
            </div>
          </Layer>
        </Parallax>
      </Container>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
function Calculator() {
  const [monthly, setMonthly] = useState(800);
  const [years, setYears] = useState(25);
  const rate = 0.06;
  const series = useMemo(() => {
    const out: number[] = [];
    let v = 0;
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) v = v * (1 + rate / 12) + monthly;
      out.push(v);
    }
    return out;
  }, [monthly, years]);
  const total = series[series.length - 1] ?? 0;
  const max = Math.max(...series, 1);
  const fmt = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  return (
    <div className="grid h-full grid-cols-[300px_1fr] gap-6 bg-white p-8 text-[#10231b]">
      <div>
        <p className="i-mono text-[10px] uppercase tracking-[0.22em] text-[#9a7414]">Retirement estimator</p>
        <p className="i-display mt-2 text-[26px] leading-tight">See what saving steadily can grow to</p>
        <label className="mt-6 block text-[12px]">
          <span className="flex justify-between text-[#4f5a53]">
            Monthly contribution <b className="i-mono text-[#10231b]">{fmt(monthly)}</b>
          </span>
          <input type="range" min={100} max={3000} step={50} value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} className="mt-2 w-full accent-[#c9a227]" aria-label="Monthly contribution" />
        </label>
        <label className="mt-5 block text-[12px]">
          <span className="flex justify-between text-[#4f5a53]">
            Years invested <b className="i-mono text-[#10231b]">{years}</b>
          </span>
          <input type="range" min={5} max={40} value={years} onChange={(e) => setYears(Number(e.target.value))} className="mt-2 w-full accent-[#c9a227]" aria-label="Years invested" />
        </label>
        <p className="mt-5 text-[11px] text-[#737b74]">Try it: drag the sliders. Assumes a 6% annual return, compounded monthly. Illustration only, not investment advice.</p>
      </div>
      <div className="flex flex-col rounded border border-[#e7e1d3] bg-[#faf8f2] p-5">
        <p className="text-[12px] text-[#646d66]">Estimated balance</p>
        <p className="i-display text-[46px] leading-none text-[#0f5132]">{fmt(total)}</p>
        <div className="mt-5 flex flex-1 items-end gap-[3px]">
          {series.map((v, k) => (
            <span key={k} className="flex-1 rounded-t-sm bg-gradient-to-t from-[#c9a227]/30 to-[#c9a227] transition-[height] duration-300" style={{ height: `${(v / max) * 100}%` }} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[#e7e1d3] pt-4">
          <span className="text-[11.5px] text-[#646d66]">Want a plan built around your goals?</span>
          <Btn className="h-8 px-4 text-[11px]">Book an intro call</Btn>
        </div>
      </div>
    </div>
  );
}

function Card({ t, done, active }: { t: string; done?: boolean; active?: boolean }) {
  return (
    <div className={cn("mt-2 rounded border p-2.5", active ? "border-[#c9a227] bg-[#fbf5e2] shadow-[0_14px_30px_-12px_rgba(201,162,39,0.6)]" : "border-[#e7e1d3] bg-white")}>
      <p className="text-[11.5px]">{t}</p>
      <p className="i-mono mt-1.5 flex items-center gap-1 text-[9.5px] text-[#737b74]">
        {done ? <CheckCircle2 className="h-3 w-3 text-emerald-600" /> : <Clock3 className="h-3 w-3" />} {done ? "Live" : active ? "Reviewer: MR" : "Draft"}
      </p>
    </div>
  );
}

function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-white text-[#10231b] [--m-r:4px] [--m-btn:3px]";
  if (i === 0)
    return (
      <div className={wrap}>
        <div className="flex items-center justify-between border-b border-[#e7e1d3] px-7 py-4 text-[12px]">
          <span className="i-display text-[17px] text-[#9a7414]">{FIRM}</span>
          <span className="flex gap-6 text-[#646d66]">
            <span>Services</span>
            <span>Our team</span>
            <span>Insights</span>
            <span>Client login</span>
          </span>
        </div>
        <div className="px-8 py-8">
          <p className="i-mono text-[10px] uppercase tracking-[0.24em] text-[#9a7414]">Fee-only financial planning</p>
          <p className="i-display mt-3 max-w-lg text-[40px] leading-[1.02]">
            Wealth, managed with <em className="text-[#9a7414]">clarity</em>
          </p>
          <div className="mt-4 max-w-md space-y-1.5 text-[#10231b]">
            <Line w="94%" />
            <Line w="72%" />
          </div>
          <div className="mt-6 flex gap-3">
            <Btn>Schedule an intro call</Btn>
            <Btn solid={false} className="border-[#ddd5c3]">
              How we're paid
            </Btn>
          </div>
          <div className="mt-8 grid grid-cols-4 gap-px overflow-hidden rounded border border-[#e7e1d3] bg-[#efeadd]">
            {[
              [BadgeCheck, "Fiduciary standard"],
              [Landmark, "Registered advisers"],
              [FileCheck2, "Transparent fees"],
              [ShieldCheck, "Secure client portal"],
            ].map(([I, t]) => {
              const Icon = I as typeof Landmark;
              return (
                <div key={t as string} className="flex items-center gap-2.5 bg-white px-4 py-4 text-[12px]">
                  <Icon className="h-4 w-4 text-[#9a7414]" /> {t as string}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  if (i === 1)
    return (
      <div className={cn(wrap, "grid grid-cols-[1fr_250px] gap-6 p-8")}>
        <div>
          <p className="i-display text-[26px]">Your document vault</p>
          <div className="mt-4 space-y-2">
            {[...DOCS, ["Estate plan summary", "PDF · 1.1 MB"]].map(([n, m]) => (
              <div key={n} className="flex items-center gap-3 rounded border border-[#e7e1d3] bg-[#faf8f2] px-4 py-3">
                <FileText className="h-5 w-5 text-[#9a7414]" />
                <div className="flex-1">
                  <p className="text-[13px]">{n}</p>
                  <p className="i-mono text-[10px] text-[#737b74]">{m}</p>
                </div>
                <span className="i-mono flex items-center gap-1 text-[10px] text-emerald-700">
                  <Lock className="h-3 w-3" /> Encrypted
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded border border-dashed border-[#c9a227]/50 p-5 text-center">
            <Upload className="mx-auto h-5 w-5 text-[#9a7414]" />
            <p className="mt-2 text-[12.5px]">Drop files to share securely</p>
            <div className="mx-auto mt-3 h-1.5 w-2/3 overflow-hidden rounded bg-[#efeadd]">
              <div className="ix-progress h-full bg-[#c9a227]" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <p className="i-mono text-[10px] uppercase tracking-[0.22em] text-[#646d66]">Who can see this</p>
          {[
            ["Client", "AJ", 40],
            ["Advisor", "MR", 160],
            ["Tax team", "TT", 210],
          ].map(([r, ini, h]) => (
            <div key={r as string} className="flex items-center gap-3 rounded border border-[#e7e1d3] px-3 py-2.5">
              <Avatar initials={ini as string} hue={h as number} size={30} />
              <span className="flex-1 text-[12.5px]">{r as string}</span>
              <Tick className="h-4 w-4" />
            </div>
          ))}
          <p className="pt-2 text-[11px] leading-relaxed text-[#737b74]">Files go to your client portal, not email. Shared links expire automatically.</p>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className={cn(wrap, "p-7")}>
        <div className="flex items-center justify-between">
          <p className="i-display text-[24px]">Content workflow</p>
          <span className="i-mono text-[10.5px] text-[#646d66]">Every change reviewed before it goes live</span>
        </div>
        <div className="relative mt-5 grid grid-cols-4 gap-3">
          {["Draft", "Compliance review", "Approved", "Published"].map((col, k) => (
            <div key={col} className="h-[300px] rounded border border-[#e7e1d3] bg-[#faf8f2] p-3">
              <p className="i-mono flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#646d66]">
                {col} <span>{[2, 1, 0, 3][k]}</span>
              </p>
              {k === 0 && ["Market update: Q1", "Roth conversion explainer"].map((t) => <Card key={t} t={t} />)}
              {k === 3 && ["Fee schedule", "About our process", "Tax-season checklist"].map((t) => <Card key={t} t={t} done />)}
            </div>
          ))}
          <motion.div className="absolute top-9 w-[calc(25%-18px)]" initial={{ left: "calc(25% + 6px)" }} animate={{ left: ["calc(25% + 6px)", "calc(25% + 6px)", "calc(50% + 6px)", "calc(50% + 6px)"] }} transition={{ duration: 4, times: [0, 0.35, 0.6, 1], repeat: Infinity, repeatDelay: 1.5 }}>
            <Card t="Year-end planning guide" active />
          </motion.div>
        </div>
        <div className="mt-4 flex items-center gap-4 rounded border border-[#e7e1d3] px-4 py-3 text-[11.5px]">
          <span className="i-mono text-[#9a7414]">v3</span>
          <span className="text-[#4f5a53]">Approved by compliance · reviewer notes attached · previous versions kept</span>
          <ArrowRight className="ml-auto h-4 w-4 text-[#737b74]" />
        </div>
      </div>
    );
  if (i === 3) return <Calculator />;
  if (i === 4)
    return (
      <div className={cn(wrap, "p-8")}>
        <p className="i-display text-[24px]">Pages for every service and audience</p>
        <div className="relative mt-4 h-[380px]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 740 380" preserveAspectRatio="none">
            {[
              [118, 72],
              [622, 72],
              [89, 308],
              [651, 308],
              [370, 350],
              [370, 30],
            ].map(([x, y], k) => (
              <path key={k} className="ix-flow" d={`M370 190 L${x} ${y}`} stroke="#c9a227" strokeOpacity="0.55" strokeWidth="1.2" />
            ))}
          </svg>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded border border-[#c9a227] bg-[#fbf5e2] px-6 py-4 text-center shadow-[0_20px_50px_-20px_rgba(154,116,20,0.5)]">
            <p className="i-mono text-[9.5px] uppercase tracking-[0.2em] text-[#9a7414]">Service hub</p>
            <p className="i-display text-[20px]">Small-business tax</p>
          </div>
          {[
            ["S-corp vs. LLC", 16, 19],
            ["Quarterly estimates", 84, 19],
            ["Payroll tax basics", 12, 81],
            ["Deductions checklist", 88, 81],
            ["Year-end planning", 50, 92],
            ["For restaurant owners", 50, 8],
          ].map(([t, x, y]) => (
            <span key={t as string} className="absolute -translate-x-1/2 -translate-y-1/2 rounded border border-[#ddd5c3] bg-white px-3 py-2 text-[11.5px]" style={{ left: `${x}%`, top: `${y}%` }}>
              {t as string}
            </span>
          ))}
        </div>
      </div>
    );
  return (
    <div className={cn(wrap, "p-8")}>
      <div className="flex items-center justify-between">
        <p className="i-display text-[26px]">Simple, transparent pricing</p>
        <div className="flex rounded-full border border-[#ddd5c3] p-1 text-[11px]">
          <span className="rounded-full bg-[#0f5132] px-3 py-1 font-semibold text-white">Monthly</span>
          <span className="px-3 py-1 text-[#4f5a53]">Annual</span>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          ["Starter", "$29", ["Up to 3 accounts", "Bank sync", "Email support"]],
          ["Growth", "$79", ["Unlimited accounts", "Forecasting", "Priority support"]],
          ["Enterprise", "Custom", ["SSO & audit log", "Dedicated manager", "Custom contracts"]],
        ].map(([n, p, f], k) => (
          <div key={n as string} className={cn("rounded border p-5", k === 1 ? "border-[#0f5132] bg-[#0f5132]/[0.04] shadow-[0_30px_60px_-36px_rgba(15,81,50,0.5)]" : "border-[#e7e1d3]")}>
            <p className="text-[12px] font-semibold">{n as string}</p>
            <p className="i-display mt-2 text-[34px] leading-none">
              {p as string}
              {p !== "Custom" && <span className="text-[12px] text-[#646d66]"> /mo</span>}
            </p>
            <div className="mt-4 space-y-2">
              {(f as string[]).map((x) => (
                <p key={x} className="flex items-center gap-2 text-[12px] text-[#3d4a43]">
                  <Tick className="h-4 w-4" /> {x}
                </p>
              ))}
            </div>
            <Btn solid={k === 1} className={cn("mt-5 h-8 w-full text-[11px]", k !== 1 && "border-[#ddd5c3]")}>
              {k === 2 ? "Talk to sales" : "Start free trial"}
            </Btn>
          </div>
        ))}
      </div>
      <div className="mt-5 flex gap-2">
        {["Security overview", "Data encryption", "Status page", "API docs"].map((t) => (
          <Chip key={t} className="border-[#ddd5c3] text-[#3d4a43]">
            {t}
          </Chip>
        ))}
      </div>
    </div>
  );
}

export const financial: IndustryTheme = {
  key: "financial",
  fontHref: "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap",
  vars: {
    "--i-bg": "#ffffff",
    "--i-fg": "#10231b",
    "--i-muted": "#56625a",
    "--i-accent": "#0f5132",
    "--i-accent2": "#c9a227",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#e5e4dc",
    "--i-soft": "#f4f5f1",
    "--i-display": "'Newsreader', Georgia, serif",
    "--i-display-weight": "450",
    "--i-display-track": "-0.02em",
    "--i-body": "'IBM Plex Sans', system-ui, sans-serif",
    "--i-mono": "'IBM Plex Mono', ui-monospace, monospace",
    "--i-r": "6px",
    "--i-btn": "4px",
    "--i-grain": "0.03",
  },
  Hero,
  Preview,
  stage: { url: "meridianwealth.com" },
  fixes: [0, 2, 1, 5],
  problemLabel: (i) => `Finding F-00${i + 1}`,
  labels: {
    problems: { kicker: "Audit findings", title: "What we find when we review financial firm websites", intro: "Four issues that cost advisors, accountants and fintech companies trust, each matched to the capability that resolves it." },
    capabilities: { kicker: "Capabilities", title: "Built for firms where trust is the product", intro: "Secure client experiences, compliance-friendly publishing and tools that show your expertise before the first meeting." },
    research: "The numbers behind it",
    work: "Work in financial services",
    pricing: { kicker: "Transparent pricing", title: "Clear starting prices" },
    faq: "Questions financial firms ask",
    cta: { title: "A website as trustworthy as your firm.", body: "Book a free consultation. We'll review your current site and send a written plan and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#c9a227] opacity-20 blur-[110px]" />
      <svg className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 1200 500" preserveAspectRatio="none">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M0 ${300 + i * 16} C300 ${240 + i * 18} 700 ${360 + i * 10} 1200 ${220 + i * 18}`} fill="none" stroke="#c9a227" strokeOpacity={0.15 + i * 0.03} />
        ))}
      </svg>
    </>
  ),
};
