// Sample graphic design pieces for the Graphic Design page, drawn entirely in code (no images).
// Every business here is fictional and the pages label them as sample concepts.
// Sizes use container query units (cqw), so each piece scales with the box it's placed in.
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const cq = (n: number) => `${n}cqw`;

/** The outer box sets the size and is the container that cqw units measure; the inner layer carries
 *  the piece's own styling (padding, radius, shadow), so those can use cqw too. */
function Box({ ratio, className, style, children }: { ratio: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: ratio, containerType: "inline-size" }}>
      <div className={cn("absolute inset-0", className)} style={style}>
        {children}
      </div>
    </div>
  );
}

const serif = "ui-serif, Georgia, 'Times New Roman', serif";
const paper = "0 1.5cqw 4cqw -1cqw rgba(15,23,42,0.35), 0 0.3cqw 0.8cqw rgba(15,23,42,0.12)";

function Leaf({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 20C4 11 10 4 20 4c0 10-7 16-16 16Z" fill={color} />
      <path d="M4.5 19.5 15 9" stroke="rgba(0,0,0,0.25)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/* ── Copperleaf Coffee: business cards ─────────────────────────────────────────────────────────── */
export function BusinessCards() {
  return (
    <Box ratio={1.3}>
      <div className="absolute flex items-center justify-center" style={{ left: "2%", top: "5%", width: "74%", aspectRatio: 1.75, background: "#1f3d2b", borderRadius: cq(1.4), transform: "rotate(-8deg)", boxShadow: paper }}>
        <div className="flex items-center" style={{ gap: cq(1.6) }}>
          <span className="shrink-0" style={{ width: cq(5.4), height: cq(5.4) }}>
            <Leaf color="#c9773b" className="h-full w-full" />
          </span>
          <span style={{ color: "#f5efe4", fontFamily: serif, fontSize: cq(4.4), letterSpacing: "0.22em" }}>COPPERLEAF</span>
        </div>
      </div>
      <div
        className="absolute flex flex-col justify-between"
        style={{ right: "2%", bottom: "5%", width: "74%", aspectRatio: 1.75, background: "#f6f0e6", borderRadius: cq(1.4), transform: "rotate(3deg)", boxShadow: paper, padding: cq(4.4), borderLeft: `${cq(1.2)} solid #c9773b` }}
      >
        <div className="flex items-center" style={{ gap: cq(1.2) }}>
          <span style={{ width: cq(3.6), height: cq(3.6) }}>
            <Leaf color="#1f3d2b" className="h-full w-full" />
          </span>
          <span style={{ fontFamily: serif, fontSize: cq(2.6), color: "#1f3d2b" }}>Copperleaf Coffee Roasters</span>
        </div>
        <div>
          <p style={{ fontFamily: serif, fontSize: cq(4.8), color: "#1f3d2b", lineHeight: 1.05 }}>Maya Torres</p>
          <p style={{ fontSize: cq(1.9), color: "#c9773b", letterSpacing: "0.2em", fontWeight: 700, marginTop: cq(0.8) }}>HEAD ROASTER</p>
          <p style={{ fontSize: cq(1.9), color: "#4b5563", marginTop: cq(1.8), lineHeight: 1.5 }}>
            (713) 555-0186 · maya@copperleaf.coffee
            <br />
            1418 Westheimer Rd, Houston, TX
          </p>
        </div>
      </div>
    </Box>
  );
}

/* ── Harbor & Pine Realty: open house flyer ────────────────────────────────────────────────────── */
export function Flyer() {
  return (
    <Box ratio={17 / 22} style={{ background: "#fff", boxShadow: paper, borderRadius: cq(0.8), overflow: "hidden" }}>
      <div className="relative" style={{ height: "50%", background: "linear-gradient(#cfe3f3, #f1f6fa)" }}>
        <svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <circle cx="160" cy="26" r="11" fill="#fde68a" />
          <rect x="0" y="92" width="200" height="18" fill="#86b16d" />
          <circle cx="26" cy="72" r="18" fill="#4d7c4b" />
          <circle cx="40" cy="78" r="14" fill="#5f9159" />
          <rect x="31" y="84" width="4" height="10" fill="#6b4f3a" />
          <rect x="62" y="56" width="90" height="38" fill="#f8fafc" />
          <polygon points="56,58 107,28 158,58" fill="#334155" />
          <rect x="128" y="32" width="9" height="16" fill="#475569" />
          <rect x="70" y="64" width="16" height="13" fill="#93c5fd" stroke="#e2e8f0" strokeWidth="1.5" />
          <rect x="126" y="64" width="16" height="13" fill="#93c5fd" stroke="#e2e8f0" strokeWidth="1.5" />
          <rect x="99" y="68" width="14" height="26" fill="#13294b" />
          <circle cx="168" cy="80" r="13" fill="#5f9159" />
        </svg>
        <div className="absolute bottom-0 left-0" style={{ background: "#13294b", padding: `${cq(2.6)} ${cq(5)}` }}>
          <p style={{ color: "#fff", fontWeight: 800, fontSize: cq(7.4), letterSpacing: "0.04em", lineHeight: 1 }}>OPEN HOUSE</p>
          <p style={{ color: "#c8a24a", fontWeight: 700, fontSize: cq(2.8), letterSpacing: "0.18em", marginTop: cq(1.2) }}>SATURDAY · 1 – 4 PM</p>
        </div>
      </div>
      <div style={{ padding: `${cq(4.5)} ${cq(5)} 0` }}>
        <p style={{ color: "#13294b", fontWeight: 700, fontSize: cq(3.6) }}>4418 Magnolia Bend · The Heights</p>
        <p style={{ color: "#c8a24a", fontWeight: 800, fontSize: cq(7.2), lineHeight: 1.1, marginTop: cq(1) }}>$489,000</p>
        <div className="grid grid-cols-3" style={{ gap: cq(1.6), marginTop: cq(3) }}>
          {["4 Beds", "3 Baths", "2,450 sq ft"].map((t) => (
            <span key={t} className="text-center" style={{ border: "1px solid #e5e7eb", padding: `${cq(1.6)} 0`, fontSize: cq(2.6), fontWeight: 600, color: "#13294b" }}>
              {t}
            </span>
          ))}
        </div>
        <p style={{ color: "#6b7280", fontSize: cq(2.5), marginTop: cq(3), lineHeight: 1.45 }}>Updated kitchen, oversized backyard, walk to Heights parks and trails.</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between" style={{ background: "#13294b", padding: `${cq(3)} ${cq(5)}` }}>
        <span style={{ color: "#c8a24a", fontWeight: 700, fontSize: cq(2.6), letterSpacing: "0.14em" }}>HARBOR &amp; PINE</span>
        <span style={{ color: "#fff", fontSize: cq(2.3) }}>Elena Brooks · (713) 555-0124</span>
      </div>
    </Box>
  );
}

/* ── Willowbrook Family Dental: tri-fold brochure (inside spread) ──────────────────────────────── */
function Tooth({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden>
      <path d="M7 3c2 0 3 1 5 1s3-1 5-1c3 0 4 3 3 7-1 3-1 5-2 8-.5 2-2 3-3 0l-1-4c-.3-1-1.7-1-2 0l-1 4c-1 3-2.5 2-3 0-1-3-1-5-2-8-1-4 0-7 3-7Z" fill={color} />
    </svg>
  );
}
export function Trifold() {
  const panel = { padding: cq(3.2) } as const;
  return (
    <Box ratio={1.55} style={{ boxShadow: paper, borderRadius: cq(0.6), overflow: "hidden" }}>
      <div className="grid h-full grid-cols-3">
        <div className="relative bg-white" style={panel}>
          <p style={{ color: "#0f766e", fontFamily: serif, fontSize: cq(3) }}>Our services</p>
          <ul style={{ marginTop: cq(2) }}>
            {["Cleanings & exams", "Whitening", "Clear aligners", "Emergency visits", "Kids' dentistry"].map((t) => (
              <li key={t} className="flex items-center" style={{ gap: cq(1), fontSize: cq(1.75), color: "#374151", padding: `${cq(0.7)} 0`, borderBottom: "1px solid #f1f5f9" }}>
                <span className="shrink-0 rounded-full" style={{ width: cq(0.9), height: cq(0.9), background: "#14b8a6" }} />
                {t}
              </li>
            ))}
          </ul>
          <div style={{ marginTop: cq(2.4), background: "#ccfbf1", padding: cq(1.6), borderRadius: cq(0.6) }}>
            <p style={{ fontSize: cq(1.4), color: "#0f766e", fontWeight: 700, letterSpacing: "0.12em" }}>NEW PATIENTS</p>
            <p style={{ fontSize: cq(3.2), color: "#134e4a", fontWeight: 800 }}>$79 exam</p>
          </div>
          <span className="pointer-events-none absolute inset-y-0 right-0 w-1/4" style={{ background: "linear-gradient(90deg, transparent, rgba(15,23,42,0.07))" }} />
        </div>
        <div className="relative flex flex-col items-center justify-center text-center" style={{ ...panel, background: "#0f766e" }}>
          <span className="flex items-center justify-center rounded-full bg-white" style={{ width: cq(12), height: cq(12), padding: cq(2.6) }}>
            <Tooth color="#0f766e" />
          </span>
          <p style={{ color: "#fff", fontFamily: serif, fontSize: cq(3), lineHeight: 1.2, marginTop: cq(2.4) }}>Gentle care for the whole family</p>
          <p style={{ color: "#99f6e4", fontSize: cq(1.5), marginTop: cq(1.6) }}>Same-week appointments · Most insurance accepted</p>
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/5" style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.12), transparent)" }} />
        </div>
        <div className="relative flex flex-col justify-between" style={{ ...panel, background: "#ecfdf9" }}>
          <div>
            <span className="flex items-center justify-center rounded-full" style={{ width: cq(6.4), height: cq(6.4), padding: cq(1.4), background: "#0f766e" }}>
              <Tooth color="#fff" />
            </span>
            <p style={{ color: "#0f766e", fontFamily: serif, fontSize: cq(4), marginTop: cq(2) }}>Willowbrook</p>
            <p style={{ color: "#115e59", fontSize: cq(1.5), letterSpacing: "0.26em", fontWeight: 700 }}>FAMILY DENTAL</p>
          </div>
          <p style={{ color: "#115e59", fontSize: cq(1.5) }}>Book online · willowbrookdental.com</p>
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/4" style={{ background: "linear-gradient(90deg, rgba(15,23,42,0.06), transparent)" }} />
        </div>
      </div>
    </Box>
  );
}

