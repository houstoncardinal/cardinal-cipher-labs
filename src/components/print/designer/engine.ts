// The print designer's canvas engine (fabric.js): print geometry, object helpers, resizing a design
// when the size changes, and exporting print-ready files (multi-page PDF or transparent PNG).
//
// Every surface is drawn on a logical canvas of about 1000 units on its long side; K = units per mm.
// fabric v7 positions objects by their center (originX/originY "center").
import { Circle, FabricImage, FabricObject, Line, Path, Point, Rect, StaticCanvas, Textbox, cache, type Canvas } from "fabric";
import qrcode from "qrcode-generator";
import type { Surface } from "@/lib/print/catalog";
import { ensureFont } from "./fonts";

// Persist our own properties with each object (role: "bg" | "sample" | "qr"; qrData: encoded text)
FabricObject.customProperties = ["role", "qrData"];

export type Box = { x: number; y: number; w: number; h: number };
export type Geometry = { K: number; W: number; H: number; trim: Box; safe: Box; bleed: number };
export type SurfaceState = { json: Record<string, unknown> | null; w: number; h: number; bleed: number };
export type DesignState = { v: 1; slug: string; template?: string; selection?: Record<string, string>; surfaces: Record<string, SurfaceState>; updatedAt: number };

export function geometry(s: Pick<Surface, "w" | "h" | "bleed" | "safe">): Geometry {
  const fullW = s.w + 2 * s.bleed;
  const fullH = s.h + 2 * s.bleed;
  const K = 1000 / Math.max(fullW, fullH);
  const b = s.bleed * K;
  const trim = { x: b, y: b, w: s.w * K, h: s.h * K };
  const inset = s.safe * K;
  return { K, W: fullW * K, H: fullH * K, bleed: b, trim, safe: { x: trim.x + inset, y: trim.y + inset, w: trim.w - 2 * inset, h: trim.h - 2 * inset } };
}

export const role = (o: FabricObject | undefined) => (o as unknown as { role?: string })?.role ?? "";
export const setRole = (o: FabricObject, r: string) => ((o as unknown as { role?: string }).role = r);

// ── Object factories ────────────────────────────────────────────────────────────────────────────
export type TextOpts = {
  text: string;
  /** center, as fractions of the trim box */
  x: number;
  y: number;
  /** box width as a fraction of the trim width */
  w: number;
  /** font size as a fraction of the trim's shorter side */
  size: number;
  font?: string;
  weight?: number;
  italic?: boolean;
  color?: string;
  align?: "left" | "center" | "right";
  spacing?: number;
  lineHeight?: number;
  sample?: boolean;
};

export function makeText(g: Geometry, t: TextOpts) {
  const min = Math.min(g.trim.w, g.trim.h);
  const tb = new Textbox(t.text, {
    left: g.trim.x + t.x * g.trim.w,
    top: g.trim.y + t.y * g.trim.h,
    width: t.w * g.trim.w,
    fontSize: t.size * min,
    fontFamily: t.font ?? "Inter",
    fontWeight: t.weight ?? 400,
    fontStyle: t.italic ? "italic" : "normal",
    fill: t.color ?? "#111827",
    textAlign: t.align ?? "center",
    charSpacing: t.spacing ?? 0,
    lineHeight: t.lineHeight ?? 1.16,
    splitByGrapheme: false,
  });
  if (t.sample) setRole(tb, "sample");
  return tb;
}

export type RectOpts = { x: number; y: number; w: number; h: number; fill: string; rx?: number; stroke?: string; strokeWidth?: number; bleed?: boolean };
/** A rectangle given by its center and size in trim fractions; `bleed` stretches edges that touch the trim out to the bleed. */
export function makeRect(g: Geometry, r: RectOpts) {
  let x0 = g.trim.x + (r.x - r.w / 2) * g.trim.w;
  let x1 = g.trim.x + (r.x + r.w / 2) * g.trim.w;
  let y0 = g.trim.y + (r.y - r.h / 2) * g.trim.h;
  let y1 = g.trim.y + (r.y + r.h / 2) * g.trim.h;
  if (r.bleed) {
    const e = 0.5;
    if (x0 <= g.trim.x + e) x0 = 0;
    if (y0 <= g.trim.y + e) y0 = 0;
    if (x1 >= g.trim.x + g.trim.w - e) x1 = g.W;
    if (y1 >= g.trim.y + g.trim.h - e) y1 = g.H;
  }
  const min = Math.min(g.trim.w, g.trim.h);
  return new Rect({
    left: (x0 + x1) / 2,
    top: (y0 + y1) / 2,
    width: x1 - x0,
    height: y1 - y0,
    fill: r.fill,
    rx: (r.rx ?? 0) * min,
    ry: (r.rx ?? 0) * min,
    stroke: r.stroke,
    strokeWidth: r.stroke ? (r.strokeWidth ?? 0.01) * min : 0,
  });
}

