// Real estate: quiet luxury. Warm stone, charcoal and champagne, a fashion-house Didone, thin
// lines. The hero is a real-time 3D architectural model of a modern home at dusk (Three.js) with a
// property search bar and a listing card; previews include a working IDX-style search.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bath, BedDouble, Building, Calendar, Check, Heart, Home, MapPin, Phone, Ruler, Search, Wrench } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, PhoneFrame, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Scene3D } from "../Scene3D";
import { Avatar, Btn, Chip, Field, Line, Tick } from "../mock";

const loadHouse = () => import("../three/house");
const BROKER = "Atelier Realty";

function HouseArt({ seed = 0, className }: { seed?: number; className?: string }) {
  const sky = [
    ["#9cc1e3", "#eef3f8"],
    ["#3b4a6b", "#f2c79a"],
    ["#4b6a8a", "#e7d8c2"],
    ["#2d3a3a", "#d99c7a"],
    ["#3a3550", "#f0b98c"],
    ["#33415e", "#e8cfa3"],
  ][seed % 6];
  const v = seed % 3;
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <linearGradient id={`hs${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="160" height="100" fill={`url(#hs${seed})`} />
      <rect y="80" width="160" height="20" fill="#2b3328" />
      {v === 0 && (
        <g>
          <rect x="34" y="48" width="92" height="32" fill="#e9e2d4" />
          <rect x="58" y="30" width="60" height="18" fill="#ddd5c6" />
          <rect x="30" y="45" width="100" height="4" fill="#24231f" />
          <rect x="54" y="27" width="68" height="3" fill="#24231f" />
          <rect x="62" y="34" width="44" height="10" fill="#ffb36b" />
          <rect x="40" y="56" width="50" height="20" fill="#ffa95a" />
        </g>
      )}
      {v === 1 && (
        <g>
          <path d="M30 80 V52 L80 28 L130 52 V80 Z" fill="#efe9dc" />
          <path d="M26 54 L80 26 L134 54" stroke="#3b3833" strokeWidth="4" fill="none" />
          <rect x="44" y="58" width="18" height="14" fill="#ffb36b" />
          <rect x="98" y="58" width="18" height="14" fill="#ffb36b" />
          <rect x="72" y="60" width="16" height="20" fill="#5b3a24" />
        </g>
      )}
      {v === 2 && (
        <g>
          <rect x="44" y="26" width="72" height="54" fill="#d8d1c4" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={50 + c * 16} y={32 + r * 15} width="10" height="9" fill={(r + c + seed) % 3 ? "#ffb36b" : "#3a3733"} />))}
        </g>
      )}
    </svg>
  );
}

