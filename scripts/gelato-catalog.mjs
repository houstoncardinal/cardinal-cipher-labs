// Builds src/lib/print/catalog.generated.json — the print shop's product options, Gelato product IDs,
// print sizes and cost tiers — from the live Gelato catalog. Run it again whenever you want to pick
// up new Gelato products or refresh the "from" prices shown on the public pages:
//
//   GELATO_API_KEY=… node scripts/gelato-catalog.mjs
//   (on this Mac: GELATO_API_KEY="$(security find-generic-password -s visitcardinal-gelato -w)" node scripts/gelato-catalog.mjs)
//
// Only variants Gelato can ship to the United States are included. Option values are an allow-list:
// a Gelato value that is not named below is left out, so the shop shows a curated set of choices.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KEY = process.env.GELATO_API_KEY;
if (!KEY) throw new Error("Set GELATO_API_KEY");
const P = "https://product.gelatoapis.com/v3";
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/lib/print");
// Small summary for public pages, and the full variant lists (loaded only by the designer and the server)
const OUT = path.join(DIR, "catalog.generated.json");
const OUT_VARIANTS = path.join(DIR, "variants.generated.json");
const COUNTRY = "US";

async function gelato(method, url, body) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, {
        method,
        headers: { "X-API-KEY": KEY, "content-type": "application/json", "user-agent": "print-catalog/1.0" },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
      return await res.json();
    } catch (e) {
      if (i >= 3) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

async function search(catalog, filters) {
  const out = [];
  for (let offset = 0; offset < 20000; offset += 100) {
    const r = await gelato("POST", `${P}/catalogs/${catalog}/products:search`, { attributeFilters: filters, limit: 100, offset });
    out.push(...(r.products ?? []));
    if ((r.products ?? []).length < 100) break;
  }
  return out;
}

const shipsToUs = (p) =>
  !(p.notSupportedCountries ?? []).includes(COUNTRY) && (!(p.supportedCountries ?? []).length || p.supportedCountries.includes(COUNTRY));
const mm = (p, k) => (p.dimensions?.[k] ? Math.round(parseFloat(p.dimensions[k].value) * 10) / 10 : null);

// ── Shared label sets ─────────────────────────────────────────────────────────────────────────────
const ORIENT = { ver: "Portrait", hor: "Landscape" };
const SIDES = { "4-0": "Front only", "4-4": "Front & back" };
const finish = (a) => `${a.CoatingType ?? "none"}.${a.ProtectionType ?? "none"}`;
const FINISH = {
  "none.none": "No coating",
  "matt-protection.1-1": "Matte laminate, both sides",
  "glossy-protection.1-1": "Gloss laminate, both sides",
  "matt-protection.1-0": "Matte laminate, front",
  "glossy-protection.1-0": "Gloss laminate, front",
  "glossy-coating.1-1": "Gloss coating",
  "glossy-coating.1-0": "Gloss coating, front",
};
const CARD_PAPER = {
  "110-lb-cover-uncoated": "Uncoated · 110 lb cover",
  "130-lb-cover-uncoated": "Premium uncoated · 130 lb (extra thick)",
  "110-lb-cover-coated-silk": "Silk · 110 lb cover",
  "130-lb-cover-coated-silk": "Premium silk · 130 lb (extra thick)",
  "100-lb-cover-coated-silk": "Silk · 100 lb cover",
  "100-lb-cover-uncoated": "Uncoated · 100 lb cover",
};
const garmentPrint = { "4-0": "Front", "0-4": "Back", "4-4": "Front & back" };

/** Product definitions. `opts` order = the order options appear in the shop. */
const PRODUCTS = [
  {
    slug: "business-cards",
    catalog: "business-cards",
    filters: { PaperFormat: ["BX"], ColorType: ["4-4"] },
    pricing: "pack",
    opts: [
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      { key: "paper", label: "Paper", get: (a) => a.PaperType, labels: CARD_PAPER },
      { key: "finish", label: "Finish", get: finish, labels: FINISH },
    ],
    sides: () => ["front", "back"],
  },
  {
    slug: "flyers",
    catalog: "flyers",
    filters: { PaperFormat: ["LT", "LG", "SM", "DL", "A4", "A5"], SpotFinishingType: ["none"] },
    pricing: "pack",
    opts: [
      {
        key: "size",
        label: "Size",
        get: (a) => a.PaperFormat,
        labels: { LT: "Letter · 8.5 × 11 in", LG: "Half letter · 5.5 × 8.5 in", SM: "Quarter letter · 4.25 × 5.5 in", DL: "Rack card · 3.9 × 8.3 in", A4: "A4 · 8.3 × 11.7 in", A5: "A5 · 5.8 × 8.3 in" },
      },
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      {
        key: "paper",
        label: "Paper",
        get: (a) => a.PaperType,
        labels: {
          "60-lb-text-uncoated": "Everyday uncoated · 60 lb text",
          "80-lb-text-uncoated": "Uncoated · 80 lb text",
          "100-lb-text-uncoated": "Premium uncoated · 100 lb text",
          "80-lb-text-coated-silk": "Silk · 80 lb text",
          "100-lb-text-coated-silk": "Premium silk · 100 lb text",
          "65-lb-cover-coated-silk": "Silk card stock · 65 lb cover",
          "65-lb-cover-uncoated": "Uncoated card stock · 65 lb cover",
        },
      },
      { key: "sides", label: "Printed sides", get: (a) => a.ColorType, labels: SIDES },
      { key: "finish", label: "Finish", get: finish, labels: FINISH },
    ],
    sides: (o) => (o.sides === "4-4" ? ["front", "back"] : ["front"]),
  },
  {
    slug: "postcards",
    catalog: "cards",
    filters: { PaperFormat: ["SM", "A6", "5R", "LG", "SX"] },
    pricing: "pack",
    opts: [
      {
        key: "size",
        label: "Size",
        get: (a) => a.PaperFormat,
        labels: { A6: "4.1 × 5.8 in (A6)", SM: "4.25 × 5.5 in", "5R": "5 × 7 in", LG: "5.5 × 8.5 in", SX: "Square · 5.25 in" },
      },
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      { key: "paper", label: "Paper", get: (a) => a.PaperType, labels: CARD_PAPER },
      { key: "sides", label: "Printed sides", get: (a) => a.ColorType, labels: SIDES },
      { key: "finish", label: "Finish", get: finish, labels: FINISH },
    ],
    sides: (o) => (o.sides === "4-4" ? ["front", "back"] : ["front"]),
  },
  {
    slug: "greeting-cards",
    catalog: "folded-cards",
    filters: { PaperFormat: ["5R", "SM", "LG", "SX"], SpotFinishingType: ["none"] },
    pricing: "pack",
    opts: [
      { key: "size", label: "Folded size", get: (a) => a.PaperFormat, labels: { SM: "4.25 × 5.5 in", "5R": "5 × 7 in", LG: "5.5 × 8.5 in", SX: "Square · 5.25 in" } },
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      {
        key: "paper",
        label: "Paper",
        get: (a) => `${a.PaperType}.${(a.FoldingType ?? "").split("-")[0]}`,
        labels: {
          "110-lb-cover-uncoated.fold": "Uncoated · 110 lb",
          "130-lb-cover-uncoated.crease": "Premium uncoated · 130 lb (scored)",
          "130-lb-cover-coated-silk.fold": "Premium silk · 130 lb",
          "130-lb-cover-coated-silk.crease": "Premium silk · 130 lb (scored)",
        },
      },
      { key: "finish", label: "Finish", get: finish, labels: FINISH },
    ],
    sides: () => ["front", "inside-left", "inside-right", "back"],
  },
  {
    slug: "posters",
    catalog: "posters",
    filters: { SpotFinishingType: ["none"] },
    pricing: "unit",
    opts: [
      {
        key: "size",
        label: "Size",
        get: (a) => a.UnifiedPaperFormat,
        labels: {
          "200x250-mm-8x10-inch": "8 × 10 in",
          "270x350-mm-11x14-inch": "11 × 14 in",
          "300x450-mm-12x18-inch": "12 × 18 in",
          "400x500-mm-16x20-inch": "16 × 20 in",
          "450x600-mm-18x24-inch": "18 × 24 in",
          "600x900-mm-24x36-inch": "24 × 36 in",
          A3: "A3 · 11.7 × 16.5 in",
          A2: "A2 · 16.5 × 23.4 in",
        },
      },
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      {
        key: "paper",
        label: "Paper",
        get: (a) => a.UnifiedPaperType,
        labels: {
          "170-gsm-65lb-coated-silk": "Silk · 170 gsm",
          "200-gsm-80lb-coated-silk": "Premium silk · 200 gsm",
          "170-gsm-65lb-uncoated": "Matte · 170 gsm",
          "200-gsm-80lb-uncoated": "Premium matte · 200 gsm",
          "250-gsm-100lb-uncoated-offwhite-archival": "Museum-grade archival matte · 250 gsm",
        },
      },
    ],
    sides: () => ["front"],
  },
  {
    slug: "canvas-prints",
    catalog: "canvas",
    filters: {},
    pricing: "unit",
    opts: [
      {
        key: "size",
        label: "Size",
        get: (a) => a.UnifiedCanvasFormat,
        labels: {
          "200x250-mm-8x10-inch": "8 × 10 in",
          "300x300-mm-12x12-inch": "12 × 12 in",
          "300x400-mm-12x16-inch": "12 × 16 in",
          "400x500-mm-16x20-inch": "16 × 20 in",
          "450x600-mm-18x24-inch": "18 × 24 in",
          "500x700-mm-20x28-inch": "20 × 28 in",
          "600x900-mm-24x36-inch": "24 × 36 in",
        },
      },
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      { key: "frame", label: "Frame depth", get: (a) => a.CanvasThicknessType, labels: { "wood-fsc-slim": "Slim · 2 cm", "wood-fsc-thick": "Gallery · 4 cm" } },
    ],
    sides: () => ["front"],
  },
  {
    slug: "framed-posters",
    catalog: "framed-posters",
    filters: {},
    pricing: "unit",
    opts: [
      {
        key: "size",
        label: "Size",
        get: (a) => a.FrameSize,
        labels: { "12x12-inch": "12 × 12 in", "12x16-inch": "12 × 16 in", "12x18-inch": "12 × 18 in", "11x17-inch": "11 × 17 in" },
      },
      { key: "orientation", label: "Orientation", get: (a) => a.Orientation, labels: ORIENT },
      {
        key: "frame",
        label: "Frame",
        get: (a) => a.FrameColor,
        labels: { black: "Black", white: "White", "natural-wood": "Natural wood", "dark-wood": "Dark wood" },
        swatches: { black: "#1f1f1f", white: "#f4f4f2", "natural-wood": "#c8a27a", "dark-wood": "#5b3a24" },
      },
      {
        key: "paper",
        label: "Paper",
        get: (a) => a.PaperType,
        labels: { "80-lb-cover-coated-silk": "Premium silk", "80-lb-cover-uncoated": "Premium matte", "65-lb-cover-coated-silk": "Silk", "65-lb-cover-uncoated": "Matte" },
      },
    ],
    sides: () => ["front"],
  },
  ...[
    ["t-shirts", "t-shirts", "3001", "Bella+Canvas 3001"],
    ["hoodies", "hoodies", "18500", "Gildan 18500"],
    ["sweatshirts", "sweatshirts", "18000", "Gildan 18000"],
  ].map(([slug, catalog, sku]) => ({
    slug,
    catalog,
    filters: { ApparelManufacturerSKU: [sku], GarmentCut: ["unisex"], GarmentPrint: ["4-0", "0-4", "4-4"] },
    pricing: "unit",
    garment: true,
    opts: [
      { key: "color", label: "Color", get: (a) => a.GarmentColor, labels: null, swatchFrom: "Colorhexcodetmpnew", maxValues: 16 },
      { key: "size", label: "Size", get: (a) => a.GarmentSize, labels: { XS: "XS", S: "S", M: "M", L: "L", XL: "XL", "2XL": "2XL", "3XL": "3XL" } },
      { key: "print", label: "Print on", get: (a) => a.GarmentPrint, labels: garmentPrint },
    ],
    sides: (o) => (o.print === "4-4" ? ["front", "back"] : o.print === "0-4" ? ["back"] : ["front"]),
  })),
  {
    slug: "mugs",
    catalog: "mugs",
    filters: {},
    pricing: "unit",
    opts: [
      {
        key: "style",
        label: "Mug",
        get: (a) => `${a.MugSize}.${a.MugMaterial}`,
        labels: {
          "11-oz.ceramic-white": "11 oz · white ceramic",
          "15-oz.ceramic-white": "15 oz · white ceramic",
          "11-oz.ceramic-black": "11 oz · black inside & handle",
          "11-oz.ceramic-blue": "11 oz · blue inside & handle",
          "11-oz.ceramic-red": "11 oz · red inside & handle",
          "11-oz.ceramic-pink": "11 oz · pink inside & handle",
          "11-oz.ceramic-yellow": "11 oz · yellow inside & handle",
          "11-oz.ceramic-green": "11 oz · green inside & handle",
        },
      },
    ],
    sides: () => ["wrap"],
  },
  {
    slug: "tote-bags",
    catalog: "tote-bags",
    filters: { BagPrint: ["4-0", "4-4"] },
    pricing: "unit",
    opts: [
      { key: "quality", label: "Bag", get: (a) => a.BagQuality, labels: { clc: "Classic cotton tote", prm: "Premium heavy cotton tote" } },
      {
        key: "color",
        label: "Color",
        get: (a) => a.BagColor,
        labels: { natural: "Natural", black: "Black", white: "White", navy: "Navy", red: "Red" },
        swatches: { natural: "#e9dfc9", black: "#1f1f1f", white: "#f7f7f5", navy: "#1f2a44", red: "#b3202a" },
      },
      { key: "print", label: "Print on", get: (a) => a.BagPrint, labels: { "4-0": "One side", "4-4": "Both sides" } },
    ],
    sides: (o) => (o.print === "4-4" ? ["front", "back"] : ["front"]),
  },
];

const titleCase = (s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

async function build(def) {
  const raw = (await search(def.catalog, { ...def.filters, ProductStatus: ["activated"] })).filter(shipsToUs);
  const values = def.opts.map(() => new Map()); // id -> {id,label,swatch}
  const variants = {};
  for (const p of raw) {
    const a = p.attributes;
    const ids = [];
    let keep = true;
    def.opts.forEach((o, i) => {
      const id = o.get(a);
      if (!id || (o.labels && !o.labels[id])) keep = false;
      ids.push(id);
    });
    if (!keep) continue;
    const key = ids.join("|");
    if (variants[key]) continue; // duplicates (e.g. labelled vs unlabelled garment SKUs): keep the first
    variants[key] = { uid: p.productUid, w: mm(p, "Width"), h: mm(p, "Height") };
    def.opts.forEach((o, i) => {
      if (!values[i].has(ids[i])) {
        const hex = o.swatchFrom ? p.dimensions?.[o.swatchFrom]?.value : o.swatches?.[ids[i]];
        values[i].set(ids[i], { id: ids[i], label: o.labels ? o.labels[ids[i]] : titleCase(ids[i]), ...(hex ? { swatch: hex } : {}) });
      }
    });
  }
  // Order values as listed in the label map (curated order); unlabelled values (garment colors) A→Z, capped
  const options = def.opts.map((o, i) => {
    let vals = [...values[i].values()];
    if (o.labels) {
      const order = Object.keys(o.labels);
      vals.sort((x, y) => order.indexOf(x.id) - order.indexOf(y.id));
    } else {
      const preferred = ["white", "black", "navy", "sport-grey", "athletic-heather", "dark-heather", "red", "royal", "forest", "forest-green", "maroon", "heather-navy", "true-royal", "kelly", "cardinal", "sand", "natural", "ash"];
      vals.sort((x, y) => (preferred.indexOf(x.id) + 1 || 99) - (preferred.indexOf(y.id) + 1 || 99) || x.label.localeCompare(y.label));
      if (o.maxValues) vals = vals.slice(0, o.maxValues);
    }
    return { key: o.key, label: o.label, values: vals };
  });
  // Drop variants whose values were capped away
  const allowed = options.map((o) => new Set(o.values.map((v) => v.id)));
  for (const k of Object.keys(variants)) if (k.split("|").some((id, i) => !allowed[i].has(id))) delete variants[k];

  // Cost tiers: sample a few variants (cheapest first option values) for the "from" price
  const sample = Object.values(variants).slice(0, 1).concat(Object.values(variants).filter((_, i) => i % Math.max(1, Math.floor(Object.keys(variants).length / 5)) === 0)).slice(0, 6);
  let quantities = [];
  let fromCost = Infinity;
  let fromQty = 1;
  for (const v of sample) {
    const tiers = await gelato("GET", `${P}/products/${encodeURIComponent(v.uid)}/prices?country=${COUNTRY}&currency=USD`).catch(() => []);
    if (!Array.isArray(tiers) || !tiers.length) continue;
    const qs = [...new Set(tiers.map((t) => t.quantity))].sort((a, b) => a - b);
    if (qs.length > quantities.length) quantities = qs;
    const first = tiers.reduce((m, t) => (t.quantity < m.quantity ? t : m));
    if (first.price < fromCost) {
      fromCost = first.price;
      fromQty = first.quantity;
    }
  }
  if (def.pricing === "pack") quantities = quantities.filter((q) => q <= 2500);
  else quantities = [];
  const sides = Object.fromEntries(Object.keys(variants).map((k) => [k, def.sides(Object.fromEntries(def.opts.map((o, i) => [o.key, k.split("|")[i]])))]));
  const sideSets = [...new Set(Object.values(sides).map((s) => s.join(",")))];
  return {
    slug: def.slug,
    catalog: def.catalog,
    pricing: def.pricing,
    options,
    variants: Object.fromEntries(Object.entries(variants).map(([k, v]) => [k, { ...v, sides: sideSets.indexOf(sides[k].join(",")) }])),
    sideSets: sideSets.map((s) => s.split(",")),
    quantities,
    fromCost: Number.isFinite(fromCost) ? Math.round(fromCost * 100) / 100 : null,
    fromQty,
  };
}

const products = {};
for (const def of PRODUCTS) {
  process.stdout.write(`${def.slug} … `);
  const p = await build(def);
  products[def.slug] = p;
  console.log(`${Object.keys(p.variants).length} variants, from $${p.fromCost} for ${p.fromQty}${p.pricing === "pack" ? ` (tiers ${p.quantities.join(", ")})` : " each"}`);
}
fs.mkdirSync(DIR, { recursive: true });
const summary = Object.fromEntries(Object.entries(products).map(([slug, { variants, ...rest }]) => [slug, { ...rest, variantCount: Object.keys(variants).length }]));
const variants = Object.fromEntries(Object.entries(products).map(([slug, p]) => [slug, p.variants]));
fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), country: COUNTRY, products: summary }, null, 1) + "\n");
fs.writeFileSync(OUT_VARIANTS, JSON.stringify(variants) + "\n");
for (const f of [OUT, OUT_VARIANTS]) console.log(`wrote ${path.relative(process.cwd(), f)} (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`);
