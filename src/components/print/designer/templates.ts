// Starting layouts for the print designer. Positions are fractions of the trim box, so a template
// fits any size and orientation. Sample wording is marked so the designer can remind customers to
// replace it before ordering. All names and details are placeholders.
import type { FabricObject } from "fabric";
import type { EditorKind } from "@/lib/print/catalog";
import { makeCircle, makeLine, makeQr, makeRect, makeText, type Geometry } from "./engine";

export type Family = "card" | "sheet" | "folded" | "garment" | "wrap";
export type TemplateCtx = { g: Geometry; surface: string; ink: string; landscape: boolean };
export type SurfaceBuild = { background?: string; objects: FabricObject[] };
export type Template = { id: string; name: string; swatch: [string, string]; build: (ctx: TemplateCtx) => SurfaceBuild | null };

export const familyFor = (slug: string, editor: EditorKind): Family =>
  slug === "business-cards" ? "card" : editor === "folded" ? "folded" : editor === "garment" ? "garment" : editor === "wrap" ? "wrap" : "sheet";

const S = true; // sample text marker

const CARD: Template[] = [
  {
    id: "midnight",
    name: "Midnight",
    swatch: ["#111827", "#f59e0b"],
    build: ({ g, surface }) =>
      surface === "front"
        ? {
            background: "#111827",
            objects: [
              makeText(g, { text: "Alex Morgan", x: 0.5, y: 0.34, w: 0.84, size: 0.15, font: "Montserrat", weight: 700, color: "#ffffff", align: "left", sample: S }),
              makeText(g, { text: "Founder & Creative Director", x: 0.5, y: 0.48, w: 0.84, size: 0.068, color: "#cbd5e1", align: "left", sample: S }),
              makeRect(g, { x: 0.14, y: 0.59, w: 0.12, h: 0.014, fill: "#f59e0b" }),
              makeText(g, { text: "(555) 123-4567\nalex@yourcompany.com\nyourcompany.com", x: 0.5, y: 0.79, w: 0.84, size: 0.06, color: "#e5e7eb", align: "left", lineHeight: 1.35, sample: S }),
            ],
          }
        : {
            background: "#f59e0b",
            objects: [
              makeText(g, { text: "YOUR COMPANY", x: 0.5, y: 0.46, w: 0.9, size: 0.2, font: "Bebas Neue", color: "#111827", spacing: 60, sample: S }),
              makeText(g, { text: "Your tagline goes here", x: 0.5, y: 0.62, w: 0.9, size: 0.068, color: "#111827", sample: S }),
            ],
          },
  },
  {
    id: "paper",
    name: "Paper",
    swatch: ["#ffffff", "#1f2937"],
    build: ({ g, surface }) =>
      surface === "front"
        ? {
            background: "#ffffff",
            objects: [
              makeText(g, { text: "Alex Morgan", x: 0.5, y: 0.27, w: 0.84, size: 0.15, font: "Playfair Display", weight: 700, color: "#1f2937", align: "left", sample: S }),
              makeText(g, { text: "Principal Architect", x: 0.5, y: 0.41, w: 0.84, size: 0.068, color: "#6b7280", align: "left", sample: S }),
              makeLine(g, { x1: 0.08, y1: 0.56, x2: 0.92, y2: 0.56, color: "#d1d5db", width: 0.006 }),
              makeText(g, { text: "(555) 123-4567  ·  alex@yourcompany.com\n100 Main Street, Suite 200", x: 0.5, y: 0.76, w: 0.84, size: 0.058, color: "#374151", align: "left", lineHeight: 1.4, sample: S }),
            ],
          }
        : {
            background: "#ffffff",
            objects: [
              makeCircle(g, { x: 0.5, y: 0.42, r: 0.2, fill: "#1f2937" }),
              makeText(g, { text: "AM", x: 0.5, y: 0.42, w: 0.4, size: 0.15, font: "Playfair Display", weight: 700, color: "#ffffff", sample: S }),
              makeText(g, { text: "yourcompany.com", x: 0.5, y: 0.78, w: 0.8, size: 0.064, color: "#6b7280", spacing: 40, sample: S }),
            ],
          },
  },
  {
    id: "split",
    name: "Split",
    swatch: ["#0d9488", "#ffffff"],
    build: ({ g, surface }) =>
      surface === "front"
        ? {
            background: "#ffffff",
            objects: [
              makeRect(g, { x: 0.18, y: 0.5, w: 0.36, h: 1, fill: "#0d9488", bleed: true }),
              makeText(g, { text: "YC", x: 0.18, y: 0.5, w: 0.3, size: 0.3, font: "Bebas Neue", color: "#ffffff", sample: S }),
              makeText(g, { text: "Jordan Lee", x: 0.68, y: 0.3, w: 0.56, size: 0.12, font: "Poppins", weight: 700, color: "#0f172a", align: "left", sample: S }),
              makeText(g, { text: "Operations Manager", x: 0.68, y: 0.43, w: 0.56, size: 0.062, color: "#0d9488", align: "left", sample: S }),
              makeText(g, { text: "(555) 123-4567\njordan@yourcompany.com\nyourcompany.com", x: 0.68, y: 0.72, w: 0.56, size: 0.056, color: "#334155", align: "left", lineHeight: 1.35, sample: S }),
            ],
          }
        : {
            background: "#0d9488",
            objects: [makeText(g, { text: "yourcompany.com", x: 0.5, y: 0.5, w: 0.9, size: 0.09, font: "Poppins", weight: 700, color: "#ffffff", sample: S })],
          },
  },
  {
    id: "qr",
    name: "QR code",
    swatch: ["#ffffff", "#4f46e5"],
    build: ({ g, surface }) =>
      surface === "front"
        ? {
            background: "#ffffff",
            objects: [
              makeText(g, { text: "Sam Rivera", x: 0.36, y: 0.3, w: 0.58, size: 0.12, font: "Space Grotesk", weight: 700, color: "#111827", align: "left", sample: S }),
              makeText(g, { text: "Real Estate Advisor", x: 0.36, y: 0.43, w: 0.58, size: 0.06, color: "#4f46e5", align: "left", sample: S }),
              makeText(g, { text: "(555) 123-4567\nsam@yourcompany.com", x: 0.36, y: 0.72, w: 0.58, size: 0.056, color: "#374151", align: "left", lineHeight: 1.35, sample: S }),
              makeQr(g, "https://yourcompany.com", { x: 0.81, y: 0.45, size: 0.42, color: "#111827" }),
              makeText(g, { text: "Scan to book", x: 0.81, y: 0.8, w: 0.3, size: 0.05, color: "#6b7280", sample: S }),
            ],
          }
        : {
            background: "#4f46e5",
            objects: [makeText(g, { text: "YOUR COMPANY", x: 0.5, y: 0.5, w: 0.9, size: 0.14, font: "Space Grotesk", weight: 700, color: "#ffffff", spacing: 80, sample: S })],
          },
  },
];