const LISTINGS = [
  ["2416 Kirby Dr", "River Oaks", 4, 4.5, "4,210", 2450000, 0],
  ["1108 Columbia St", "The Heights", 3, 2.5, "2,180", 789000, 1],
  ["5 Royal Oaks Ct", "Memorial", 5, 5, "5,600", 3195000, 2],
  ["732 W 19th St", "The Heights", 2, 2, "1,420", 515000, 3],
  ["18 Bayou Bend", "Tanglewood", 4, 3.5, "3,880", 1690000, 4],
  ["912 Westcott St", "Rice Military", 3, 3.5, "2,600", 899000, 5],
] as const;
const money = (n: number) => (n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2).replace(/0$/, "")}M` : `$${Math.round(n / 1000)}K`);

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pt-[72px]">
      <div className="relative min-h-[760px] lg:min-h-[860px]">
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#cfe0f0_0%,#e3edf6_45%,#f3eee6_100%)]" />
        <Scene3D load={loadHouse} fallback={<HouseArt className="h-full w-full" />} className="!absolute inset-x-0 bottom-0 top-[35%] lg:inset-0 lg:left-[48%] lg:top-0" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-white/75 lg:hidden" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.97)_0%,rgba(255,255,255,0.88)_38%,rgba(255,255,255,0)_64%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white to-transparent" />
        <Container className="relative flex min-h-[760px] flex-col justify-center py-16 lg:min-h-[860px]">
          <div className="max-w-xl [--i-accent:#1b1a17] [--i-accent-fg:#ffffff]">
            <HeroCopy
              {...props}
              bullets={false}
              h1Class="text-[2.6rem] leading-[1.04] sm:text-[3.3rem] xl:text-[3.9rem]"
              accentClass="italic text-[#a8834f]"
              eyebrowClass="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.36em] text-[#a8834f] [font-family:var(--i-body)] not-italic before:h-px before:w-10 before:bg-[#a8834f]"
            />
          </div>
          <div className="mt-12 grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div aria-hidden className="grid grid-cols-[1fr_auto] items-stretch gap-px overflow-hidden border border-[#e7e1d6] bg-[#e7e1d6] shadow-[0_30px_60px_-30px_rgba(27,26,23,0.35)] sm:grid-cols-[1.4fr_1fr_1fr_auto]">
              {[
                ["Location", "Houston, TX"],
                ["Property", "Single family"],
                ["Price", "$750K – $2M"],
              ].map(([k, v], n) => (
                <div key={k} className={cn("bg-white/95 px-5 py-3.5 text-[#1b1a17]", n > 0 && "max-sm:hidden")}>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#6c675e]">{k}</p>
                  <p className="text-sm font-medium">{v}</p>
                </div>
              ))}
              <div className="flex items-center bg-[#a8834f] px-6 text-white">
                <Search className="h-5 w-5" />
              </div>
            </div>
            <motion.div aria-hidden initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }} className="hidden w-full max-w-sm justify-self-end bg-white/95 p-5 text-[#1b1a17] shadow-2xl backdrop-blur lg:block">
              <div className="flex items-center justify-between">
                <span className="bg-[#1b1a17] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">Just listed</span>
                <Heart className="h-4 w-4 text-[#a8834f]" />
              </div>
              <p className="i-display mt-4 text-2xl">Modern residence</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#6c675e]">
                <MapPin className="h-3.5 w-3.5" /> Memorial, Houston
              </p>
              <div className="mt-4 flex gap-5 border-t border-[#e7e1d6] pt-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4" /> 4 bd
                </span>
                <span className="flex items-center gap-1.5">
                  <Bath className="h-4 w-4" /> 3.5 ba
                </span>
                <span className="flex items-center gap-1.5">
                  <Ruler className="h-4 w-4" /> 4,200 sq ft
                </span>
              </div>
            </motion.div>
          </div>
        </Container>
      </div>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
function Idx() {
  const [beds, setBeds] = useState(0);
  const [max, setMax] = useState(4_000_000);
  const shown = LISTINGS.filter((l) => l[2] >= beds && l[5] <= max);
  return (
    <div className="grid h-full grid-cols-[1fr_220px] bg-[#fbfaf7] text-[#1b1a17]">
      <div className="p-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 flex-1 items-center gap-2 border border-black/10 bg-white px-3 text-[13px]">
            <Search className="h-4 w-4 opacity-50" /> Inner Loop, Houston
          </div>
          {[0, 3, 4].map((b) => (
            <button key={b} type="button" onClick={() => setBeds(b)} className={cn("h-10 border px-3 text-[12px] font-medium transition-colors", beds === b ? "border-[#1b1a17] bg-[#1b1a17] text-white" : "border-black/15 bg-white")}>
              {b === 0 ? "Any beds" : `${b}+ bd`}
            </button>
          ))}
          <button type="button" onClick={() => setMax((m) => (m === 4_000_000 ? 1_000_000 : 4_000_000))} className={cn("h-10 border px-3 text-[12px] font-medium", max < 4_000_000 ? "border-[#a8834f] bg-[#a8834f] text-white" : "border-black/15 bg-white")}>
            Under $1M
          </button>
        </div>
        <p className="mt-3 text-[11.5px] opacity-50">{shown.length} homes · Listing data via your MLS's approved IDX provider</p>
        <motion.div layout className="mt-3 grid grid-cols-3 gap-3">
          <AnimatePresence mode="popLayout">
            {shown.map((l) => (
              <motion.div layout key={l[0]} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="border border-black/[0.08] bg-white">
                <HouseArt seed={l[6]} className="aspect-[16/10] w-full" />
                <div className="p-2.5">
                  <p className="i-display text-[17px] leading-none">{money(l[5])}</p>
                  <p className="mt-1 text-[11px] font-medium">{l[0]}</p>
                  <p className="text-[10.5px] opacity-55">
                    {l[1]} · {l[2]} bd · {l[3]} ba
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <div className="relative overflow-hidden border-l border-black/[0.08] bg-[#e9e3d8]">
        <svg viewBox="0 0 220 500" className="absolute inset-0 h-full w-full">
          <path d="M0 180 Q110 150 220 200" stroke="#fff" strokeWidth="8" fill="none" />
          <path d="M100 0 Q120 260 80 500" stroke="#fff" strokeWidth="6" fill="none" />
          <path d="M0 340 Q120 300 220 360" stroke="#cfdde4" strokeWidth="14" fill="none" />
        </svg>
        {shown.map((l, k) => (
          <span key={l[0]} className="absolute -translate-x-1/2 bg-[#1b1a17] px-1.5 py-0.5 text-[9.5px] font-semibold text-white shadow" style={{ left: `${20 + ((k * 37) % 60)}%`, top: `${12 + ((k * 29) % 76)}%` }}>
            {money(l[5])}
          </span>
        ))}
        <p className="absolute bottom-2 left-2 text-[9.5px] opacity-50">Try the filters</p>
      </div>
    </div>
  );
}

function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-[#fbfaf7] text-[#1b1a17] [--m-r:0px] [--m-btn:0px] [--i-accent:#1b1a17] [--i-accent-fg:#fff]";
  if (i === 0) return <Idx />;
  if (i === 1)
    return (
      <div className={wrap}>
        <div className="relative h-[200px] overflow-hidden">
          <HouseArt seed={1} className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-5 left-7 text-white">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#e8cfa3]">Neighborhood guide</p>
            <p className="i-display text-[38px] leading-none">The Heights</p>
          </div>
        </div>
        <div className="flex gap-6 border-b border-black/[0.08] px-7 py-3 text-[12px]">
          {["Overview", "Lifestyle", "Schools", "Homes for sale"].map((t, k) => (
            <span key={t} className={cn(k === 0 ? "border-b-2 border-[#1b1a17] pb-2.5 font-semibold" : "opacity-50")}>
              {t}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-[1.3fr_1fr] gap-6 px-7 py-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#a8834f]">Our take</p>
            <div className="mt-2 space-y-1.5">
              <Line w="96%" />
              <Line w="90%" />
              <Line w="78%" />
            </div>
            <p className="mt-4 text-[11.5px] italic opacity-60">Written from your own experience selling here, the insight portals can't match.</p>
          </div>
          <div className="space-y-2">
            {LISTINGS.filter((l) => l[1] === "The Heights").map((l) => (
              <div key={l[0]} className="flex items-center gap-3 border border-black/[0.08] bg-white p-2">
                <HouseArt seed={l[6]} className="h-12 w-16 shrink-0" />
                <div>
                  <p className="i-display text-[15px] leading-none">{money(l[5])}</p>
                  <p className="text-[10.5px] opacity-60">{l[0]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.2fr_1fr]")}>
        <div className="relative overflow-hidden">
          <HouseArt seed={4} className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-[#141218]/55" />
          <div className="relative flex h-full flex-col justify-center p-8 text-white">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#e8cfa3]">Thinking of selling?</p>
            <p className="i-display mt-2 text-[34px] leading-[1.02]">What's your home worth?</p>
            <div className="mt-5 flex">
              <div className="flex h-11 flex-1 items-center gap-2 bg-white px-3 text-[13px] text-[#1b1a17]">
                <MapPin className="h-4 w-4 opacity-50" /> 1108 Columbia St
                <span className="ix-caret h-4 w-px bg-[#1b1a17]" />
              </div>
              <span className="flex h-11 items-center bg-[#a8834f] px-4 text-[12px] font-semibold">Get my estimate</span>
            </div>
          </div>
        </div>
        <div className="p-7">
          <p className="text-[10px] uppercase tracking-[0.24em] opacity-60">Then we ask</p>
          {["Timeline to sell", "Recent updates", "Best way to reach you"].map((t, k) => (
            <div key={t} className="mt-3 flex items-center gap-3 border-b border-black/[0.08] pb-3 text-[13px]">
              <span className="i-display w-6 text-[18px] text-[#a8834f]">0{k + 1}</span> {t}
            </div>
          ))}
          <div className="mt-6 bg-[#1b1a17] p-4 text-white">
            <p className="text-[12px] font-semibold">New seller lead → your CRM</p>
            <p className="mt-1 text-[11px] opacity-70">Address, timeline and contact preference included</p>
          </div>
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "p-7")}>
        <div className="flex items-end justify-between">
          <p className="i-display text-[34px] leading-none">Our agents</p>
          <div className="flex gap-1.5">
            <Chip>Luxury</Chip>
            <Chip>Relocation</Chip>
            <Chip>Speaks Spanish</Chip>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-4">
          {[
            ["Claire Dupont", "Broker associate", "CD", 30],
            ["Marcus Bell", "Luxury homes", "MB", 200],
            ["Ana Morales", "Relocation", "AM", 340],
            ["James Whitaker", "New construction", "JW", 150],
          ].map(([n, s, ini, h]) => (
            <div key={n as string} className="border border-black/[0.08] bg-white">
              <div className="flex aspect-[4/5] items-end justify-center bg-gradient-to-b from-[#efeae3] to-[#e2d9cb] pb-6">
                <Avatar initials={ini as string} hue={h as number} size={86} />
              </div>
              <div className="p-3.5">
                <p className="i-display text-[17px] leading-tight">{n as string}</p>
                <p className="text-[11px] opacity-60">{s as string}</p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#a8834f]">License no. listed</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className={cn(wrap, "p-7")}>
        <div className="flex items-end justify-between">
          <p className="i-display text-[32px] leading-none">Available rentals</p>
          <div className="flex gap-2">
            <Btn solid={false}>
              <Building className="h-4 w-4" /> Owner portal
            </Btn>
            <Btn>
              <Wrench className="h-4 w-4" /> Maintenance request
            </Btn>
          </div>
        </div>
        <div className="mt-5 border border-black/[0.08] bg-white">
          <div className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.8fr_0.9fr] border-b border-black/[0.08] px-5 py-3 text-[10.5px] uppercase tracking-[0.14em] opacity-55">
            <span>Property</span>
            <span>Beds</span>
            <span>Baths</span>
            <span>Rent</span>
            <span>Available</span>
          </div>
          {[
            ["The Monroe · Unit 4B", 2, 2, "$2,450", "Now"],
            ["Westcott Lofts · 210", 1, 1, "$1,680", "Nov 1"],
            ["Heights Bungalow", 3, 2, "$3,100", "Now"],
            ["Bellaire Townhome", 3, 2.5, "$2,950", "Dec 15"],
          ].map(([p, b, ba, r, a]) => (
            <div key={p as string} className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.8fr_0.9fr] items-center border-b border-black/[0.06] px-5 py-3.5 text-[13px] last:border-0">
              <span className="font-medium">{p as string}</span>
              <span>{b as number}</span>
              <span>{ba as number}</span>
              <span className="i-display text-[16px]">{r as string}</span>
              <span className={cn("w-fit px-2 py-0.5 text-[11px]", a === "Now" ? "bg-[#e7efd9] text-[#4d5b2a]" : "bg-[#efeae3]")}>{a as string}</span>
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div className={cn(wrap, "flex items-center justify-center gap-10 bg-[#efeae3]")}>
      <PhoneFrame className="w-[240px]">
        <div className="relative h-[460px] bg-white">
          <div className="relative h-[190px]">
            <HouseArt seed={0} className="h-full w-full" />
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {[0, 1, 2, 3].map((d) => (
                <span key={d} className={cn("h-1.5 w-1.5 rounded-full", d === 0 ? "bg-white" : "bg-white/50")} />
              ))}
            </div>
          </div>
          <div className="p-4">
            <p className="i-display text-[26px] leading-none">$2.45M</p>
            <p className="mt-1 text-[11px] opacity-60">2416 Kirby Dr · River Oaks</p>
            <div className="mt-3 flex gap-3 text-[10.5px]">
              <span className="flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5" /> 4
              </span>
              <span className="flex items-center gap-1">
                <Bath className="h-3.5 w-3.5" /> 4.5
              </span>
              <span className="flex items-center gap-1">
                <Ruler className="h-3.5 w-3.5" /> 4,210
              </span>
            </div>
            <p className="mt-4 text-[8.5px] leading-snug opacity-50">Information About Brokerage Services · Consumer Protection Notice</p>
          </div>
          <div className="absolute inset-x-0 bottom-0 grid grid-cols-2 gap-px bg-black/10">
            <span className="flex h-12 items-center justify-center gap-1.5 bg-[#1b1a17] text-[11.5px] font-semibold text-white">
              <Calendar className="h-3.5 w-3.5" /> Tour
            </span>
            <span className="flex h-12 items-center justify-center gap-1.5 bg-white text-[11.5px] font-semibold">
              <Phone className="h-3.5 w-3.5" /> Call agent
            </span>
          </div>
        </div>
      </PhoneFrame>
      <div className="w-[250px] space-y-3">
        <p className="i-display text-[26px] leading-tight">Built for buyers on their phones</p>
        {["Fast photo galleries", "One-tap showing requests", "TREC notices in every footer", "Saved searches & favorites"].map((t) => (
          <p key={t} className="flex items-center gap-2.5 text-[13px]">
            <Tick className="h-5 w-5 rounded-none" /> {t}
          </p>
        ))}
      </div>
    </div>
  );
}

export const realestate: IndustryTheme = {
  key: "realestate",
  fontHref: "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..600&family=Jost:wght@300;400;500;600&family=JetBrains+Mono:wght@500&display=swap",
  vars: {
    "--i-bg": "#ffffff",
    "--i-fg": "#1b1a17",
    "--i-muted": "#6c675e",
    "--i-accent": "#a8834f",
    "--i-accent2": "#8fb3d1",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#e7e1d6",
    "--i-soft": "#f6f4f0",
    "--i-display": "'Bodoni Moda', Didot, Georgia, serif",
    "--i-display-weight": "450",
    "--i-display-track": "-0.02em",
    "--i-body": "'Jost', system-ui, sans-serif",
    "--i-mono": "'JetBrains Mono', ui-monospace, monospace",
    "--i-r": "2px",
    "--i-btn": "0px",
    "--i-cta-bg": "#1b1a17",
    "--i-cta-fg": "#f4efe6",
  },
  Hero,
  Preview,
  stage: { url: "atelierrealty.com" },
  fixes: [0, 2, 1, 5],
  problemLabel: (i) => `Inspection note ${String(i + 1).padStart(2, "0")}`,
  labels: {
    problems: { kicker: "Inspection report", title: "What we find on most agent websites", intro: "Four issues that send buyers and sellers back to the portals. Select one to see the fix." },
    capabilities: { kicker: "Amenities", title: "Every feature a serious buyer expects", intro: "Listing search, neighborhood expertise, lead capture and the notices Texas requires, wrapped in a brand that feels like your best listing." },
    research: "How buyers and sellers search",
    work: "Recent listings in our portfolio",
    pricing: { kicker: "Transparent pricing", title: "Clear starting prices" },
    faq: "Questions agents and brokers ask",
    cta: { title: "A website that sells like your best listing.", body: "Book a free consultation. We'll review your current site and send a clear written plan and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#1b1a17_40%,#3b2f2a_75%,#6e4b3a_100%)]" />
      <HouseArt seed={0} className="absolute bottom-0 right-0 h-[70%] w-[55%] opacity-25 [mask-image:linear-gradient(to_left,black,transparent)]" />
    </>
  ),
};
