// Construction: the modern general contractor. Concrete, asphalt and safety yellow, a heavy
// condensed display face, hard geometry. The hero is an architect's blueprint sheet with a Three.js
// tower rising under a slewing crane, with bid and project cards in parallax; previews include a
// filterable portfolio and a working bid form.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, BadgeCheck, Building2, Check, FileText, HardHat, MapPin, MessageSquare, Phone, ShieldCheck, Star, Upload } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, PhoneFrame, chip, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Scene3D } from "../Scene3D";
import { Btn, Chip, Click, Cursor, Field, Layer, Line, Parallax, Select, Tick } from "../mock";

const loadTower = () => import("../three/tower");
const CO = "Ironline Builders";
const Y = "#facc15";

function BlueprintFallback() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <g fill="none" stroke="#1e40af" strokeWidth="1" opacity="0.7">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={140} y={250 - i * 20} width={120} height={18} />
        ))}
        <path d="M290 250 V40 H120 M290 40 H330" stroke={Y} />
      </g>
    </svg>
  );
}

function Sheet({ page }: { page: SectionProps["page"] }) {
  return (
    <div className="relative overflow-hidden rounded-[4px] border border-[#c9d6ef] bg-[#f4f7fd] shadow-[0_60px_120px_-50px_rgba(30,58,138,0.45)]">
      <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "linear-gradient(rgba(30,64,175,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(30,64,175,0.08) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
      <Scene3D load={loadTower} fallback={<BlueprintFallback />} className="aspect-[4/3.3] w-full" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 400 330" preserveAspectRatio="none" aria-hidden>
        <g stroke="#1e40af" strokeWidth="0.7" fill="none" opacity="0.6">
          <path d="M22 290 V40 M16 40 H28 M16 290 H28" />
          <path d="M60 314 H250 M60 308 V320 M250 308 V320" />
        </g>
        <g transform="translate(366 36)" stroke={Y} fill="none">
          <circle r="13" />
          <path d="M0 -9 L4.5 7 L0 3.5 L-4.5 7 Z" fill={Y} />
        </g>
      </svg>
      <div className="absolute bottom-0 right-0 grid grid-cols-2 border-l border-t border-[#1e40af]/40 bg-white/90 font-[family-name:var(--i-mono)] text-[9px] uppercase tracking-wider text-[#1e3a8a]">
        <span className="border-b border-r border-[#1e40af]/25 px-2 py-1">Sheet A-101</span>
        <span className="border-b border-[#1e40af]/25 px-2 py-1">Scale 1:1</span>
        <span className="col-span-2 px-2 py-1 text-[#a16207]">
          {page.name} · Cardinal
        </span>
      </div>
    </div>
  );
}

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 lg:pb-32 lg:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "linear-gradient(rgba(23,23,23,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(23,23,23,0.05) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <Container className="relative grid items-center gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        <HeroCopy
          {...props}
          h1Class="text-[3rem] leading-[0.92] sm:text-[4.3rem] xl:text-[5.2rem]"
          accentClass="bg-[linear-gradient(transparent_58%,#facc15_58%,#facc15_90%,transparent_90%)] box-decoration-clone px-1"
          eyebrowClass={cn(chip, "rounded-none border-[#171717] bg-[#171717] text-[#facc15] before:bg-[#facc15] [font-family:var(--i-mono)] text-[11px] uppercase tracking-[0.14em]")}
        />
        <Parallax className="relative">
          <Layer depth={6}>
            <Sheet page={props.page} />
          </Layer>
          <Layer depth={24} delay={0.35} className="absolute -bottom-10 -left-6 w-[250px] sm:-left-10">
            <div className="border-2 border-[#171717] bg-white p-4 shadow-[8px_8px_0_#171717]">
              <p className="flex items-center gap-2 font-[family-name:var(--i-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a16207]">
                <span className="h-2 w-2 rounded-full bg-[#22c55e]" /> New bid request
              </p>
              <p className="i-display mt-2 text-[22px] leading-none">Medical office build-out</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <span className="bg-[#f4f3ef] px-2 py-1.5">Katy, TX</span>
                <span className="bg-[#f4f3ef] px-2 py-1.5">Q3 start</span>
                <span className="col-span-2 bg-[#f4f3ef] px-2 py-1.5">Plans attached · 3 files</span>
              </div>
            </div>
          </Layer>
          <Layer depth={34} delay={0.55} className="absolute -right-3 -top-8 hidden w-[210px] sm:block">
            <div className="border-2 border-[#171717] bg-[#facc15] p-4 text-[#171717] shadow-[8px_8px_0_#171717]" style={{ ["--dur" as string]: "7s" }}>
              <p className="font-[family-name:var(--i-mono)] text-[10px] uppercase tracking-[0.14em]">
                Project · 2026
              </p>
              <p className="i-display mt-1 text-[20px] leading-none">Distribution center</p>
              <p className="mt-2 text-[11px] opacity-70">Tilt-wall · 120,000 sq ft</p>
            </div>
          </Layer>
        </Parallax>
      </Container>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