export function makeCircle(g: Geometry, c: { x: number; y: number; r: number; fill: string; stroke?: string; strokeWidth?: number }) {
  const min = Math.min(g.trim.w, g.trim.h);
  return new Circle({
    left: g.trim.x + c.x * g.trim.w,
    top: g.trim.y + c.y * g.trim.h,
    radius: c.r * min,
    fill: c.fill,
    stroke: c.stroke,
    strokeWidth: c.stroke ? (c.strokeWidth ?? 0.01) * min : 0,
  });
}

export function makeLine(g: Geometry, l: { x1: number; y1: number; x2: number; y2: number; color: string; width: number }) {
  const min = Math.min(g.trim.w, g.trim.h);
  return new Line([g.trim.x + l.x1 * g.trim.w, g.trim.y + l.y1 * g.trim.h, g.trim.x + l.x2 * g.trim.w, g.trim.y + l.y2 * g.trim.h], {
    stroke: l.color,
    strokeWidth: l.width * min,
    strokeLineCap: "round",
  });
}

/** A vector QR code (crisp at any print size). */
export function makeQr(g: Geometry, data: string, opts: { x: number; y: number; size: number; color?: string }) {
  const qr = qrcode(0, "M");
  qr.addData(data || " ");
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  const min = Math.min(g.trim.w, g.trim.h);
  const size = opts.size * min;
  const path = new Path(d, { fill: opts.color ?? "#111111", stroke: undefined, objectCaching: false });
  path.scaleToWidth(size);
  path.set({ left: g.trim.x + opts.x * g.trim.w, top: g.trim.y + opts.y * g.trim.h });
  setRole(path, "qr");
  (path as unknown as { qrData: string }).qrData = data;
  return path;
}

export async function loadImage(url: string) {
  return FabricImage.fromURL(url, { crossOrigin: "anonymous" });
}

/** Scale an image to cover the whole artwork including bleed, and send it to the back. */
export function coverAll(img: FabricObject, g: Geometry) {
  const s = Math.max(g.W / img.width, g.H / img.height);
  img.set({ scaleX: s, scaleY: s, left: g.W / 2, top: g.H / 2, angle: 0 });
  img.setCoords();
}
/** Scale an object to fit inside the safe area (or a fraction of it), centered. */
export function fitSafe(o: FabricObject, g: Geometry, fraction = 0.8) {
  const s = Math.min((g.safe.w * fraction) / o.width, (g.safe.h * fraction) / o.height);
  o.set({ scaleX: s, scaleY: s, left: g.safe.x + g.safe.w / 2, top: g.safe.y + g.safe.h / 2 });
  o.setCoords();
}

/** Effective print resolution of an image object, in dots per inch. */
export function imageDpi(o: FabricObject, g: Geometry) {
  const el = (o as FabricImage).getElement?.() as HTMLImageElement | undefined;
  const natural = el?.naturalWidth || el?.width || 0;
  const inches = o.getScaledWidth() / g.K / 25.4;
  return natural && inches ? Math.round(natural / inches) : null;
}

// ── Keeping a design when the print size changes ────────────────────────────────────────────────
/** Map every object from the old geometry to the new one: keep positions relative to the trim, scale uniformly. */
export function adaptObjects(canvas: Canvas, from: Geometry, to: Geometry) {
  const s = Math.min(to.trim.w / from.trim.w, to.trim.h / from.trim.h);
  for (const o of canvas.getObjects()) {
    if (role(o) === "bg") {
      coverAll(o, to);
      continue;
    }
    const c = o.getCenterPoint();
    const fx = (c.x - (from.trim.x + from.trim.w / 2)) / from.trim.w;
    const fy = (c.y - (from.trim.y + from.trim.h / 2)) / from.trim.h;
    o.set({ scaleX: o.scaleX * s, scaleY: o.scaleY * s });
    o.setPositionByOrigin(new Point(to.trim.x + to.trim.w / 2 + fx * to.trim.w, to.trim.y + to.trim.h / 2 + fy * to.trim.h), "center", "center");
    o.setCoords();
  }
}

// ── Export ──────────────────────────────────────────────────────────────────────────────────────
const MAX_PIXELS = 15_500_000; // below Safari's canvas limit