/* ── Stonegate Roofing: EDDM postcard ──────────────────────────────────────────────────────────── */
function RoofMark({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 16" className="h-full w-full" aria-hidden>
      <path d="M1 15 12 2l11 13h-4l-7-8-7 8Z" fill={color} />
    </svg>
  );
}
export function Postcard() {
  return (
    <Box ratio={1.5} style={{ background: "#fff", boxShadow: paper, borderRadius: cq(0.8), overflow: "hidden", transform: "rotate(-1.5deg)" }}>
      <div className="grid h-full" style={{ gridTemplateColumns: "54% 46%" }}>
        <div className="relative overflow-hidden" style={{ background: "#1f2937" }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <pattern id="shingles" width="10" height="6" patternUnits="userSpaceOnUse">
                <rect width="10" height="6" fill="#374151" />
                <path d="M0 6h10M5 0v3M0 3h10M10 3v3M0 3v3" stroke="#1f2937" strokeWidth="0.8" />
              </pattern>
            </defs>
            <polygon points="0,100 0,58 60,18 100,40 100,100" fill="url(#shingles)" />
            <polygon points="60,18 100,40 100,46 60,24 0,64 0,58" fill="#f97316" />
          </svg>
          <p className="absolute" style={{ left: cq(3), top: cq(3), color: "#fdba74", fontWeight: 800, fontSize: cq(2.4), letterSpacing: "0.14em" }}>
            STORM SEASON
            <br />
            IS HERE
          </p>
        </div>
        <div className="relative flex flex-col justify-center" style={{ padding: cq(3.4) }}>
          <span className="absolute text-center" style={{ right: cq(2), top: cq(2), border: "1px solid #9ca3af", padding: cq(0.6), fontSize: cq(1), color: "#6b7280", lineHeight: 1.3 }}>
            PRSRT STD
            <br />
            US POSTAGE
            <br />
            EDDM RETAIL
          </span>
          <p style={{ color: "#f97316", fontWeight: 900, fontSize: cq(8.6), lineHeight: 0.95 }}>FREE</p>
          <p style={{ color: "#111827", fontWeight: 800, fontSize: cq(3.6), lineHeight: 1.05 }}>ROOF INSPECTION</p>
          <p style={{ color: "#6b7280", fontSize: cq(1.7), marginTop: cq(1.4) }}>Licensed &amp; insured · Help with insurance claims</p>
          <p className="self-start" style={{ background: "#f97316", color: "#fff", fontWeight: 800, fontSize: cq(2.4), padding: `${cq(0.8)} ${cq(1.8)}`, marginTop: cq(2) }}>(713) 555-0142</p>
          <div className="flex items-center" style={{ gap: cq(0.8), marginTop: cq(2.2) }}>
            <span style={{ width: cq(3.4), height: cq(2.3) }}>
              <RoofMark color="#111827" />
            </span>
            <span style={{ fontWeight: 800, fontSize: cq(1.9), color: "#111827", letterSpacing: "0.08em" }}>STONEGATE ROOFING</span>
          </div>
        </div>
      </div>
    </Box>
  );
}

/* ── Tidewater Kitchen: restaurant menu ────────────────────────────────────────────────────────── */
export function Menu() {
  const section = (title: string, items: [string, string, string?][]) => (
    <div style={{ marginTop: cq(5) }}>
      <p style={{ color: "#e76f51", fontWeight: 700, fontSize: cq(2.6), letterSpacing: "0.3em" }}>{title}</p>
      {items.map(([name, price, note]) => (
        <div key={name} style={{ marginTop: cq(2.4) }}>
          <div className="flex items-end" style={{ gap: cq(1.2), fontFamily: serif, color: "#0c3b5a", fontSize: cq(3.4) }}>
            <span className="whitespace-nowrap">{name}</span>
            <span className="flex-1" style={{ borderBottom: "1px dotted #94a3b8", marginBottom: cq(1) }} />
            <span>{price}</span>
          </div>
          {note && <p style={{ fontSize: cq(2.3), color: "#64748b", fontStyle: "italic" }}>{note}</p>}
        </div>
      ))}
    </div>
  );
  return (
    <Box ratio={0.68} style={{ background: "#faf6ee", boxShadow: paper, borderRadius: cq(0.8), padding: `${cq(8)} ${cq(8)}` }}>
      <div className="text-center">
        <p style={{ fontFamily: serif, color: "#0c3b5a", fontSize: cq(9), letterSpacing: "0.14em", lineHeight: 1 }}>TIDEWATER</p>
        <p style={{ color: "#e76f51", fontSize: cq(2.6), letterSpacing: "0.3em", fontWeight: 700, marginTop: cq(1.6) }}>KITCHEN &amp; OYSTER BAR</p>
        <svg viewBox="0 0 120 8" className="mx-auto" style={{ width: "46%", marginTop: cq(3) }} aria-hidden>
          <path d="M0 4c10-6 20 6 30 0s20 6 30 0 20 6 30 0 20 6 30 0" fill="none" stroke="#0c3b5a" strokeWidth="1.2" />
        </svg>
      </div>
      {section("STARTERS", [
        ["Gulf oysters, half dozen", "18", "Mignonette, lemon, horseradish"],
        ["Crab hushpuppies", "12"],
        ["Blackened shrimp tacos", "16"],
      ])}
      {section("MAINS", [
        ["Redfish on the half shell", "32", "Lemon butter, charred corn"],
        ["Shrimp & grits", "26"],
        ["Cajun seafood boil", "34"],
      ])}
    </Box>
  );
}

/* ── Pulse Athletic Club: Instagram post on a phone ────────────────────────────────────────────── */
export function SocialPhone() {
  return (
    <Box ratio={9 / 18.5} style={{ background: "#0b0b0c", borderRadius: cq(12), padding: cq(3.6), boxShadow: "0 3cqw 8cqw -2cqw rgba(15,23,42,0.55)" }}>
      <div className="flex h-full flex-col overflow-hidden bg-white" style={{ borderRadius: cq(9) }}>
        <div className="flex items-center justify-between" style={{ padding: `${cq(9)} ${cq(5)} ${cq(3)}` }}>
          <div className="flex items-center" style={{ gap: cq(2.4) }}>
            <span className="rounded-full" style={{ width: cq(8), height: cq(8), background: "conic-gradient(#a3e635, #0a0a0a, #a3e635)", padding: cq(0.8) }}>
              <span className="flex h-full w-full items-center justify-center rounded-full bg-black" style={{ color: "#a3e635", fontWeight: 900, fontSize: cq(3.4) }}>P</span>
            </span>
            <span>
              <span className="block" style={{ fontWeight: 700, fontSize: cq(3.6), color: "#111" }}>pulseathletic</span>
              <span className="block" style={{ fontSize: cq(2.8), color: "#6b7280" }}>Houston, Texas</span>
            </span>
          </div>
          <span style={{ fontSize: cq(5), color: "#111", lineHeight: 1 }}>···</span>
        </div>
        <div className="relative flex aspect-square flex-col justify-between overflow-hidden" style={{ background: "#0a0a0a", padding: cq(6) }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-40" aria-hidden>
            <path d="M-10 80 70 -10M10 110 110 10M40 115 115 40" stroke="#a3e635" strokeWidth="5" />
          </svg>
          <p className="relative" style={{ color: "#a3e635", fontWeight: 800, fontSize: cq(3.2), letterSpacing: "0.24em" }}>NEW MEMBER SPECIAL</p>
          <div className="relative">
            <p style={{ color: "#fff", fontWeight: 900, fontSize: cq(14), lineHeight: 0.9, letterSpacing: "-0.02em" }}>NEW YEAR.</p>
            <p style={{ color: "#a3e635", fontWeight: 900, fontSize: cq(14), lineHeight: 0.9, letterSpacing: "-0.02em" }}>NEW PR.</p>
          </div>
          <p className="relative self-start" style={{ background: "#a3e635", color: "#0a0a0a", fontWeight: 900, fontSize: cq(4.4), padding: `${cq(1.6)} ${cq(3.4)}` }}>FIRST MONTH $1</p>
        </div>
        <div style={{ padding: `${cq(3.6)} ${cq(5)}` }}>
          <div className="flex" style={{ gap: cq(4) }}>
            {["M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z", "M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.6A8 8 0 1 1 21 12Z", "m22 3-10 10M22 3l-6.5 18-3.5-8-8-3.5Z"].map((d) => (
              <svg key={d} viewBox="0 0 24 24" style={{ width: cq(6.4), height: cq(6.4) }} fill="none" stroke="#111" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                <path d={d} />
              </svg>
            ))}
          </div>
          <p style={{ fontWeight: 700, fontSize: cq(3.6), color: "#111", marginTop: cq(2.4) }}>2,184 likes</p>
          <p style={{ fontSize: cq(3.3), color: "#111", marginTop: cq(1), lineHeight: 1.35 }}>
            <strong>pulseathletic</strong> Your first month is on us. Classes, coaching and open gym 24/7.
          </p>
        </div>
      </div>
    </Box>
  );
}

/* ── Willowbrook Dental: display ad set ────────────────────────────────────────────────────────── */
function SizeTag({ children }: { children: ReactNode }) {
  return <p style={{ fontSize: cq(1.9), color: "#64748b", fontWeight: 600, marginTop: cq(1), letterSpacing: "0.06em" }}>{children}</p>;
}
export function AdSet() {
  const cta = (size: number) => (
    <span style={{ background: "#fff", color: "#0f766e", fontWeight: 800, fontSize: cq(size), padding: `${cq(size * 0.4)} ${cq(size * 0.9)}`, borderRadius: cq(size * 2) }}>Book online →</span>
  );
  return (
    <Box ratio={1.3}>
      <div>
        <div className="flex items-center justify-between" style={{ aspectRatio: 728 / 90, background: "linear-gradient(90deg, #0f766e, #14b8a6)", padding: `0 ${cq(3)}`, boxShadow: paper }}>
          <span style={{ color: "#fff", fontFamily: serif, fontSize: cq(3.2) }}>Willowbrook Family Dental</span>
          <span style={{ color: "#ccfbf1", fontWeight: 700, fontSize: cq(2.6) }}>New patient exam $79</span>
          {cta(2)}
        </div>
        <SizeTag>728 × 90 LEADERBOARD</SizeTag>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "56% 40%", gap: "4%", marginTop: cq(4) }}>
        <div>
          <div className="relative flex flex-col justify-between overflow-hidden" style={{ aspectRatio: 300 / 250, background: "#0f766e", padding: cq(3.6), boxShadow: paper }}>
            <span className="absolute rounded-full" style={{ right: `-${cq(8)}`, top: `-${cq(8)}`, width: cq(26), height: cq(26), background: "#14b8a6", opacity: 0.6 }} />
            <span className="relative" style={{ width: cq(7), height: cq(7) }}>
              <Tooth color="#ccfbf1" />
            </span>
            <div className="relative">
              <p style={{ color: "#ccfbf1", fontSize: cq(2.2), fontWeight: 700, letterSpacing: "0.16em" }}>NEW PATIENTS</p>
              <p style={{ color: "#fff", fontWeight: 900, fontSize: cq(8), lineHeight: 1 }}>$79</p>
              <p style={{ color: "#fff", fontSize: cq(2.5) }}>Exam, X-rays &amp; cleaning</p>
            </div>
            <span className="relative self-start">{cta(2.2)}</span>
          </div>
          <SizeTag>300 × 250</SizeTag>
        </div>
        <div>
          <div className="flex flex-col items-center justify-center text-center" style={{ aspectRatio: 320 / 100 / 1.6, background: "#ecfdf9", border: "1px solid #99f6e4", padding: cq(1.6), boxShadow: paper }}>
            <p style={{ color: "#0f766e", fontWeight: 800, fontSize: cq(2.6) }}>$79 new patient exam</p>
            <p style={{ color: "#115e59", fontSize: cq(1.9), marginTop: cq(0.4) }}>Book online today</p>
          </div>
          <SizeTag>320 × 100 MOBILE</SizeTag>
          <div className="flex flex-col justify-center" style={{ aspectRatio: 1, background: "#fff", border: "1px solid #e2e8f0", padding: cq(2.4), marginTop: cq(2.4), boxShadow: paper }}>
            <p style={{ fontSize: cq(1.6), color: "#64748b" }}>Sponsored</p>
            <p style={{ color: "#0f766e", fontWeight: 800, fontSize: cq(3), lineHeight: 1.1, marginTop: cq(0.8) }}>Smile brighter this spring</p>
            <p style={{ fontSize: cq(1.8), color: "#334155", marginTop: cq(0.8) }}>Same-week visits in Katy &amp; Cypress</p>
          </div>
          <SizeTag>1080 × 1080 SOCIAL</SizeTag>
        </div>
      </div>
    </Box>
  );
}