const PROJECTS = [
  ["Riverside Medical Pavilion", "Healthcare", "Ground-up · 3 stories", 0],
  ["Harbor Distribution Center", "Industrial", "Tilt-wall · 120k sq ft", 1],
  ["Westheimer Retail Plaza", "Retail", "Shell & tenant finish", 2],
  ["Gessner Office Renovation", "Commercial", "Occupied renovation", 3],
  ["Northpoint Clinic", "Healthcare", "Tenant build-out", 4],
  ["Bayport Cold Storage", "Industrial", "Pre-engineered metal", 5],
] as const;

function Thumb({ seed }: { seed: number }) {
  const h = [5, 3, 2, 4, 2, 3][seed];
  const id = `thumb-grid-${seed}`;
  return (
    <svg viewBox="0 0 160 90" className="h-full w-full">
      <defs>
        <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M8 0 H0 V8" fill="none" stroke="#1e40af" strokeWidth="0.25" opacity="0.35" />
        </pattern>
      </defs>
      <rect width="160" height="90" fill={["#eef3fc", "#f5f1e8", "#e9f0fb", "#f2f2ef", "#eef3fc", "#f5f1e8"][seed]} />
      <rect width="160" height="90" fill={`url(#${id})`} />
      <g stroke="#1e40af" strokeWidth="0.8" fill="none" opacity="0.75">
        {Array.from({ length: h }, (_, k) => (
          <rect key={k} x={40 - seed * 2} y={74 - (k + 1) * 12} width={80 + seed * 4} height={12} fill={k === 0 ? "rgba(30,64,175,0.06)" : "none"} />
        ))}
        <path d="M0 74 H160" />
      </g>
      <path d={`M${120 + seed} 74 V${20 - seed} H${70} M${120 + seed} ${20 - seed} H${140}`} stroke="#d99b06" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

function Portfolio() {
  const [f, setF] = useState("All");
  const shown = PROJECTS.filter((p) => f === "All" || p[1] === f);
  return (
    <div className="h-full bg-[#f4f3ef] p-7 text-[#171717]">
      <div className="flex items-end justify-between">
        <p className="i-display text-[34px] leading-none">Our projects</p>
        <div className="flex gap-1.5">
          {["All", "Healthcare", "Industrial", "Retail", "Commercial"].map((c) => (
            <button key={c} type="button" onClick={() => setF(c)} className={cn("h-8 border px-3 text-[11.5px] font-semibold transition-colors", f === c ? "border-[#171717] bg-[#171717] text-[#facc15]" : "border-black/15 hover:border-black/40")}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <motion.div layout className="mt-5 grid grid-cols-3 gap-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.div layout key={p[0]} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35 }} className="border border-black/10 bg-white">
              <div className="aspect-[16/9]">
                <Thumb seed={p[3]} />
              </div>
              <div className="p-3">
                <p className="font-[family-name:var(--i-mono)] text-[9.5px] uppercase tracking-[0.12em] text-[#a16207]">{p[1]}</p>
                <p className="mt-1 text-[13px] font-semibold">{p[0]}</p>
                <p className="text-[11px] opacity-60">{p[2]}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      <p className="mt-3 text-[11px] opacity-45">Try it: filter by sector</p>
    </div>
  );
}

function BidForm() {
  const [budget, setBudget] = useState(4);
  const ranges = ["Under $100k", "$100k–250k", "$250k–500k", "$500k–1M", "$1M–5M", "$5M+"];
  return (
    <div className="grid h-full grid-cols-[1.25fr_1fr] gap-6 bg-[#f4f3ef] p-7 text-[#171717] [--m-r:0px] [--m-btn:0px]">
      <div className="border-2 border-[#171717] bg-white p-6">
        <p className="i-display text-[28px] leading-none">Request a bid</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Select label="Project type" value="Medical office" />
          <Field label="Location" value="Katy, TX" />
        </div>
        <label className="mt-4 block">
          <span className="mb-1.5 flex justify-between text-[11px] font-semibold uppercase tracking-[0.08em] opacity-60">
            Budget range <b className="text-[#171717] opacity-100">{ranges[budget]}</b>
          </span>
          <input type="range" min={0} max={5} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-[#171717]" aria-label="Budget range" />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Select label="Target start" value="Q3 2027" />
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] opacity-60">Plans & specs</span>
            <span className="flex h-10 items-center gap-2 border border-dashed border-black/25 px-3 text-[12px]">
              <Upload className="h-4 w-4" /> 3 files attached
            </span>
          </div>
        </div>
        <span className="mt-5 flex h-11 items-center justify-center gap-2 bg-[#171717] text-[13px] font-semibold text-[#facc15]">
          Submit for estimate <ArrowRight className="h-4 w-4" />
        </span>
      </div>
      <div>
        <p className="font-[family-name:var(--i-mono)] text-[10px] font-semibold uppercase tracking-[0.16em] opacity-60">Arrives complete</p>
        <div className="mt-3 space-y-2">
          {["Project type & scope", "Location & site", "Budget range", "Timeline", "Drawings attached"].map((t) => (
            <p key={t} className="flex items-center gap-3 border-b border-black/10 py-2.5 text-[13px]">
              <span className="flex h-5 w-5 items-center justify-center bg-[#171717] text-[#facc15]">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {t}
            </p>
          ))}
        </div>
        <p className="mt-4 bg-[#facc15] px-3 py-2 text-[12px] font-semibold">Routed to: Estimating team</p>
        <p className="mt-3 text-[11px] opacity-45">Try it: drag the budget slider</p>
      </div>
    </div>
  );
}

function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-[#f4f3ef] text-[#171717] [--m-r:0px] [--m-btn:0px] [--i-accent:#171717] [--i-accent-fg:#facc15]";
  if (i === 0) return <Portfolio />;
  if (i === 1) return <BidForm />;
  if (i === 2)
    return (
      <div className={cn(wrap, "p-7")}>
        <div className="flex items-end justify-between">
          <p className="i-display text-[34px] leading-none">Safety & credentials</p>
          <Btn>
            <FileText className="h-4 w-4" /> Certificate of insurance
          </Btn>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            [BadgeCheck, "Licensed", "State and city licenses listed with numbers"],
            [ShieldCheck, "Insured", "General liability and workers' comp"],
            [Building2, "Bonded", "Bonding capacity for public work"],
            [HardHat, "Safety program", "Written program, training and toolbox talks"],
            [AlertTriangle, "Safety record", "Your EMR and incident history, if you share it"],
            [Check, "Certifications", "Trade and manufacturer certifications"],
          ].map(([I, t, d]) => {
            const Icon = I as typeof Check;
            return (
              <div key={t as string} className="border border-black/10 bg-white p-5">
                <span className="flex h-10 w-10 items-center justify-center bg-[#171717] text-[#facc15]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="i-display mt-4 text-[20px] leading-none">{t as string}</p>
                <p className="mt-2 text-[12px] opacity-60">{d as string}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.2fr_1fr]")}>
        <div className="relative overflow-hidden bg-[#e7e5df]">
          <svg viewBox="0 0 400 420" className="absolute inset-0 h-full w-full">
            <path d="M0 260 Q140 230 200 210 T400 150" stroke="#fff" strokeWidth="10" fill="none" />
            <path d="M180 0 Q200 200 220 420" stroke="#fff" strokeWidth="8" fill="none" />
            <path d="M0 120 H400" stroke="#fff" strokeWidth="6" />
            <path d="M300 300 Q360 340 400 330 V420 H260 Z" fill="#cfe0ee" />
          </svg>
          {[
            ["Houston", 52, 52, true],
            ["Katy", 16, 46],
            ["Sugar Land", 30, 72],
            ["The Woodlands", 46, 14],
            ["Pearland", 62, 76],
            ["Baytown", 84, 48],
            ["Cypress", 26, 26],
          ].map(([n, x, y, hq]) => (
            <span key={n as string} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              {hq && <span className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#171717]/30 bg-[#facc15]/15" />}
              <span className={cn("relative flex items-center gap-1 whitespace-nowrap px-2 py-1 text-[11px] font-semibold shadow", hq ? "bg-[#171717] text-[#facc15]" : "bg-white")}>
                <MapPin className="h-3 w-3" /> {n as string}
              </span>
            </span>
          ))}
        </div>
        <div className="p-6">
          <p className="i-display text-[28px] leading-none">Areas we build</p>
          <div className="mt-4 space-y-2">
            {["Katy", "Sugar Land", "The Woodlands", "Pearland", "Baytown"].map((c) => (
              <p key={c} className="flex items-center justify-between border-b border-black/10 py-2.5 text-[13px]">
                Commercial construction in {c} <ArrowRight className="h-3.5 w-3.5 opacity-40" />
              </p>
            ))}
          </div>
          <p className="mt-4 text-[11.5px] opacity-60">Each page features real local projects, not copied text.</p>
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className={cn(wrap, "flex items-center justify-center gap-10")}>
        <PhoneFrame className="w-[240px]">
          <div className="h-[450px] bg-[#f4f3ef] pt-8">
            <div className="relative flex h-12 items-center justify-center gap-2 bg-[#dc2626] text-[12px] font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-white ix-twinkle" style={{ ["--dur" as string]: "1.2s" }} /> 24/7 EMERGENCY RESPONSE
            </div>
            <div className="p-4">
              <p className="i-display text-[28px] leading-[0.95]">Water or storm damage? We're on the way.</p>
              <div className="mt-3 space-y-1.5">
                <Line w="92%" />
                <Line w="70%" />
              </div>
              <span className="relative mt-5 flex h-12 items-center justify-center gap-2 bg-[#171717] text-[13px] font-bold text-[#facc15]">
                <Phone className="h-4 w-4" /> Call now
              </span>
              <span className="mt-2 flex h-11 items-center justify-center border border-black/20 text-[12px] font-semibold">Text us a photo</span>
            </div>
          </div>
        </PhoneFrame>
        <div className="w-[260px] space-y-3">
          {["Click-to-call on every page", "Emergency banner after hours", "Calls tracked by source", "Response-area map"].map((t) => (
            <p key={t} className="flex items-center gap-3 border-b border-black/10 pb-3 text-[13px]">
              <Tick className="h-5 w-5 rounded-none" /> {t}
            </p>
          ))}
        </div>
        <Cursor path={[[60, 30], [37, 62]]} />
        <Click at={[38, 64]} delay={2.3} />
      </div>
    );
  return (
    <div className={cn(wrap, "grid grid-cols-[1fr_1.1fr] gap-6 p-7")}>
      <div className="flex flex-col justify-center">
        <div className="max-w-[260px] space-y-3">
          <div className="rounded-2xl rounded-bl-sm bg-white p-3.5 text-[12.5px] shadow">
            Thanks for choosing {CO}! If you were happy with the work, would you share a quick review?
          </div>
          <div className="rounded-2xl rounded-bl-sm bg-white p-3 text-[12px] shadow">
            <p className="flex items-center gap-1.5 font-semibold">
              <Star className="h-3.5 w-3.5 fill-[#facc15] text-[#facc15]" /> Leave a Google review
            </p>
            <p className="opacity-50">g.page/r/…</p>
          </div>
          <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-[#171717] px-3.5 py-2 text-[12.5px] text-white">Done, great crew!</p>
        </div>
      </div>
      <div>
        <p className="i-display text-[28px] leading-none">A steady review process</p>
        <div className="mt-4 space-y-2">
          {[
            ["Project closed out", "Request sent automatically", true],
            ["3 days later", "Friendly reminder", true],
            ["Response", "Owner notified to reply", false],
          ].map(([a, b, done]) => (
            <div key={a as string} className="flex items-center gap-3 border border-black/10 bg-white p-3.5">
              <MessageSquare className="h-4 w-4 text-[#a16207]" />
              <div className="flex-1">
                <p className="text-[12.5px] font-semibold">{a as string}</p>
                <p className="text-[11.5px] opacity-60">{b as string}</p>
              </div>
              {done && <Check className="h-4 w-4 text-[#15803d]" />}
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11.5px] opacity-55">Genuine reviews only: every customer is asked, no incentives, no filtering.</p>
      </div>
    </div>
  );
}

export const construction: IndustryTheme = {
  key: "construction",
  fontHref: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap",
  vars: {
    "--i-bg": "#f6f6f4",
    "--i-fg": "#171717",
    "--i-muted": "#57534e",
    "--i-accent": "#171717",
    "--i-accent2": "#facc15",
    "--i-accent-fg": "#facc15",
    "--i-surface": "#ffffff",
    "--i-line": "#dcdcd6",
    "--i-soft": "#ededea",
    "--i-display": "'Barlow Condensed', 'Arial Narrow', sans-serif",
    "--i-display-weight": "700",
    "--i-display-track": "-0.005em",
    "--i-display-case": "none",
    "--i-body": "'Barlow', system-ui, sans-serif",
    "--i-mono": "'IBM Plex Mono', ui-monospace, monospace",
    "--i-r": "2px",
    "--i-btn": "0px",
    "--i-cta-bg": "#171717",
    "--i-cta-fg": "#ffffff",
  },
  Hero,
  Preview,
  stage: { url: "ironlinebuilders.com" },
  fixes: [0, 1, 3, 0],
  problemLabel: (i) => `Item ${String(i + 1).padStart(3, "0")}`,
  labels: {
    problems: { kicker: "Site walk", title: "The punch list on most contractor websites", intro: "What costs contractors invitations to bid before a single phone call. Select an item to see how we close it out." },
    capabilities: { kicker: "Specifications", title: "What we build, to spec", intro: "Portfolios, bid requests, credentials and service-area pages: everything owners and GCs check before they call." },
    research: "The numbers on site",
    work: "Built for builders",
    pricing: { kicker: "The bid", title: "Clear starting prices" },
    faq: "Questions contractors ask",
    cta: { title: "A website that wins more bids.", body: "Book a free consultation. We'll walk your current site and send a written scope and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(250,204,21,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(250,204,21,0.25) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#facc15] opacity-20 blur-[90px]" />
    </>
  ),
};