/** Load every font a design uses before drawing it. */
export async function fontsReady(json: Record<string, unknown> | null) {
  const objs = ((json?.objects as Record<string, unknown>[]) ?? []).filter((o) => typeof o.fontFamily === "string");
  await Promise.all(objs.map((o) => ensureFont(o.fontFamily as string, (o.fontWeight as number) ?? 400, o.fontStyle === "italic")));
}

/** Re-measure text once its fonts have loaded. fabric caches character widths per font family, so
 *  text laid out before a web font arrived would keep the fallback font's spacing. */
export async function settleText(c: StaticCanvas | Canvas) {
  await fontsReady(c.toObject() as Record<string, unknown>);
  cache.clearFontCache();
  for (const o of c.getObjects()) {
    if (o instanceof Textbox) {
      o.initDimensions();
      // Template wording keeps its intended line breaks: shrink it rather than let it wrap and overlap
      // (headings and short lines only; paragraphs are meant to wrap)
      if (role(o) === "sample" && o.text.split("\n").every((l) => l.length <= 40)) {
        const lines = o.text.split("\n").length;
        for (let i = 0; i < 40 && o.textLines.length > lines; i++) {
          o.set({ fontSize: o.fontSize * 0.95 });
          o.initDimensions();
        }
      }
      o.setCoords();
      o.dirty = true;
    }
  }
  c.requestRenderAll();
}

/** Render one surface at print resolution. Returns the blob and the resolution used. */
export async function renderSurface(state: SurfaceState, surface: Surface, opts: { format: "jpeg" | "png"; dpi?: number; maxSide?: number }) {
  const g = geometry(surface);
  await fontsReady(state.json);
  const el = document.createElement("canvas");
  const sc = new StaticCanvas(el, { width: g.W, height: g.H, enableRetinaScaling: false, renderOnAddRemove: false });
  if (state.json) await sc.loadFromJSON(state.json);
  await settleText(sc);
  if (surface.transparent) sc.backgroundColor = "";
  else if (!sc.backgroundColor) sc.backgroundColor = "#ffffff";
  const fullWmm = surface.w + 2 * surface.bleed;
  const fullHmm = surface.h + 2 * surface.bleed;
  let target = opts.maxSide ? opts.maxSide / Math.max(g.W, g.H) : ((opts.dpi ?? 300) / 25.4) * (fullWmm / g.W);
  // Cap the pixel count (very large posters print at the highest resolution the browser can draw)
  const px = g.W * target * (g.H * target);
  if (px > MAX_PIXELS) target *= Math.sqrt(MAX_PIXELS / px);
  sc.renderAll();
  const blob = await sc.toBlob({ format: opts.format, quality: 0.92, multiplier: target, enableRetinaScaling: false });
  const dpi = Math.round((g.W * target) / (fullWmm / 25.4));
  sc.dispose();
  if (!blob) throw new Error("Couldn't draw the design. Try a smaller image.");
  void fullHmm;
  return { blob, dpi };
}

/** One page per surface, each page the full artwork size (trim + bleed). */
export async function buildPdf(pages: { blob: Blob; surface: Surface }[], title: string) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setCreator("visitcardinal.com print designer");
  const pt = (mm: number) => (mm / 25.4) * 72;
  for (const { blob, surface } of pages) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const img = blob.type === "image/png" ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    const w = pt(surface.w + 2 * surface.bleed);
    const h = pt(surface.h + 2 * surface.bleed);
    const page = doc.addPage([w, h]);
    page.drawImage(img, { x: 0, y: 0, width: w, height: h });
    if (surface.bleed > 0) {
      const b = pt(surface.bleed);
      page.setTrimBox(b, b, w - 2 * b, h - 2 * b);
      page.setBleedBox(0, 0, w, h);
    }
  }
  return new Blob([await doc.save()], { type: "application/pdf" });
}

/** Read a customer's print-ready PDF: page count and page sizes (mm). */
export async function inspectPdf(file: Blob) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), { ignoreEncryption: true, updateMetadata: false });
  return doc.getPages().map((p) => {
    const { width, height } = p.getSize();
    return { w: Math.round((width / 72) * 25.4 * 10) / 10, h: Math.round((height / 72) * 25.4 * 10) / 10 };
  });
}

/** Text still showing a template's sample wording. */
export function sampleTexts(json: Record<string, unknown> | null) {
  return ((json?.objects as Record<string, unknown>[]) ?? []).filter((o) => o.role === "sample").map((o) => String(o.text ?? "").split("\n")[0]);
}