/* ── Stonegate Roofing: yard sign ──────────────────────────────────────────────────────────────── */
export function YardSign() {
  return (
    <Box ratio={1.15}>
      <div className="absolute inset-x-0 bottom-0" style={{ height: "18%", background: "linear-gradient(#7fb069, #5b8c4a)", borderRadius: `${cq(40)} ${cq(40)} 0 0 / ${cq(4)} ${cq(4)} 0 0` }} />
      {["30%", "66%"].map((left) => (
        <span key={left} className="absolute" style={{ left, top: "60%", width: cq(1.2), height: "32%", background: "linear-gradient(90deg, #9ca3af, #e5e7eb, #9ca3af)" }} />
      ))}
      <div className="absolute flex flex-col items-center justify-center text-center" style={{ left: "10%", right: "10%", top: "4%", aspectRatio: 24 / 18, background: "#1f2937", borderTop: `${cq(3)} solid #f97316`, boxShadow: paper, padding: cq(3) }}>
        <span style={{ width: cq(12), height: cq(8) }}>
          <RoofMark color="#f97316" />
        </span>
        <p style={{ color: "#fff", fontWeight: 900, fontSize: cq(8.4), lineHeight: 1, letterSpacing: "0.02em", marginTop: cq(1.6) }}>STONEGATE</p>
        <p style={{ color: "#f97316", fontWeight: 800, fontSize: cq(3.4), letterSpacing: "0.5em", marginTop: cq(0.6) }}>ROOFING</p>
        <p style={{ color: "#d1d5db", fontSize: cq(2.8), marginTop: cq(2.6) }}>Another roof done right.</p>
        <p style={{ color: "#fff", background: "#f97316", fontWeight: 900, fontSize: cq(4.6), padding: `${cq(0.6)} ${cq(2.4)}`, marginTop: cq(2.4) }}>713·555·0142</p>
      </div>
    </Box>
  );
}