const SHEET: Template[] = [
  {
    id: "event",
    name: "Event",
    swatch: ["#0b1324", "#fbbf24"],
    build: ({ g, surface, landscape }) =>
      surface === "front"
        ? {
            background: "#0b1324",
            objects: [
              makeText(g, { text: "SUMMER OPEN HOUSE", x: 0.5, y: landscape ? 0.28 : 0.22, w: 0.86, size: landscape ? 0.17 : 0.15, font: "Bebas Neue", color: "#ffffff", spacing: 30, lineHeight: 0.95, sample: S }),
              makeText(g, { text: "Saturday, June 14  ·  11 AM – 3 PM", x: 0.5, y: landscape ? 0.48 : 0.37, w: 0.86, size: 0.05, font: "Inter", weight: 700, color: "#fbbf24", sample: S }),
              makeText(g, {
                text: "Tour the space, meet the team and enjoy food, music and giveaways for the whole family.",
                x: 0.5,
                y: landscape ? 0.64 : 0.55,
                w: 0.76,
                size: 0.04,
                color: "#cbd5e1",
                lineHeight: 1.35,
                sample: S,
              }),
              makeRect(g, { x: 0.5, y: 0.93, w: 1, h: 0.14, fill: "#fbbf24", bleed: true }),
              makeText(g, { text: "100 Main Street  ·  yourcompany.com", x: 0.5, y: 0.925, w: 0.9, size: 0.038, font: "Inter", weight: 700, color: "#0b1324", sample: S }),
            ],
          }
        : {
            background: "#ffffff",
            objects: [
              makeText(g, { text: "See you there!", x: 0.5, y: 0.4, w: 0.8, size: 0.09, font: "Bebas Neue", color: "#0b1324", sample: S }),
              makeText(g, { text: "RSVP at yourcompany.com or call (555) 123-4567", x: 0.5, y: 0.52, w: 0.8, size: 0.04, color: "#334155", sample: S }),
            ],
          },
  },
  {
    id: "sale",
    name: "Sale",
    swatch: ["#dc2626", "#fde68a"],
    build: ({ g, surface }) =>
      surface === "front"
        ? {
            background: "#dc2626",
            objects: [
              makeText(g, { text: "SALE", x: 0.5, y: 0.28, w: 0.9, size: 0.3, font: "Archivo Black", color: "#ffffff", sample: S }),
              makeText(g, { text: "30% OFF EVERYTHING", x: 0.5, y: 0.48, w: 0.9, size: 0.085, font: "Oswald", weight: 700, color: "#fde68a", spacing: 40, sample: S }),
              makeText(g, { text: "This weekend only. In store and online.", x: 0.5, y: 0.62, w: 0.8, size: 0.045, color: "#ffffff", sample: S }),
              makeRect(g, { x: 0.5, y: 0.8, w: 0.5, h: 0.1, fill: "#ffffff", rx: 0.02 }),
              makeText(g, { text: "SHOP NOW", x: 0.5, y: 0.8, w: 0.5, size: 0.05, font: "Inter", weight: 700, color: "#dc2626", spacing: 80, sample: S }),
            ],
          }
        : {
            background: "#ffffff",
            objects: [makeText(g, { text: "Terms and conditions apply.", x: 0.5, y: 0.5, w: 0.8, size: 0.035, color: "#6b7280", sample: S })],
          },
  },
  {
    id: "clean",
    name: "Clean",
    swatch: ["#ffffff", "#2563eb"],
    build: ({ g, surface }) =>
      surface === "front"
        ? {
            background: "#ffffff",
            objects: [
              makeRect(g, { x: 0.5, y: 0.025, w: 1, h: 0.05, fill: "#2563eb", bleed: true }),
              makeText(g, { text: "Your headline goes here", x: 0.5, y: 0.2, w: 0.84, size: 0.085, font: "Playfair Display", weight: 700, color: "#0f172a", align: "left", sample: S }),
              makeText(g, {
                text: "Tell people what you offer, why it matters and what to do next. Three or four short lines read best.",
                x: 0.5,
                y: 0.38,
                w: 0.84,
                size: 0.038,
                color: "#334155",
                align: "left",
                lineHeight: 1.4,
                sample: S,
              }),
              makeText(g, { text: "✓  Free consultation\n✓  Licensed & insured\n✓  Same-week appointments", x: 0.5, y: 0.6, w: 0.84, size: 0.04, color: "#0f172a", align: "left", lineHeight: 1.6, sample: S }),
              makeLine(g, { x1: 0.08, y1: 0.8, x2: 0.92, y2: 0.8, color: "#e2e8f0", width: 0.004 }),
              makeText(g, { text: "Call (555) 123-4567  ·  yourcompany.com", x: 0.5, y: 0.88, w: 0.84, size: 0.038, font: "Inter", weight: 700, color: "#2563eb", align: "left", sample: S }),
            ],
          }
        : {
            background: "#ffffff",
            objects: [makeText(g, { text: "yourcompany.com", x: 0.5, y: 0.5, w: 0.8, size: 0.05, font: "Inter", weight: 700, color: "#2563eb", sample: S })],
          },
  },
];

