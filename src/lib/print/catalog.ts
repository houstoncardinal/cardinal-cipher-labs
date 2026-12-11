// The print shop's products (printed and shipped by Gelato). Options, Gelato product IDs and cost
// tiers come from catalog.generated.json / variants.generated.json (scripts/gelato-catalog.mjs);
// this file adds the copy, the print-file geometry and the helpers shared by the shop, the
// designer, the cart and the server (netlify/lib/print.ts).
import generated from "./catalog.generated.json";

export type PrintGroup = "cards" | "marketing" | "wall" | "apparel" | "merch";
export type EditorKind = "flat" | "folded" | "garment" | "wrap";
export type OptionValue = { id: string; label: string; swatch?: string };
export type PrintOption = { key: string; label: string; values: OptionValue[] };
export type Variant = { uid: string; w: number | null; h: number | null; sides: number };
export type Variants = Record<string, Variant>;
export type Selection = Record<string, string>;

type Generated = {
  slug: string;
  catalog: string;
  pricing: "pack" | "unit";
  options: PrintOption[];
  sideSets: string[][];
  quantities: number[];
  fromCost: number | null;
  fromQty: number;
  variantCount: number;
};

/** A printable surface: one page / side / print area, in millimetres. */
export type Surface = {
  id: string;
  label: string;
  /** Gelato file type for garments ("default" = front); flat products send one multi-page PDF */
  fileType: string;
  /** Finished (trim) size, or the print area for garments and mugs */
  w: number;
  h: number;
  /** Extra artwork beyond the trim on every side (cut off, or wrapped around a canvas frame) */
  bleed: number;
  /** Keep text this far inside the trim */
  safe: number;
  /** Transparent background (garments, totes): only the artwork is printed */
  transparent: boolean;
};

type Content = {
  name: string;
  group: PrintGroup;
  editor: EditorKind;
  tagline: string;
  description: string;
  highlights: string[];
  seoTitle: string;
  seoDescription: string;
  /** Preferred starting options */
  defaults: Selection;
  /** Open the designer on a blank canvas with the image tools (photo products) */
  startBlank?: boolean;
  /** Print area for garments, totes and mugs (mm). Flat products use each variant's own size. */
  area?: (sel: Selection) => { w: number; h: number };
  bleed?: (sel: Selection) => number;
  safe?: number;
  /** Shown in admin: print geometry worth confirming with a sample order */
  verify?: string;
};

export const BLEED_MM = 4;
const SURFACE_LABEL: Record<string, string> = {
  front: "Front",
  back: "Back",
  "inside-left": "Inside left",
  "inside-right": "Inside right",
  wrap: "Wrap-around",
};

export const GROUPS: { id: PrintGroup; label: string; blurb: string }[] = [
  { id: "cards", label: "Cards & stationery", blurb: "Business cards, postcards and folded greeting cards" },
  { id: "marketing", label: "Marketing print", blurb: "Flyers, leaflets and rack cards" },
  { id: "wall", label: "Posters & wall art", blurb: "Posters, canvas and framed prints" },
  { id: "apparel", label: "Apparel", blurb: "Tees, hoodies and sweatshirts printed on demand" },
  { id: "merch", label: "Merch & gifts", blurb: "Mugs and tote bags" },
];

const garmentArea = (front: { w: number; h: number }, back: { w: number; h: number }) => (sel: Selection) => (sel.__surface === "back" ? back : front);