/* ── Meridian Cloud: retractable trade-show banner ─────────────────────────────────────────────── */
function QR({ seed = 7 }: { seed?: number }) {
  const cells: boolean[] = [];
  let x = seed;
  for (let i = 0; i < 121; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    cells.push(x % 3 === 0);
  }
  const finder = (r: number, c: number) => (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
  return (
    <svg viewBox="0 0 11 11" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect width="11" height="11" fill="#fff" />
      {cells.map((on, i) => {
        const r = Math.floor(i / 11);
        const c = i % 11;
        if (finder(r, c)) return null;
        return on ? <rect key={i} x={c} y={r} width="1" height="1" fill="#111827" /> : null;
      })}
      {[
        [0, 0],
        [0, 8],
        [8, 0],
      ].map(([r, c]) => (
        <g key={`${r}${c}`}>
          <rect x={c} y={r} width="3" height="3" fill="#111827" />
          <rect x={c + 0.6} y={r + 0.6} width="1.8" height="1.8" fill="#fff" />
          <rect x={c + 1} y={r + 1} width="1" height="1" fill="#111827" />
        </g>
      ))}
    </svg>
  );
}
export function RollUp() {
  return (
    <Box ratio={0.42}>
      <div className="absolute flex flex-col justify-between overflow-hidden" style={{ left: "15%", width: "70%", top: "2%", bottom: "8%", background: "linear-gradient(170deg, #312e81, #4338ca 45%, #7c3aed)", padding: cq(4.55), boxShadow: paper }}>
        <div className="flex items-center" style={{ gap: cq(1.4) }}>
          <svg viewBox="0 0 24 24" style={{ width: cq(5.6), height: cq(5.6) }} aria-hidden>
            <path d="M12 2 21 7v10l-9 5-9-5V7Z" fill="none" stroke="#c4b5fd" strokeWidth="2.2" />
          </svg>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: cq(4.2) }}>meridian</span>
        </div>
        <div>
          <p style={{ color: "#fff", fontWeight: 800, fontSize: cq(8.05), lineHeight: 1.02 }}>Cloud security, simplified.</p>
          <ul style={{ marginTop: cq(4.55) }}>
            {["24/7 monitoring", "SOC 2 ready", "Fixed monthly price"].map((t) => (
              <li key={t} className="flex items-center" style={{ gap: cq(1.4), color: "#ddd6fe", fontSize: cq(2.8), marginTop: cq(1.75) }}>
                <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: cq(3.5), height: cq(3.5), background: "#a78bfa", color: "#1e1b4b", fontSize: cq(2.27), fontWeight: 900 }}>
                  ✓
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-end justify-between">
          <span style={{ color: "#c4b5fd", fontSize: cq(2.45), fontWeight: 700, letterSpacing: "0.12em" }}>
            VISIT
            <br />
            BOOTH 214
          </span>
          <span style={{ width: cq(12.25), height: cq(12.25), padding: cq(0.88), background: "#fff" }}>
            <QR />
          </span>
        </div>
      </div>
      <div className="absolute" style={{ left: "8%", width: "84%", bottom: "4%", height: "3%", background: "linear-gradient(#e5e7eb, #9ca3af)", borderRadius: cq(1.75) }} />
      <div className="absolute" style={{ left: "2%", width: "96%", bottom: "1.5%", height: "2.4%", background: "radial-gradient(closest-side, rgba(15,23,42,0.3), transparent)" }} />
    </Box>
  );
}