const FOLDED: Template[] = [
  {
    id: "greetings",
    name: "Season's greetings",
    swatch: ["#14532d", "#fef3c7"],
    build: ({ g, surface }) => {
      if (surface === "front")
        return {
          background: "#14532d",
          objects: [
            makeText(g, { text: "Season's Greetings", x: 0.5, y: 0.45, w: 0.86, size: 0.15, font: "Great Vibes", color: "#fef3c7", sample: S }),
            makeText(g, { text: "FROM ALL OF US AT YOUR COMPANY", x: 0.5, y: 0.62, w: 0.86, size: 0.035, color: "#d9f99d", spacing: 120, sample: S }),
          ],
        };
      if (surface === "inside-right")
        return {
          background: "#ffffff",
          objects: [
            makeText(g, { text: "Wishing you a joyful holiday season and a bright new year.", x: 0.5, y: 0.45, w: 0.78, size: 0.06, font: "Lora", italic: true, color: "#1f2937", lineHeight: 1.35, sample: S }),
            makeText(g, { text: "— The Your Company team", x: 0.5, y: 0.62, w: 0.78, size: 0.04, color: "#4b5563", sample: S }),
          ],
        };
      if (surface === "back") return { background: "#ffffff", objects: [makeText(g, { text: "yourcompany.com", x: 0.5, y: 0.9, w: 0.8, size: 0.035, color: "#6b7280", sample: S })] };
      return { background: "#ffffff", objects: [] };
    },
  },
  {
    id: "thanks",
    name: "Thank you",
    swatch: ["#fdf2f8", "#be185d"],
    build: ({ g, surface }) => {
      if (surface === "front")
        return { background: "#fdf2f8", objects: [makeText(g, { text: "Thank you", x: 0.5, y: 0.47, w: 0.86, size: 0.17, font: "Pacifico", color: "#be185d", sample: S })] };
      if (surface === "inside-right")
        return {
          background: "#ffffff",
          objects: [makeText(g, { text: "We truly appreciate your business and look forward to working with you again.", x: 0.5, y: 0.47, w: 0.78, size: 0.055, color: "#1f2937", lineHeight: 1.4, sample: S })],
        };
      if (surface === "back") return { background: "#ffffff", objects: [makeText(g, { text: "YOUR COMPANY", x: 0.5, y: 0.9, w: 0.8, size: 0.035, color: "#be185d", spacing: 120, sample: S })] };
      return { background: "#ffffff", objects: [] };
    },
  },
];

