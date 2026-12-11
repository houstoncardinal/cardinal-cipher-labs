// Product illustrations for the print shop, drawn in code: garment / tote outlines that the designer
// places the print area on, and artwork for the shop's product cards. Sample designs are fictional.
import type { ReactNode } from "react";
import { BusinessCards, Flyer, Postcard } from "@/components/services/graphic-mockups";
import { cn } from "@/lib/utils";

export type GarmentKind = "tee" | "hoodie" | "sweatshirt" | "tote";
export const garmentKindFor = (slug: string): GarmentKind => (slug === "hoodies" ? "hoodie" : slug === "sweatshirts" ? "sweatshirt" : slug === "tote-bags" ? "tote" : "tee");

/** Print-area placement on the garment drawing (viewBox 400 × 440): center x, top, width as fractions. */
export const PRINT_BOX: Record<GarmentKind, Record<"front" | "back", { cx: number; top: number; w: number }>> = {
  tee: { front: { cx: 0.5, top: 0.2, w: 0.38 }, back: { cx: 0.5, top: 0.15, w: 0.4 } },
  sweatshirt: { front: { cx: 0.5, top: 0.21, w: 0.38 }, back: { cx: 0.5, top: 0.17, w: 0.4 } },
  hoodie: { front: { cx: 0.5, top: 0.27, w: 0.33 }, back: { cx: 0.5, top: 0.22, w: 0.4 } },
  tote: { front: { cx: 0.5, top: 0.35, w: 0.5 }, back: { cx: 0.5, top: 0.35, w: 0.5 } },
};

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${c((n >> 16) & 255)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
};
export const isDark = (hex: string) => {
  const n = parseInt((hex || "#ffffff").replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
};

export function Garment({ kind, color, side = "front", className, children }: { kind: GarmentKind; color: string; side?: "front" | "back"; className?: string; children?: ReactNode }) {
  const stroke = shade(color, isDark(color) ? 0.18 : -0.22);
  const id = `g-${kind}-${side}`;
  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: "400 / 440" }}>
      <svg viewBox="0 0 400 440" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.14" />
            <stop offset="0.25" stopColor="#fff" stopOpacity="0.05" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="0.75" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="1" stopColor="#000" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        {kind === "tee" && (
          <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
            <path d="M120 34 L162 20 Q200 44 238 20 L280 34 L372 86 L336 156 L300 138 L300 424 L100 424 L100 138 L64 156 L28 86 Z" fill={color} />
            <path d="M120 34 L162 20 Q200 44 238 20 L280 34 L372 86 L336 156 L300 138 L300 424 L100 424 L100 138 L64 156 L28 86 Z" fill={`url(#${id})`} stroke="none" />
            <path d={side === "front" ? "M162 20 Q200 58 238 20" : "M162 20 Q200 34 238 20"} fill="none" strokeWidth="5" />
          </g>
        )}
        {(kind === "sweatshirt" || kind === "hoodie") && (
          <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
            {kind === "hoodie" && <path d="M146 44 Q150 -6 200 -2 Q250 -6 254 44 Q200 66 146 44 Z" fill={shade(color, -0.08)} />}
            <path d="M116 40 L160 26 Q200 48 240 26 L284 40 L346 74 L394 336 L352 348 L306 160 L306 404 L94 404 L94 160 L48 348 L6 336 L54 74 Z" fill={color} />
            <path d="M116 40 L160 26 Q200 48 240 26 L284 40 L346 74 L394 336 L352 348 L306 160 L306 404 L94 404 L94 160 L48 348 L6 336 L54 74 Z" fill={`url(#${id})`} stroke="none" />
            <rect x="94" y="396" width="212" height="24" rx="4" fill={shade(color, -0.06)} />
            <path d="M8 336 L46 348 L42 368 L2 356 Z M392 336 L354 348 L358 368 L398 356 Z" fill={shade(color, -0.06)} />
            {kind === "sweatshirt" && <path d={side === "front" ? "M160 26 Q200 60 240 26" : "M160 26 Q200 38 240 26"} fill="none" strokeWidth="6" />}
            {kind === "hoodie" && side === "front" && (
              <>
                <path d="M160 28 Q200 74 240 28" fill="none" strokeWidth="3" />
                <path d="M186 58 L182 128 M214 58 L218 128" fill="none" strokeWidth="3" strokeLinecap="round" />
                <path d="M134 300 H266 L286 376 H114 Z" fill={shade(color, -0.04)} />
              </>
            )}
          </g>
        )}
        {kind === "tote" && (
          <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
            <path d="M138 128 V70 Q200 6 262 70 V128" fill="none" strokeWidth="14" strokeLinecap="round" stroke={shade(color, isDark(color) ? 0.1 : -0.12)} />
            <rect x="70" y="120" width="260" height="304" rx="6" fill={color} />
            <rect x="70" y="120" width="260" height="304" rx="6" fill={`url(#${id})`} stroke="none" />
          </g>
        )}
      </svg>
      {children}
    </div>
  );
}