/* ── Stonegate Roofing: vehicle wrap ───────────────────────────────────────────────────────────── */
export function VanWrap() {
  return (
    <Box ratio={2}>
      <svg viewBox="0 0 420 210" className="h-full w-full" aria-hidden>
        <ellipse cx="210" cy="188" rx="190" ry="8" fill="rgba(15,23,42,0.18)" />
        <path d="M24 170V66q0-22 22-22h228q12 0 20 8l50 52 44 8q24 5 24 26v32Z" fill="#fff" stroke="#d1d5db" strokeWidth="1.5" />
        <path d="M24 150q120-28 250-8t138 18v10H24Z" fill="#f97316" />
        <path d="M24 160q120-24 250-6t138 16v0H24Z" fill="#1f2937" />
        <path d="M282 58q8 0 14 6l40 42h-54Z" fill="#cbd5e1" />
        <rect x="222" y="58" width="48" height="48" rx="4" fill="#cbd5e1" />
        <path d="M278 58v112" stroke="#e5e7eb" strokeWidth="2" />
        <g transform="translate(44 58)">
          <path d="M0 22 16 4l16 18h-6L16 11 6 22Z" fill="#1f2937" />
          <text x="40" y="18" fontSize="20" fontWeight="900" fill="#1f2937" fontFamily="Inter, system-ui, sans-serif" letterSpacing="0.5">STONEGATE</text>
          <text x="41" y="33" fontSize="9.5" fontWeight="800" fill="#f97316" fontFamily="Inter, system-ui, sans-serif" letterSpacing="4">ROOFING</text>
          <text x="0" y="50" fontSize="9" fill="#4b5563" fontFamily="Inter, system-ui, sans-serif">Residential &amp; commercial · Free inspections</text>
          <text x="0" y="68" fontSize="15" fontWeight="900" fill="#1f2937" fontFamily="Inter, system-ui, sans-serif">713-555-0142</text>
        </g>
        {[96, 330].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="170" r="25" fill="#111827" />
            <circle cx={cx} cy="170" r="11" fill="#9ca3af" />
            <circle cx={cx} cy="170" r="4" fill="#4b5563" />
          </g>
        ))}
        <rect x="392" y="130" width="12" height="8" rx="2" fill="#fde68a" />
      </svg>
    </Box>
  );
}