const CONTENT: Record<string, Content> = {
  "business-cards": {
    name: "Business cards",
    group: "cards",
    editor: "flat",
    tagline: "Thick, sharp, double-sided cards in the US standard 3.5 × 2 in size.",
    description:
      "Design your card online or upload your own artwork. Choose silk or uncoated stock up to an extra-thick 130 lb cover, and add a matte or gloss laminate. Every card is printed full color on both sides.",
    highlights: ["3.5 × 2 in US standard", "Full color, both sides", "Up to 130 lb extra-thick stock", "Matte or gloss laminate"],
    seoTitle: "Custom Business Cards: Design & Order Online",
    seoDescription: "Design custom business cards online or upload your own artwork. Thick 130 lb stock, matte or gloss laminate, full color both sides, shipped to your door.",
    defaults: { orientation: "hor", paper: "130-lb-cover-coated-silk", finish: "matt-protection.1-1" },
    safe: 3,
  },
  flyers: {
    name: "Flyers",
    group: "marketing",
    editor: "flat",
    tagline: "Letter, half-letter and rack-card flyers, one or two sides.",
    description:
      "Promote an event, a listing or a launch. Print one side or both on everyday or premium silk stock, from a single copy to a thousand.",
    highlights: ["Letter, half-letter, rack card and A sizes", "One or two sides", "Silk or uncoated paper", "Order 1 to 1,000"],
    seoTitle: "Custom Flyer Printing: Design & Order Online",
    seoDescription: "Design and print custom flyers online. Letter, half-letter and rack-card sizes, one or two sides, silk or uncoated paper, shipped fast.",
    defaults: { size: "LT", orientation: "ver", paper: "80-lb-text-coated-silk", sides: "4-0", finish: "none.none" },
  },
  postcards: {
    name: "Postcards",
    group: "cards",
    editor: "flat",
    tagline: "Mailers, invitations and thank-you cards on thick card stock.",
    description:
      "Perfect for direct mail, appointment reminders and invitations. Choose a size, print one or both sides, and add a laminate for a premium feel.",
    highlights: ["4 × 6, 5 × 7, 5.5 × 8.5 and square", "Thick card stock", "Optional matte or gloss laminate", "Order 10 to 1,000"],
    seoTitle: "Custom Postcard Printing: Design & Order Online",
    seoDescription: "Design custom postcards online: 4×6, 5×7, 5.5×8.5 and square sizes on thick card stock with optional laminate. Printed and shipped to you.",
    defaults: { size: "5R", orientation: "hor", paper: "130-lb-cover-coated-silk", sides: "4-4", finish: "none.none" },
  },
  "greeting-cards": {
    name: "Greeting cards",
    group: "cards",
    editor: "folded",
    tagline: "Folded cards for holidays, thank-yous and events.",
    description:
      "Design all four panels (front, inside and back) for client holiday cards, thank-you notes and invitations. Printed on premium stock and folded for you.",
    highlights: ["Folded, four printed panels", "5 × 7, 4.25 × 5.5, 5.5 × 8.5 and square", "Premium silk or uncoated", "Order 10 to 1,000"],
    seoTitle: "Custom Folded Greeting Cards: Design & Print Online",
    seoDescription: "Design custom folded greeting cards for holidays, thank-yous and events. Premium stock, four printed panels, shipped to your door.",
    defaults: { size: "5R", orientation: "ver", paper: "130-lb-cover-coated-silk.fold", finish: "none.none" },
    verify: "Folded cards are sent as a 4-page PDF (front, inside left, inside right, back) at the folded size.",
  },
  posters: {
    name: "Posters",
    group: "wall",
    editor: "flat",
    tagline: "Gallery-quality posters from 8 × 10 to 24 × 36 in.",
    description: "Event posters, menus, store displays and art prints on silk, matte or museum-grade archival paper.",
    highlights: ["8 × 10 up to 24 × 36 in", "Silk, matte or archival paper", "Vivid, fade-resistant inks", "Ships rolled or flat"],
    seoTitle: "Custom Poster Printing: Design & Order Online",
    seoDescription: "Print custom posters from 8×10 to 24×36 inches on silk, matte or archival paper. Design online or upload your artwork.",
    defaults: { size: "450x600-mm-18x24-inch", orientation: "ver", paper: "200-gsm-80lb-coated-silk" },
  },
  "canvas-prints": {
    name: "Canvas prints",
    group: "wall",
    editor: "flat",
    tagline: "Stretched canvas on a solid wood frame, ready to hang.",
    description: "Turn a photo, logo or artwork into a canvas for the office or lobby. The image wraps around the edges of a slim or gallery-depth frame.",
    highlights: ["8 × 10 up to 24 × 36 in", "Slim 2 cm or gallery 4 cm frame", "Image wraps the edges", "Ready to hang"],
    seoTitle: "Custom Canvas Prints: Design & Order Online",
    seoDescription: "Custom canvas prints on solid wood frames, 8×10 to 24×36 inches. Upload a photo or design online. Ready to hang.",
    defaults: { size: "400x500-mm-16x20-inch", orientation: "ver", frame: "wood-fsc-slim" },
    startBlank: true,
    bleed: (sel) => (sel.frame === "wood-fsc-thick" ? 40 : 20) + BLEED_MM,
    safe: 6,
    verify: "Canvas artwork includes the wrap (frame depth + 4 mm) on every side.",
  },
  "framed-posters": {
    name: "Framed posters",
    group: "wall",
    editor: "flat",
    tagline: "Posters in a wood frame with a shatterproof front.",
    description: "A finished piece for walls that need to look sharp: your print in a black, white or wood frame.",
    highlights: ["11 × 17 to 12 × 18 in", "Black, white or wood frame", "Shatterproof front", "Arrives ready to hang"],
    seoTitle: "Custom Framed Posters: Design & Order Online",
    seoDescription: "Custom framed posters in black, white or wood frames. Design online or upload artwork, printed and framed for you.",
    defaults: { size: "12x16-inch", orientation: "ver", frame: "black", paper: "80-lb-cover-coated-silk" },
    startBlank: true,
    safe: 10,
  },
  "t-shirts": {
    name: "T-shirts",
    group: "apparel",
    editor: "garment",
    tagline: "Bella+Canvas 3001: the soft, retail-fit tee teams love.",
    description: "Staff shirts, event tees and merch, printed front, back or both on the Bella+Canvas 3001 in 16 colors and sizes XS to 3XL.",
    highlights: ["Bella+Canvas 3001, 100% cotton", "16 colors, XS–3XL", "Front, back or both", "No minimums"],
    seoTitle: "Custom T-Shirts: Design & Order Online, No Minimum",
    seoDescription: "Design custom T-shirts online on the Bella+Canvas 3001. Print front, back or both, 16 colors, sizes XS–3XL, no minimum order.",
    defaults: { color: "black", size: "L", print: "4-0" },
    area: garmentArea({ w: 304.8, h: 406.4 }, { w: 304.8, h: 406.4 }),
    verify: "Print area 12 × 16 in front and back.",
  },
  hoodies: {
    name: "Hoodies",
    group: "apparel",
    editor: "garment",
    tagline: "Gildan 18500 heavy blend hoodie, front and back printing.",
    description: "Warm, durable hoodies for teams and merch: the Gildan 18500 heavy blend in 16 colors, printed front, back or both.",
    highlights: ["Gildan 18500 heavy blend", "16 colors, S–3XL", "Front, back or both", "No minimums"],
    seoTitle: "Custom Hoodies: Design & Order Online, No Minimum",
    seoDescription: "Design custom hoodies online on the Gildan 18500. Print front, back or both in 16 colors, sizes S–3XL, no minimum order.",
    defaults: { color: "black", size: "L", print: "4-0" },
    area: garmentArea({ w: 279.4, h: 279.4 }, { w: 304.8, h: 355.6 }),
    verify: "Print area 11 × 11 in front (above the pocket), 12 × 14 in back.",
  },
  sweatshirts: {
    name: "Sweatshirts",
    group: "apparel",
    editor: "garment",
    tagline: "Gildan 18000 crewneck sweatshirt.",
    description: "A classic crewneck for staff, clubs and merch, printed front, back or both on the Gildan 18000 heavy blend.",
    highlights: ["Gildan 18000 heavy blend", "16 colors, S–3XL", "Front, back or both", "No minimums"],
    seoTitle: "Custom Crewneck Sweatshirts: Design & Order Online",
    seoDescription: "Design custom crewneck sweatshirts online on the Gildan 18000. Print front, back or both, 16 colors, no minimum order.",
    defaults: { color: "sport-grey", size: "L", print: "4-0" },
    area: garmentArea({ w: 304.8, h: 355.6 }, { w: 304.8, h: 355.6 }),
    verify: "Print area 12 × 14 in front and back.",
  },
  mugs: {
    name: "Mugs",
    group: "merch",
    editor: "wrap",
    tagline: "Ceramic mugs with a full wrap-around print.",
    description: "Client gifts, office mugs and merch. Your design wraps all the way around an 11 oz or 15 oz ceramic mug, dishwasher and microwave safe.",
    highlights: ["11 oz or 15 oz ceramic", "Full wrap-around print", "Colored inside options", "Dishwasher & microwave safe"],
    seoTitle: "Custom Mugs: Design & Order Online",
    seoDescription: "Design custom ceramic mugs online with a full wrap-around print. 11 oz and 15 oz, colored inside options, no minimum.",
    defaults: { style: "11-oz.ceramic-white" },
    area: (sel) => (sel.style?.startsWith("15") ? { w: 228.6, h: 101.6 } : { w: 215.9, h: 88.9 }),
    safe: 6,
    verify: "Wrap area 8.5 × 3.5 in (11 oz) and 9 × 4 in (15 oz).",
  },
  "tote-bags": {
    name: "Tote bags",
    group: "merch",
    editor: "garment",
    tagline: "Sturdy cotton totes for events, retail and swag bags.",
    description: "Reusable cotton totes printed with your logo or artwork on one or both sides, in five colors.",
    highlights: ["Classic or premium heavy cotton", "5 colors", "One or both sides", "No minimums"],
    seoTitle: "Custom Tote Bags: Design & Order Online",
    seoDescription: "Design custom cotton tote bags online. Classic or premium heavy cotton, five colors, printed on one or both sides.",
    defaults: { quality: "clc", color: "natural", print: "4-0" },
    area: garmentArea({ w: 280, h: 300 }, { w: 280, h: 300 }),
    verify: "Print area 28 × 30 cm per side.",
  },
};