/** The print area's box on the garment drawing, for an area of w × h (mm). */
export function printBoxStyle(kind: GarmentKind, side: "front" | "back", area: { w: number; h: number }) {
  const b = PRINT_BOX[kind][side];
  const wPct = b.w * 100;
  const hPct = ((b.w * 400 * (area.h / area.w)) / 440) * 100;
  return { left: `${(b.cx - b.w / 2) * 100}%`, top: `${b.top * 100}%`, width: `${wPct}%`, height: `${hPct}%` };
}

// ── Shop card artwork ───────────────────────────────────────────────────────────────────────────
function Frame({ children, tint }: { children: ReactNode; tint: string }) {
  return (
    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden" style={{ background: tint }}>
      {children}
    </div>
  );
}

function SampleMark({ ink, line1, line2 }: { ink: string; line1: string; line2: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ color: ink, containerType: "inline-size" }}>
      <span style={{ fontWeight: 900, fontSize: "15cqw", lineHeight: 0.95, letterSpacing: "0.02em", fontFamily: "'Archivo Black', Inter, system-ui, sans-serif" }}>{line1}</span>
      <span style={{ fontWeight: 700, fontSize: "6cqw", letterSpacing: "0.3em", marginTop: "3cqw" }}>{line2}</span>
    </div>
  );
}

function GarmentArt({ kind, color, ink, line1, line2 }: { kind: GarmentKind; color: string; ink: string; line1: string; line2: string }) {
  const b = PRINT_BOX[kind].front;
  return (
    <div className="w-[62%]">
      <Garment kind={kind} color={color}>
        <div className="absolute" style={{ left: `${(b.cx - b.w / 2) * 100}%`, top: `${b.top * 100}%`, width: `${b.w * 100}%`, aspectRatio: "1 / 0.8" }}>
          <SampleMark ink={ink} line1={line1} line2={line2} />
        </div>
      </Garment>
    </div>
  );
}

const paperShadow = "0 18px 40px -16px rgba(15,23,42,0.45), 0 4px 10px rgba(15,23,42,0.12)";