/* ── Tidewater Brewing: can labels ─────────────────────────────────────────────────────────────── */
function Can({ base, accent, name, style, label }: { base: string; accent: string; name: string; style: string; label: string }) {
  return (
    <div className="relative" style={{ width: "100%", aspectRatio: 0.55 }}>
      <div className="absolute inset-x-[6%] top-0 rounded-[50%]" style={{ height: "6%", background: "linear-gradient(90deg,#9ca3af,#f3f4f6 40%,#9ca3af)" }} />
      <div className="absolute inset-x-0 overflow-hidden" style={{ top: "3%", bottom: "2%", background: base, borderRadius: `${cq(1.6)} ${cq(1.6)} ${cq(2.4)} ${cq(2.4)}` }}>
        <div className="flex h-full flex-col items-center justify-center text-center" style={{ padding: cq(1.6) }}>
          <p style={{ color: accent, fontWeight: 800, fontSize: cq(2.1), letterSpacing: "0.2em" }}>TIDEWATER</p>
          <svg viewBox="0 0 60 10" style={{ width: "70%", margin: `${cq(1.4)} 0` }} aria-hidden>
            <path d="M0 5c5-5 10 5 15 0s10 5 15 0 10 5 15 0 10 5 15 0" fill="none" stroke={accent} strokeWidth="1.6" />
          </svg>
          <p style={{ color: "#fff", fontWeight: 900, fontSize: cq(4.2), lineHeight: 0.95 }}>{name}</p>
          <p style={{ color: accent, fontWeight: 800, fontSize: cq(2.6), marginTop: cq(0.6) }}>{style}</p>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: cq(1.3), marginTop: cq(3) }}>{label}</p>
        </div>
        <span className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.35), transparent 22%, rgba(255,255,255,0.28) 40%, transparent 58%, rgba(0,0,0,0.4))" }} />
      </div>
    </div>
  );
}
export function CanLabels() {
  return (
    <Box ratio={1.2}>
      <div className="absolute" style={{ left: "18%", top: "6%", width: "30%", filter: "drop-shadow(0 2cqw 2cqw rgba(15,23,42,0.35))" }}>
        <Can base="#be123c" accent="#fde68a" name="SUNSET" style="LAGER" label="4.9% ABV · 16 FL OZ" />
      </div>
      <div className="absolute" style={{ left: "44%", top: "12%", width: "33%", filter: "drop-shadow(0 2cqw 2.4cqw rgba(15,23,42,0.4))" }}>
        <Can base="#0e7490" accent="#fde68a" name="GULF HAZE" style="IPA" label="6.8% ABV · 16 FL OZ" />
      </div>
    </Box>
  );
}