export type PrintProduct = Content & Generated & { path: string };

const gen = (generated as unknown as { products: Record<string, Generated>; generatedAt: string }).products;
export const catalogDate = (generated as unknown as { generatedAt: string }).generatedAt;

export const printProducts: PrintProduct[] = Object.keys(CONTENT)
  .filter((slug) => gen[slug]?.variantCount)
  .map((slug) => ({ ...CONTENT[slug], ...gen[slug], slug, path: `/print/${slug}` }));

export const getPrintProduct = (slug: string | undefined) => printProducts.find((p) => p.slug === slug);

// ── Variants and option choices ─────────────────────────────────────────────────────────────────
export const variantKey = (p: Pick<PrintProduct, "options">, sel: Selection) => p.options.map((o) => sel[o.key]).join("|");
const splitKey = (p: Pick<PrintProduct, "options">, key: string): Selection => Object.fromEntries(key.split("|").map((v, i) => [p.options[i].key, v]));

/** The starting choices: the product's preferred defaults, adjusted to a variant that exists. */
export function defaultSelection(p: PrintProduct, variants: Variants): Selection {
  return closestSelection(p, variants, p.defaults);
}

/** The valid variant closest to `want`: earlier options win ties (e.g. keep the size, change the finish). */
export function closestSelection(p: Pick<PrintProduct, "options">, variants: Variants, want: Selection, lock?: string): Selection {
  let best: Selection | null = null;
  let bestScore = -1;
  for (const key of Object.keys(variants)) {
    const sel = splitKey(p, key);
    if (lock && sel[lock] !== want[lock]) continue;
    let score = 0;
    p.options.forEach((o, i) => {
      if (sel[o.key] === want[o.key]) score += 2 ** (p.options.length - i);
    });
    if (score > bestScore) {
      best = sel;
      bestScore = score;
    }
  }
  return best ?? splitKey(p, Object.keys(variants)[0]);
}

