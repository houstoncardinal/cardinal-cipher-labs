// Restaurants: modern hospitality. Warm cream, espresso and tomato, an editorial serif with a
// handwritten accent. The hero layers a restaurant website (illustrated plated dishes), a phone
// with a working menu and a reservation card; previews cover menus, ordering, bookings, events.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, MapPin, Minus, Plus, ShoppingBag, Users, Utensils } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, Browser, PhoneFrame, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Btn, Chip, Field, Layer, Parallax, Select } from "../mock";

const NAME = "Bayou & Vine";

/** Top-down plated dish, drawn in code. */
export function Plate({ kind, className }: { kind: "pasta" | "salad" | "steak" | "dessert" | "fish" | "soup"; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <circle cx="60" cy="62" r="56" fill="#000" opacity="0.18" />
      <circle cx="60" cy="58" r="56" fill="#fbf7ef" />
      <circle cx="60" cy="58" r="40" fill="#f3ece0" />
      {kind === "pasta" && (
        <>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={`M${38 + k * 2} ${46 + k * 4} q22 -${10 - k} 44 ${2 + k}`} stroke="#e8b04a" strokeWidth="4" fill="none" strokeLinecap="round" />
          ))}
          <circle cx="56" cy="52" r="5" fill="#c2410c" />
          <circle cx="68" cy="64" r="4" fill="#c2410c" />
          <ellipse cx="62" cy="46" rx="4" ry="2" fill="#4d7a2a" transform="rotate(30 62 46)" />
        </>
      )}
      {kind === "salad" && (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <ellipse key={k} cx={46 + (k % 4) * 9} cy={46 + Math.floor(k / 4) * 16 + (k % 2) * 4} rx="10" ry="6" fill={["#5b8a32", "#7aa83f", "#4d7a2a"][k % 3]} transform={`rotate(${k * 40} 60 58)`} />
          ))}
          <circle cx="52" cy="56" r="5" fill="#d9472b" />
          <circle cx="70" cy="62" r="5" fill="#e0573a" />
          <circle cx="62" cy="48" r="4" fill="#f4efe6" />
        </>
      )}
      {kind === "steak" && (
        <>
          <path d="M38 50 q20 -16 44 -2 q8 18 -8 26 q-24 10 -36 -6 q-6 -8 0 -18z" fill="#7c2d12" />
          <path d="M44 52 q16 -10 32 0" stroke="#a16207" strokeWidth="2" fill="none" />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${48 + k * 9} 46 l6 22`} stroke="#3f1a0a" strokeWidth="2.5" />
          ))}
          <circle cx="78" cy="78" r="6" fill="#4d7a2a" />
          <circle cx="70" cy="82" r="5" fill="#5b8a32" />
        </>
      )}
      {kind === "dessert" && (
        <>
          <path d="M44 66 L60 38 L76 66 Z" fill="#f3d9a4" />
          <path d="M44 66 L76 66 L74 72 L46 72 Z" fill="#c08a3e" />
          <circle cx="60" cy="38" r="5" fill="#be123c" />
          <path d="M34 80 q26 8 52 0" stroke="#7c2d12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === "fish" && (
        <>
          <ellipse cx="60" cy="58" rx="26" ry="12" fill="#f1c9a0" />
          <path d="M40 54 h40 M42 60 h36" stroke="#d99a62" strokeWidth="1.5" />
          <circle cx="44" cy="76" r="5" fill="#facc15" opacity="0.8" />
          <ellipse cx="76" cy="40" rx="6" ry="3" fill="#4d7a2a" />
        </>
      )}
      {kind === "soup" && (
        <>
          <circle cx="60" cy="58" r="32" fill="#c2410c" />
          <circle cx="60" cy="58" r="32" fill="url(#soupShade)" />
          <path d="M60 58 m-12 0 a12 12 0 1 1 12 12 a8 8 0 1 1 -8 -8 a4 4 0 1 1 4 4" stroke="#fbf7ef" strokeWidth="2.2" fill="none" opacity="0.9" />
          <ellipse cx="76" cy="44" rx="4" ry="2" fill="#4d7a2a" transform="rotate(-30 76 44)" />
          <ellipse cx="44" cy="74" rx="4" ry="2" fill="#5b8a32" transform="rotate(20 44 74)" />
          <defs>
            <radialGradient id="soupShade">
              <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
              <stop offset="1" stopColor="#000" stopOpacity="0.15" />
            </radialGradient>
          </defs>
        </>
      )}
    </svg>
  );
}

const MENU: Record<string, [string, string, string, string[]][]> = {
  Starters: [
    ["Burrata & heirloom tomato", "basil oil, sourdough", "16", ["V"]],
    ["Charred octopus", "romesco, lemon, potato", "19", ["GF"]],
    ["Gulf crab cakes", "remoulade, fennel", "21", []],
  ],
  Mains: [
    ["Red snapper", "brown butter, capers", "34", ["GF"]],
    ["Wood-fired ribeye", "salsa verde, frites", "48", ["GF"]],
    ["Wild mushroom risotto", "parmesan, thyme", "26", ["V"]],
  ],
  Desserts: [
    ["Olive oil cake", "citrus, mascarpone", "12", ["V"]],
    ["Dark chocolate tart", "sea salt, cream", "13", ["V"]],
  ],
  Drinks: [
    ["Seasonal spritz", "aperitivo, citrus", "14", []],
    ["House old fashioned", "bourbon, demerara", "15", []],
  ],
};

function PhoneMenu({ interactive = true }: { interactive?: boolean }) {
  const [cat, setCat] = useState("Starters");
  return (
    <div className="h-full bg-[#fffaf0] pt-8 text-[#2a1c12]">
      <div className="px-4">
        <p className="i-display text-[22px]">{NAME}</p>
        <p className="flex items-center gap-1 text-[10px] opacity-60">
          <MapPin className="h-3 w-3" /> Montrose · Open until 10 PM
        </p>
      </div>
      <div className="mt-3 flex gap-1.5 overflow-hidden px-4">
        {Object.keys(MENU).map((c) => (
          <button key={c} type="button" disabled={!interactive} onClick={() => setCat(c)} className={cn("shrink-0 rounded-full px-3 py-1 text-[10.5px] font-semibold transition-colors", cat === c ? "bg-[#2a1c12] text-[#f6efe3]" : "bg-[#efe3cf]")}>
            {c}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={cat} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }} className="mt-3 space-y-0 px-4">
          {MENU[cat].map(([d, n, p, tags]) => (
            <div key={d} className="border-b border-[#e2d4bf] py-2.5">
              <p className="flex items-baseline gap-2 text-[12px] font-semibold">
                {d}
                {tags.map((t) => (
                  <span key={t} className="rounded bg-[#e7efd9] px-1 text-[8.5px] font-bold text-[#4d5b2a]">
                    {t}
                  </span>
                ))}
                <span className="ml-auto">{p}</span>
              </p>
              <p className="text-[10.5px] italic opacity-60">{n}</p>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container className="relative grid items-center gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <HeroCopy
          {...props}
          h1Class="text-[2.7rem] leading-[1.0] sm:text-[3.7rem] xl:text-[4.5rem]"
          accentClass="italic text-[color:var(--i-accent)]"
          eyebrowClass="i-script text-[28px] font-normal normal-case not-italic tracking-normal text-[color:var(--i-accent)] [font-family:var(--i-script)]"
        />
        <Parallax className="relative h-[480px] sm:h-[560px]">
          <Layer depth={8} className="absolute right-0 top-0 w-[90%]">
            <Browser url="bayouandvine.com">
              <div className="relative h-[300px] overflow-hidden bg-[#efe2cc] text-[#2a1c12] sm:h-[340px]">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_50%,#e3c9a3,transparent_65%)]" />
                <Plate kind="pasta" className="absolute -left-10 top-10 h-56 w-56 rotate-12 sm:h-64 sm:w-64" />
                <Plate kind="salad" className="absolute left-40 top-44 hidden h-32 w-32 sm:block" />
                <div className="relative flex items-center justify-between px-6 py-4 text-[11px]">
                  <span className="i-display text-[17px]">{NAME}</span>
                  <span className="flex gap-4 opacity-70">
                    <span>Menu</span>
                    <span>Private dining</span>
                    <span>Order</span>
                  </span>
                </div>
                <div className="relative ml-auto w-[52%] px-6 pt-8">
                  <p className="i-script text-[22px] text-[#b5401f]">Gulf Coast kitchen</p>
                  <p className="i-display mt-1 text-[32px] leading-[1.02]">Dinner, made in Montrose</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#b5401f] px-4 py-2 text-[11px] font-semibold text-white">Reserve a table</span>
                    <span className="rounded-full border border-[#2a1c12]/30 px-4 py-2 text-[11px] font-semibold">Order pickup</span>
                  </div>
                </div>
              </div>
            </Browser>
          </Layer>
          <Layer depth={24} delay={0.3} className="absolute bottom-0 left-0 w-[220px] sm:w-[240px]">
            <PhoneFrame>
              <div className="h-[400px]">
                <PhoneMenu />
              </div>
            </PhoneFrame>
          </Layer>
          <Layer depth={36} delay={0.55} className="absolute bottom-10 right-2 w-[230px]">
            <div className="rounded-2xl bg-white p-4 shadow-[0_30px_60px_-24px_rgba(43,29,20,0.6)]">
              <p className="flex items-center gap-2 text-[12px] font-semibold">
                <Users className="h-4 w-4 text-[color:var(--i-accent)]" /> Party of 4 · Friday
              </p>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {["6:30", "7:15", "8:00"].map((t, k) => (
                  <span key={t} className={cn("rounded-full border border-[#e2d4bf] bg-[var(--i-surface)] py-1.5 text-center text-[11px] font-semibold", k === 1 && "ix-slot")} style={{ ["--delay" as string]: "0.8s" }}>
                    {t}
                  </span>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-700">
                <Check className="h-3.5 w-3.5" /> Confirmation sent by text
              </p>
            </div>
          </Layer>
        </Parallax>
      </Container>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
function Ordering() {
  const [qty, setQty] = useState(2);
  return (
    <div className="grid h-full grid-cols-[1fr_280px] bg-[#f6efe3] text-[#2a1c12]">
      <div className="p-7">
        <p className="i-display text-[28px]">Order for pickup</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            ["pasta", "Crab & chili linguine", "24"],
            ["steak", "Wood-fired ribeye", "48"],
            ["fish", "Red snapper", "34"],
            ["dessert", "Olive oil cake", "12"],
          ].map(([k, n, p]) => (
            <div key={n} className="flex items-center gap-3 rounded-2xl bg-white p-3">
              <Plate kind={k as "pasta"} className="h-16 w-16 shrink-0" />
              <div className="flex-1">
                <p className="text-[12.5px] font-semibold">{n}</p>
                <p className="text-[12px] opacity-60">${p}</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2a1c12] text-white">
                <Plus className="h-3.5 w-3.5" />
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="border-l border-[#e2d4bf] bg-white p-6">
        <p className="flex items-center gap-2 text-[14px] font-semibold">
          <ShoppingBag className="h-4 w-4" /> Your order
        </p>
        <div className="mt-4 flex items-center justify-between text-[12.5px]">
          <span>Crab & chili linguine</span>
          <span className="flex items-center gap-2">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-6 w-6 items-center justify-center rounded-full border border-black/15" aria-label="Fewer">
              <Minus className="h-3 w-3" />
            </button>
            {qty}
            <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} className="flex h-6 w-6 items-center justify-center rounded-full border border-black/15" aria-label="More">
              <Plus className="h-3 w-3" />
            </button>
          </span>
        </div>
        <div className="mt-4 space-y-2 border-t border-[#e2d4bf] pt-4 text-[12.5px]">
          <p className="flex justify-between">
            Subtotal <span>${(24 * qty).toFixed(2)}</span>
          </p>
          <p className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Pickup
            </span>
            <span>ASAP · ~25 min</span>
          </p>
        </div>
        <Btn className="mt-5 w-full">Place order · ${(24 * qty).toFixed(2)}</Btn>
        <p className="mt-3 text-center text-[10.5px] opacity-50">Ordered on your site, through your ordering platform</p>
        <p className="mt-4 text-center text-[10.5px] opacity-40">Try it: change the quantity</p>
      </div>
    </div>
  );
}

function Events() {
  const [guests, setGuests] = useState(40);
  return (
    <div className="grid h-full grid-cols-[1.15fr_1fr] gap-6 bg-[#f6efe3] p-8 text-[#2a1c12] [--m-r:12px]">
      <div className="rounded-3xl bg-white p-6">
        <p className="i-script text-[24px] text-[#b5401f]">Private dining</p>
        <p className="i-display text-[26px] leading-tight">Plan an event with us</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["Rehearsal dinner", "Corporate", "Birthday", "Catering"].map((t, k) => (
            <Chip key={t} on={k === 1}>
              {t}
            </Chip>
          ))}
        </div>
        <label className="mt-5 block">
          <span className="mb-1.5 flex justify-between text-[11px] font-semibold uppercase tracking-[0.08em] opacity-60">
            Guests <b className="text-[#2a1c12] opacity-100">{guests}</b>
          </span>
          <input type="range" min={10} max={150} step={5} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full accent-[#b5401f]" aria-label="Guests" />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Date" value="Sat, Oct 17" />
          <Select label="Budget per guest" value="$75–100" />
        </div>
        <Btn className="mt-5 w-full">Send inquiry</Btn>
      </div>
      <div className="flex flex-col justify-between">
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">Suggested space</p>
          <div className="rounded-2xl bg-white p-4">
            <p className="i-display text-[20px]">{guests <= 24 ? "The Wine Room" : guests <= 60 ? "The Garden Room" : "Full buyout"}</p>
            <p className="text-[12px] opacity-60">{guests <= 24 ? "Seats up to 24" : guests <= 60 ? "Seats up to 60" : "Up to 150 guests"}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-[#b5401f] p-4 text-white">
          <p className="text-[12px] font-semibold">Routed to the events manager</p>
          <p className="mt-1 text-[11px] opacity-70">Reply within one business day</p>
        </div>
        <p className="text-[10.5px] opacity-40">Try it: drag the guest count</p>
      </div>
    </div>
  );
}

function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-[#f6efe3] text-[#2a1c12] [--m-r:12px]";
  if (i === 0)
    return (
      <div className={cn(wrap, "flex items-center justify-center gap-10")}>
        <PhoneFrame className="w-[250px]">
          <div className="h-[450px]">
            <PhoneMenu />
          </div>
        </PhoneFrame>
        <div className="w-[260px] space-y-3">
          <p className="i-display text-[26px] leading-tight">A menu that reads like a menu</p>
          {["Real text, not a PDF", "Dietary tags guests filter by", "You edit prices in seconds", "Search engines read every dish"].map((t) => (
            <p key={t} className="flex items-center gap-2.5 text-[13px]">
              <Check className="h-4 w-4 text-[color:var(--i-accent)]" /> {t}
            </p>
          ))}
          <p className="pt-2 text-[11px] opacity-45">Try it: tap the menu tabs</p>
        </div>
      </div>
    );
  if (i === 1) return <Ordering />;
  if (i === 2)
    return (
      <div className={cn(wrap, "grid grid-cols-[1fr_1fr] gap-6 p-8")}>
        <div className="relative overflow-hidden rounded-3xl bg-[#f1e3cf] p-6 text-[#2a1c12]">
          <Plate kind="soup" className="absolute -bottom-10 -right-10 h-48 w-48" />
          <p className="i-script text-[24px] text-[#b5401f]">Join us</p>
          <p className="i-display text-[30px] leading-tight">Reserve a table</p>
          <p className="mt-2 max-w-[200px] text-[12px] opacity-70">Book through your reservation system, right from your website.</p>
        </div>
        <div className="rounded-3xl bg-white p-6">
          <div className="grid grid-cols-3 gap-2 text-[12px]">
            {[
              ["Party", "4 guests"],
              ["Date", "Fri, Oct 9"],
              ["Seating", "Dining room"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-[#e2d4bf] p-2.5">
                <p className="text-[10px] uppercase tracking-[0.1em] opacity-50">{k}</p>
                <p className="font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] opacity-60">Available times</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {["5:30", "6:00", "6:45", "7:15", "7:30", "8:00", "8:45", "9:15"].map((t, k) => (
              <span key={t} className={cn("rounded-full border border-[#e2d4bf] bg-[var(--i-surface)] py-2 text-center text-[12px] font-semibold", k === 3 && "ix-slot", [1, 6].includes(k) && "opacity-30 line-through")} style={{ ["--delay" as string]: "0.6s" }}>
                {t}
              </span>
            ))}
          </div>
          <Btn className="mt-5 w-full">Complete reservation</Btn>
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "p-7")}>
        <div className="grid h-full grid-cols-4 grid-rows-2 gap-3">
          {(
            [
              ["pasta", "col-span-2 row-span-2", "#3b2416", "Handmade pasta, every day"],
              ["salad", "", "#4d5b2a", "From Gulf Coast farms"],
              ["steak", "", "#2a1c12", "Wood-fired"],
              ["dessert", "", "#7c2d12", "Pastry by our team"],
              ["fish", "", "#1e3a5f", "Today's catch"],
            ] as const
          ).map(([k, span, bg, cap], n) => (
            <motion.div key={k} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: n * 0.1 }} className={cn("group relative flex items-center justify-center overflow-hidden rounded-2xl", span)} style={{ background: `radial-gradient(circle at 40% 35%, ${bg}cc, ${bg})` }}>
              <Plate kind={k} className={cn("transition-transform duration-700 group-hover:scale-110", n === 0 ? "h-72 w-72" : "h-28 w-28")} />
              <p className="absolute bottom-3 left-4 text-[11.5px] font-semibold text-white/90">{cap}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  if (i === 4) return <Events />;
  return (
    <div className={cn(wrap, "p-8")}>
      <p className="i-display text-[28px]">One set of details, everywhere</p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#e2d4bf] bg-white">
        <div className="grid grid-cols-[1.3fr_repeat(4,1fr)] border-b border-[#e2d4bf] bg-[#fbf6ec] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] opacity-70">
          <span />
          <span>Website</span>
          <span>Google</span>
          <span>Apple Maps</span>
          <span>Yelp</span>
        </div>
        {["Hours", "Address", "Phone", "Menu link", "Holiday hours"].map((row) => (
          <div key={row} className="grid grid-cols-[1.3fr_repeat(4,1fr)] items-center border-b border-[#e2d4bf] px-5 py-3.5 text-[13px] last:border-0">
            <span className="font-semibold">{row}</span>
            {[0, 1, 2, 3].map((k) => (
              <span key={k} className="flex items-center gap-1.5 text-emerald-700">
                <Check className="h-4 w-4" /> <span className="text-[11px]">Matches</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-[12px] opacity-70">
        <Utensils className="h-4 w-4 text-[color:var(--i-accent)]" /> Restaurant structured data with menu, hours and reservations
      </p>
    </div>
  );
}

export const restaurant: IndustryTheme = {
  key: "restaurant",
  fontHref: "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Karla:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Caveat:wght@500;700&family=JetBrains+Mono:wght@500&display=swap",
  vars: {
    "--i-bg": "#fdfbf7",
    "--i-fg": "#2a1c12",
    "--i-muted": "#6b5848",
    "--i-accent": "#b5401f",
    "--i-accent2": "#e8a23a",
    "--i-accent-fg": "#fff8ee",
    "--i-surface": "#ffffff",
    "--i-line": "#ece3d5",
    "--i-soft": "#f7f2ea",
    "--i-display": "'DM Serif Display', Georgia, serif",
    "--i-display-weight": "400",
    "--i-display-track": "-0.015em",
    "--i-body": "'Karla', system-ui, sans-serif",
    "--i-script": "'Caveat', cursive",
    "--i-mono": "'JetBrains Mono', ui-monospace, monospace",
    "--i-r": "20px",
    "--i-btn": "999px",
    "--i-cta-bg": "#2a1c12",
    "--i-cta-fg": "#f7f1e6",
  },
  Hero,
  Preview,
  stage: { url: "bayouandvine.com" },
  fixes: [0, 1, 5, 4],
  problemLabel: (i) => ["The menu", "Commissions", "Listings", "Events"][i] ?? "",
  labels: {
    problems: { kicker: "What's costing you covers", title: "Where hospitality websites lose guests", intro: "Four leaks between a hungry search and a seated table, a booked room or a confirmed event. Select one to see the fix." },
    capabilities: { kicker: "On the menu", title: "Everything guests need, in two taps", intro: "Menus, ordering, reservations, rooms and events, designed around your food and your space, and built to work on a phone at 6 PM." },
    research: "What diners do before they book",
    work: "From our kitchen",
    pricing: { kicker: "Prix fixe", title: "Clear starting prices" },
    faq: "Questions owners, chefs and GMs ask",
    cta: { title: "Ready to fill more tables and rooms?", body: "Book a free consultation. We'll review your current site and send a clear written plan and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#b5401f] opacity-30 blur-[110px]" />
      <Plate kind="pasta" className="absolute -bottom-24 right-[8%] h-72 w-72 opacity-25" />
    </>
  ),
};