/* ── Magnolia Fun Run: event T-shirt ───────────────────────────────────────────────────────────── */
export function TShirt() {
  return (
    <Box ratio={1.05}>
      <svg viewBox="0 0 200 190" className="h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="tee" x1="0" x2="1">
            <stop offset="0" stopColor="#c7ccd4" />
            <stop offset="0.5" stopColor="#e5e8ec" />
            <stop offset="1" stopColor="#c7ccd4" />
          </linearGradient>
        </defs>
        <path d="M62 14 84 6q16 12 32 0l22 8 42 30-17 30-19-10v118H54V64L35 74 18 44Z" fill="url(#tee)" stroke="#aeb4bd" strokeWidth="1" />
        <path d="M84 6q16 14 32 0" fill="none" stroke="#9aa1ab" strokeWidth="3" />
        <g transform="translate(100 82)">
          <circle r="24" fill="#1e3a5f" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} rx="6" ry="13" cy="-8" fill="#fff" transform={`rotate(${a})`} opacity="0.95" />
          ))}
          <circle r="5" fill="#f4a261" />
        </g>
        <text x="100" y="128" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1e3a5f" fontFamily="Inter, system-ui, sans-serif" letterSpacing="2">MAGNOLIA</text>
        <text x="100" y="142" textAnchor="middle" fontSize="8" fontWeight="800" fill="#e76f51" fontFamily="Inter, system-ui, sans-serif" letterSpacing="3">FUN RUN · 2027</text>
      </svg>
    </Box>
  );
}