/** Is `value` for option `key` available with the other current choices unchanged? */
export function isAvailable(p: Pick<PrintProduct, "options">, variants: Variants, sel: Selection, key: string, value: string) {
  return !!variants[variantKey(p, { ...sel, [key]: value })];
}

export const optionLabel = (p: Pick<PrintProduct, "options">, key: string, id: string) => p.options.find((o) => o.key === key)?.values.find((v) => v.id === id)?.label ?? id;

/** "Landscape · Premium silk · Matte laminate" — the customer-facing summary of a selection. */
export const selectionSummary = (p: Pick<PrintProduct, "options">, sel: Selection) => p.options.map((o) => optionLabel(p, o.key, sel[o.key])).join(" · ");

// ── Print geometry ──────────────────────────────────────────────────────────────────────────────
export function surfacesFor(p: PrintProduct, sel: Selection, v: Variant): Surface[] {
  const ids = p.sideSets[v.sides] ?? ["front"];
  return ids.map((id) => {
    const area = p.area?.({ ...sel, __surface: id });
    const w = area?.w ?? v.w ?? 100;
    const h = area?.h ?? v.h ?? 100;
    const garment = p.editor === "garment";
    return {
      id,
      label: SURFACE_LABEL[id] ?? id,
      fileType: garment ? (id === "back" ? "back" : "default") : "default",
      w,
      h,
      bleed: garment ? 0 : p.bleed?.(sel) ?? BLEED_MM,
      safe: garment ? 0 : p.safe ?? 4,
      transparent: garment,
    };
  });
}

/** One multi-page PDF (cards, flyers, posters…) or one image per side (garments, totes, mugs). */
export const usesPdf = (p: Pick<PrintProduct, "editor">) => p.editor === "flat" || p.editor === "folded";

// ── Pricing (the same rounding runs on the server, which is the source of truth) ────────────────
export const DEFAULT_MARKUP = 60;

/** Customer price from Gelato's cost: cost + markup, rounded up to a clean price ending in .99/.49. */
export function retail(cost: number, markupPct: number) {
  const raw = cost * (1 + markupPct / 100);
  if (raw >= 20) return Math.ceil(raw) - 0.01;
  return Math.ceil(raw * 2) / 2 - 0.01;
}

export const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** "From $4.99 for 10" — shown on pre-rendered pages (live prices load in the designer). */
export function fromPrice(p: PrintProduct, markupPct = DEFAULT_MARKUP) {
  if (p.fromCost == null) return null;
  return { price: retail(p.fromCost, markupPct), qty: p.fromQty, unit: p.pricing === "unit" };
}

export const fromLabel = (p: PrintProduct) => {
  const f = fromPrice(p);
  if (!f) return "Live pricing";
  return f.unit ? `From ${money(f.price)} each` : `From ${money(f.price)} for ${f.qty}`;
};