const GARMENT: Template[] = [
  {
    id: "bold",
    name: "Bold type",
    swatch: ["#111827", "#ffffff"],
    build: ({ g, surface, ink }) => ({
      objects:
        surface === "back"
          ? [makeText(g, { text: "YOURCOMPANY.COM", x: 0.5, y: 0.14, w: 0.9, size: 0.07, font: "Inter", weight: 700, color: ink, spacing: 120, sample: S })]
          : [
              makeText(g, { text: "YOUR BRAND", x: 0.5, y: 0.17, w: 0.96, size: 0.12, font: "Archivo Black", color: ink, lineHeight: 0.95, sample: S }),
              makeText(g, { text: "EST. 2026", x: 0.5, y: 0.27, w: 0.9, size: 0.05, font: "Inter", weight: 700, color: ink, spacing: 300, sample: S }),
            ],
    }),
  },
  {
    id: "badge",
    name: "Badge",
    swatch: ["#0f172a", "#38bdf8"],
    build: ({ g, surface, ink }) => ({
      objects:
        surface === "back"
          ? [makeText(g, { text: "TEAM", x: 0.5, y: 0.14, w: 0.9, size: 0.12, font: "Bebas Neue", color: ink, spacing: 200, sample: S })]
          : [
              makeCircle(g, { x: 0.5, y: 0.3, r: 0.26, fill: "transparent", stroke: ink, strokeWidth: 0.025 }),
              makeText(g, { text: "CREW", x: 0.5, y: 0.27, w: 0.5, size: 0.13, font: "Bebas Neue", color: ink, spacing: 100, sample: S }),
              makeText(g, { text: "2026", x: 0.5, y: 0.38, w: 0.5, size: 0.06, font: "Inter", weight: 700, color: ink, spacing: 200, sample: S }),
            ],
    }),
  },
  {
    id: "script",
    name: "Script",
    swatch: ["#fdf2f8", "#db2777"],
    build: ({ g, surface, ink }) => ({
      objects:
        surface === "back"
          ? []
          : [
              makeText(g, { text: "Good Vibes", x: 0.5, y: 0.2, w: 0.96, size: 0.14, font: "Pacifico", color: ink, sample: S }),
              makeText(g, { text: "ONLY", x: 0.5, y: 0.33, w: 0.9, size: 0.055, font: "Montserrat", weight: 700, color: ink, spacing: 400, sample: S }),
            ],
    }),
  },
];

const WRAP: Template[] = [
  {
    id: "both-sides",
    name: "Both sides",
    swatch: ["#ffffff", "#111827"],
    build: ({ g }) => ({
      background: "#ffffff",
      objects: [0.25, 0.75].flatMap((x) => [
        makeText(g, { text: "YOUR LOGO", x, y: 0.42, w: 0.42, size: 0.2, font: "Archivo Black", color: "#111827", sample: S }),
        makeText(g, { text: "Your message here", x, y: 0.64, w: 0.42, size: 0.09, font: "Inter", color: "#4b5563", sample: S }),
      ]),
    }),
  },
  {
    id: "band",
    name: "Color band",
    swatch: ["#1d4ed8", "#ffffff"],
    build: ({ g }) => ({
      background: "#ffffff",
      objects: [
        makeRect(g, { x: 0.5, y: 0.5, w: 1, h: 0.42, fill: "#1d4ed8", bleed: true }),
        makeText(g, { text: "COFFEE & IDEAS", x: 0.25, y: 0.5, w: 0.42, size: 0.15, font: "Bebas Neue", color: "#ffffff", spacing: 80, sample: S }),
        makeText(g, { text: "COFFEE & IDEAS", x: 0.75, y: 0.5, w: 0.42, size: 0.15, font: "Bebas Neue", color: "#ffffff", spacing: 80, sample: S }),
      ],
    }),
  },
];

export const TEMPLATES: Record<Family, Template[]> = { card: CARD, sheet: SHEET, folded: FOLDED, garment: GARMENT, wrap: WRAP };