/* ── Meridian Cloud: presentation slide on a laptop ────────────────────────────────────────────── */
export function Deck() {
  const bars = [34, 46, 52, 68, 86];
  return (
    <Box ratio={1.5}>
      <div className="absolute" style={{ left: "9%", right: "9%", top: "4%", aspectRatio: 1.6, background: "#111827", borderRadius: `${cq(2)} ${cq(2)} 0 0`, padding: cq(1.6) }}>
        <div className="flex h-full overflow-hidden bg-white" style={{ padding: cq(4) }}>
          <div className="flex w-1/2 flex-col justify-between">
            <span style={{ color: "#4338ca", fontWeight: 700, fontSize: cq(1.8), letterSpacing: "0.14em" }}>MERIDIAN CLOUD</span>
            <div>
              <p style={{ color: "#111827", fontWeight: 800, fontSize: cq(5.2), lineHeight: 1 }}>2027 Growth Plan</p>
              <p style={{ color: "#6b7280", fontSize: cq(1.9), marginTop: cq(1.4) }}>Board meeting · January</p>
            </div>
            <div className="flex" style={{ gap: cq(1.2) }}>
              {["+38% ARR", "112% NRR"].map((k) => (
                <span key={k} style={{ background: "#eef2ff", color: "#4338ca", fontWeight: 800, fontSize: cq(1.8), padding: `${cq(0.6)} ${cq(1.2)}` }}>
                  {k}
                </span>
              ))}
            </div>
          </div>
          <div className="flex w-1/2 items-end justify-around" style={{ borderBottom: "1px solid #e5e7eb", paddingLeft: cq(2) }}>
            {bars.map((h, i) => (
              <span key={i} style={{ width: "13%", height: `${h}%`, background: i === bars.length - 1 ? "#4338ca" : "#c7d2fe", borderRadius: `${cq(0.6)} ${cq(0.6)} 0 0` }} />
            ))}
          </div>
        </div>
      </div>
      <div className="absolute" style={{ left: "2%", right: "2%", top: "calc(4% + 51.25cqw)", height: cq(3), background: "linear-gradient(#e5e7eb, #9ca3af)", borderRadius: `0 0 ${cq(3)} ${cq(3)}` }} />
    </Box>
  );
}