export function ProductArt({ slug }: { slug: string }) {
  switch (slug) {
    case "business-cards":
      return (
        <Frame tint="#f3ede3">
          <div className="w-[78%]">
            <BusinessCards />
          </div>
        </Frame>
      );
    case "flyers":
      return (
        <Frame tint="#e8eef6">
          <div className="w-[44%]">
            <Flyer />
          </div>
        </Frame>
      );
    case "postcards":
      return (
        <Frame tint="#f6ebe2">
          <div className="w-[80%]">
            <Postcard />
          </div>
        </Frame>
      );
    case "greeting-cards":
      return (
        <Frame tint="#e7f0ea">
          <div className="relative h-[66%] w-[60%]" style={{ perspective: "600px" }}>
            <div className="absolute inset-y-0 left-1/2 w-1/2 bg-white" style={{ boxShadow: paperShadow }}>
              <div className="flex h-full flex-col items-center justify-center p-[8%] text-center" style={{ containerType: "inline-size" }}>
                <span style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "10cqw", color: "#1f2937" }}>Wishing you a bright new year</span>
              </div>
            </div>
            <div className="absolute inset-y-0 left-[4%] w-1/2 origin-right bg-[#14532d]" style={{ transform: "rotateY(28deg)", boxShadow: paperShadow }}>
              <div className="flex h-full flex-col items-center justify-center text-center" style={{ containerType: "inline-size" }}>
                <span style={{ fontFamily: "'Great Vibes', 'Brush Script MT', cursive", fontSize: "20cqw", color: "#fef3c7", lineHeight: 1 }}>Season&rsquo;s Greetings</span>
                <span style={{ fontSize: "5cqw", letterSpacing: "0.3em", color: "#d9f99d", marginTop: "6cqw" }}>HARBOR &amp; PINE</span>
              </div>
            </div>
          </div>
        </Frame>
      );
    case "posters":
      return (
        <Frame tint="#ece7df">
          <div className="relative aspect-[2/3] h-[78%] bg-[#0b1324]" style={{ boxShadow: paperShadow, containerType: "inline-size" }}>
            <div className="flex h-full flex-col justify-between p-[9%] text-white">
              <span style={{ fontSize: "7cqw", letterSpacing: "0.3em", color: "#fbbf24" }}>LIVE · JUNE 14</span>
              <span style={{ fontFamily: "'Bebas Neue', Oswald, Impact, sans-serif", fontSize: "28cqw", lineHeight: 0.88 }}>
                JAZZ
                <br />
                ON THE
                <br />
                BAYOU
              </span>
              <span style={{ fontSize: "6cqw", color: "#cbd5e1" }}>Tidewater Kitchen · 8 PM</span>
            </div>
          </div>
        </Frame>
      );
    case "canvas-prints":
      return (
        <Frame tint="#e9e4dc">
          <div className="relative aspect-[4/5] h-[74%]" style={{ boxShadow: "14px 18px 30px -12px rgba(15,23,42,0.45)" }}>
            <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, #f59e0b 0%, #ef4444 38%, #7c3aed 72%, #1e1b4b 100%)" }} />
            <div className="absolute -right-[7%] top-[2%] h-[98%] w-[7%] origin-left" style={{ background: "linear-gradient(180deg,#b45309,#7c3aed 70%,#1e1b4b)", transform: "skewY(40deg)", filter: "brightness(0.7)" }} />
            <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full" aria-hidden>
              <path d="M0 95 Q25 80 50 92 T100 86 V125 H0 Z" fill="#111827" opacity="0.85" />
              <circle cx="70" cy="40" r="12" fill="#fde68a" opacity="0.9" />
            </svg>
          </div>
        </Frame>
      );
    case "framed-posters":
      return (
        <Frame tint="#efeae4">
          <div className="aspect-[3/4] h-[78%] bg-[#1f1f1f] p-[4%]" style={{ boxShadow: paperShadow }}>
            <div className="flex h-full flex-col items-center justify-center bg-[#f8f5ef] p-[10%] text-center" style={{ containerType: "inline-size" }}>
              <svg viewBox="0 0 60 60" className="w-[52%]" aria-hidden>
                <circle cx="30" cy="30" r="26" fill="#1e3a5f" />
                <path d="M8 40 L22 24 L32 34 L40 26 L52 40 Z" fill="#f4a261" />
              </svg>
              <span style={{ fontFamily: "Georgia, serif", fontSize: "11cqw", color: "#1e3a5f", marginTop: "8cqw" }}>Stonegate</span>
              <span style={{ fontSize: "5cqw", letterSpacing: "0.3em", color: "#6b7280" }}>EST. 2009</span>
            </div>
          </div>
        </Frame>
      );
    case "t-shirts":
      return (
        <Frame tint="#e9eef4">
          <GarmentArt kind="tee" color="#1e3a5f" ink="#ffffff" line1="MAGNOLIA" line2="FUN RUN 2027" />
        </Frame>
      );
    case "hoodies":
      return (
        <Frame tint="#eceae6">
          <GarmentArt kind="hoodie" color="#2b2b2b" ink="#f4a261" line1="PULSE" line2="ATHLETIC CLUB" />
        </Frame>
      );
    case "sweatshirts":
      return (
        <Frame tint="#eef0f3">
          <GarmentArt kind="sweatshirt" color="#a7a9ac" ink="#1f3d2b" line1="COPPERLEAF" line2="COFFEE ROASTERS" />
        </Frame>
      );
    case "tote-bags":
      return (
        <Frame tint="#f1ece2">
          <GarmentArt kind="tote" color="#e9dfc9" ink="#1f3d2b" line1="SHOP LOCAL" line2="HOUSTON" />
        </Frame>
      );
    case "mugs":
      return (
        <Frame tint="#e6eef5">
          <svg viewBox="0 0 200 150" className="w-[62%]" aria-hidden>
            <ellipse cx="92" cy="138" rx="62" ry="7" fill="#0f172a" opacity="0.15" />
            <path d="M150 50 q34 0 34 30 t-34 32" fill="none" stroke="#e5e7eb" strokeWidth="12" />
            <path d="M150 50 q34 0 34 30 t-34 32" fill="none" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M34 24 h116 v100 q0 14 -14 14 h-88 q-14 0 -14 -14 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <ellipse cx="92" cy="24" rx="58" ry="7" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="34" y="56" width="116" height="44" fill="#1d4ed8" />
            <text x="92" y="84" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Inter, system-ui, sans-serif" letterSpacing="2">
              MERIDIAN
            </text>
          </svg>
        </Frame>
      );
    default:
      return <Frame tint="#eef2f6">{null}</Frame>;
  }
}
