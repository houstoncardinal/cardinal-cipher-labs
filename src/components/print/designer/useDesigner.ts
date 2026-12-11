// State and actions for the print designer: one fabric canvas per surface (front, back, inside…),
// autosave to this browser, undo/redo, templates, uploads, snapping, preflight checks and export.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, FabricImage, Point, Textbox, type FabricObject } from "fabric";
import { usesPdf, type PrintProduct, type Selection, type Surface } from "@/lib/print/catalog";
import { uploadFile } from "@/lib/print/api";
import { loadFonts, ensureFont } from "./fonts";
import {
  adaptObjects,
  buildPdf,
  coverAll,
  fitSafe,
  fontsReady,
  geometry,
  imageDpi,
  loadImage,
  makeCircle,
  makeLine,
  makeQr,
  makeRect,
  makeText,
  renderSurface,
  role,
  setRole,
  settleText,
  type DesignState,
  type Geometry,
} from "./engine";
import { TEMPLATES, familyFor, type Template } from "./templates";

type Entry = { canvas: Canvas; sig: string; g: Geometry; surface: Surface };
export type Warning = { level: "error" | "warn"; surface?: string; text: string };
export type ShapeKind = "rect" | "rounded" | "circle" | "line";

const sigOf = (s: Surface) => `${s.id}:${s.w}x${s.h}+${s.bleed}`;
export const designStorageKey = (slug: string) => `cc-print-design-${slug}`;
export const snapshotKey = (lineId: string) => `cc-print-design-snap-${lineId}`;

export function loadDesign(key: string): DesignState | null {
  try {
    const d = JSON.parse(localStorage.getItem(key) ?? "null");
    return d?.v === 1 ? d : null;
  } catch {
    return null;
  }
}
function saveDesign(key: string, d: DesignState) {
  try {
    localStorage.setItem(key, JSON.stringify(d));
  } catch {
    /* storage full: the design still lives on the canvas */
  }
}

export function useDesigner({
  product,
  surfaces,
  selection,
  ink,
  initial,
  storageKey,
}: {
  product: PrintProduct;
  surfaces: Surface[];
  selection: Selection;
  /** Default text color for garments (contrasts with the garment color) */
  ink: string;
  initial: DesignState | null;
  storageKey: string;
}) {
  const family = familyFor(product.slug, product.editor);
  const templates = TEMPLATES[family];
  const design = useRef<DesignState>(initial ?? { v: 1, slug: product.slug, surfaces: {}, updatedAt: Date.now(), template: product.startBlank ? undefined : templates[0]?.id });
  const canvases = useRef(new Map<string, Entry>());
  const hosts = useRef<Record<string, HTMLDivElement | null>>({});
  const history = useRef<Record<string, { stack: string[]; i: number }>>({});
  const restoring = useRef(false);
  const timers = useRef<Record<string, number>>({});
  const zooms = useRef<Record<string, number>>({});
  const inkRef = useRef(ink);
  inkRef.current = ink;
  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  const [active, setActive] = useState(surfaces[0]?.id ?? "front");
  const [selected, setSelected] = useState<FabricObject | null>(null);
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(0);
  const [guides, setGuides] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [uploading, setUploading] = useState<{ name: string; pct: number } | null>(null);
  const [templateId, setTemplateId] = useState(design.current.template);
  const bump = useCallback(() => setTick((t) => t + 1), []);

  const surfacesSig = surfaces.map(sigOf).join("|");
  useEffect(() => {
    if (!surfaces.some((s) => s.id === active)) setActive(surfaces[0]?.id ?? "front");
  }, [surfacesSig]); // eslint-disable-line react-hooks/exhaustive-deps

  const entry = useCallback((id?: string) => canvases.current.get(id ?? active), [active]);
  const canvas = useCallback(() => entry()?.canvas, [entry]);

  // ── Save & history ────────────────────────────────────────────────────────────────────────────
  const persistNow = useCallback(
    (id: string, record = true) => {
      const e = canvases.current.get(id);
      if (!e) return;
      const json = e.canvas.toObject() as Record<string, unknown>;
      design.current.surfaces[id] = { json, w: e.surface.w, h: e.surface.h, bleed: e.surface.bleed };
      design.current.updatedAt = Date.now();
      design.current.selection = selectionRef.current;
      saveDesign(storageKey, design.current);
      if (record && !restoring.current) {
        const snap = JSON.stringify(json);
        const h = (history.current[id] ??= { stack: [], i: -1 });
        if (h.stack[h.i] !== snap) {
          h.stack = [...h.stack.slice(0, h.i + 1), snap].slice(-60);
          h.i = h.stack.length - 1;
        }
      }
      bump();
    },
    [bump, storageKey],
  );
  const persist = useCallback(
    (id: string) => {
      window.clearTimeout(timers.current[id]);
      timers.current[id] = window.setTimeout(() => persistNow(id), 220);
    },
    [persistNow],
  );

  // ── Templates ─────────────────────────────────────────────────────────────────────────────────
  const buildInto = useCallback(
    (e: Entry, t: Template | undefined) => {
      const c = e.canvas;
      c.clear();
      c.backgroundColor = e.surface.transparent ? "" : "#ffffff";
      if (!t) return;
      const out = t.build({ g: e.g, surface: e.surface.id, ink: inkRef.current, landscape: e.surface.w > e.surface.h });
      if (!out) return;
      if (out.background && !e.surface.transparent) c.backgroundColor = out.background;
      out.objects.forEach((o) => c.add(o));
    },
    [],
  );

  // ── Canvas lifecycle: one fabric canvas per surface; rebuilt when its size changes ────────────
  useEffect(() => {
    let cancelled = false;
    const wanted = new Map(surfaces.map((s) => [s.id, s]));
    for (const [id, e] of canvases.current) {
      const s = wanted.get(id);
      if (!s || sigOf(s) !== e.sig) {
        e.canvas.dispose();
        canvases.current.delete(id);
      }
    }
    (async () => {
      await loadFonts();
      for (const s of surfaces) {
        if (cancelled || canvases.current.has(s.id)) continue;
        const host = hosts.current[s.id];
        if (!host) continue;
        host.innerHTML = "";
        const el = document.createElement("canvas");
        host.appendChild(el);
        const g = geometry(s);
        const z = zooms.current[s.id] ?? Math.min(1, 560 / Math.max(g.W, g.H));
        const c = new Canvas(el, {
          width: g.W * z,
          height: g.H * z,
          preserveObjectStacking: true,
          backgroundColor: s.transparent ? "" : "#ffffff",
          selectionColor: "rgba(37, 99, 235, 0.08)",
          selectionBorderColor: "#2563eb",
          uniformScaling: true,
        });
        c.setZoom(z);
        const e: Entry = { canvas: c, sig: sigOf(s), g, surface: s };
        canvases.current.set(s.id, e);
        const saved = design.current.surfaces[s.id];
        restoring.current = true;
        try {
          if (saved?.json) {
            await fontsReady(saved.json);
            await c.loadFromJSON(saved.json);
            if (saved.w !== s.w || saved.h !== s.h || saved.bleed !== s.bleed) adaptObjects(c, geometry({ w: saved.w, h: saved.h, bleed: saved.bleed, safe: s.safe }), g);
          } else {
            const t = templates.find((x) => x.id === design.current.template);
            buildInto(e, t);
          }
          await settleText(c);
        } catch {
          buildInto(e, undefined);
        }
        if (s.transparent) c.backgroundColor = "";
        restoring.current = false;
        if (cancelled) return;
        wire(c, s.id);
        c.requestRenderAll();
        history.current[s.id] = { stack: [], i: -1 };
        persistNow(s.id);
      }
      if (!cancelled) setReady((n) => n + 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [surfacesSig]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      for (const e of canvases.current.values()) e.canvas.dispose();
      canvases.current.clear();
    },
    [],
  );

  // Selection follows the active surface
  useEffect(() => {
    for (const [id, e] of canvases.current)
      if (id !== active) {
        e.canvas.discardActiveObject();
        e.canvas.requestRenderAll();
      }
    setSelected(canvases.current.get(active)?.canvas.getActiveObject() ?? null);
    canvases.current.get(active)?.canvas.calcOffset();
  }, [active, ready]);

  function wire(c: Canvas, id: string) {
    const changed = () => !restoring.current && persist(id);
    c.on("object:added", changed);
    c.on("object:removed", changed);
    c.on("object:modified", () => {
      changed();
      bump();
    });
    c.on("text:changed", (ev) => {
      if (role(ev.target) === "sample") setRole(ev.target, "");
      changed();
    });
    const sel = () => setSelected(c.getActiveObject() ?? null);
    c.on("selection:created", sel);
    c.on("selection:updated", sel);
    c.on("selection:cleared", () => setSelected(null));
    c.on("object:scaling", bump);
    c.on("object:moving", (ev) => {
      const o = ev.target;
      const e = canvases.current.get(id);
      if (!o || !e) return;
      const z = c.getZoom();
      const t = 7 / z;
      const cx = e.g.trim.x + e.g.trim.w / 2;
      const cy = e.g.trim.y + e.g.trim.h / 2;
      const p = o.getCenterPoint();
      const v = Math.abs(p.x - cx) < t;
      const h = Math.abs(p.y - cy) < t;
      if (v || h) o.setPositionByOrigin(new Point(v ? cx : p.x, h ? cy : p.y), "center", "center");
      setGuides((g) => (g.v === v && g.h === h ? g : { v, h }));
    });
    c.on("mouse:up", () => setGuides({ v: false, h: false }));
  }

  // ── Zoom (called by the stage when its size changes) ──────────────────────────────────────────
  const setZoom = useCallback((id: string, z: number) => {
    zooms.current[id] = z;
    const e = canvases.current.get(id);
    if (!e || !Number.isFinite(z) || z <= 0) return;
    e.canvas.setDimensions({ width: e.g.W * z, height: e.g.H * z });
    e.canvas.setZoom(z);
    e.canvas.calcOffset();
    e.canvas.requestRenderAll();
  }, []);

  // ── Actions ───────────────────────────────────────────────────────────────────────────────────
  const add = useCallback(
    (o: FabricObject) => {
      const c = canvas();
      if (!c) return;
      c.add(o);
      c.setActiveObject(o);
      c.requestRenderAll();
    },
    [canvas],
  );

  const addText = useCallback(
    async (kind: "heading" | "subheading" | "body") => {
      const e = entry();
      if (!e) return;
      const garment = e.surface.transparent;
      const color = garment ? inkRef.current : "#111827";
      const spec = {
        heading: { text: "Add a heading", size: 0.11, font: "Montserrat", weight: 700 },
        subheading: { text: "Add a subheading", size: 0.065, font: "Inter", weight: 700 },
        body: { text: "Add a little body text", size: 0.042, font: "Inter", weight: 400 },
      }[kind];
      await ensureFont(spec.font, spec.weight);
      const t = makeText(e.g, { ...spec, x: 0.5, y: garment ? 0.3 : 0.5, w: 0.8, color });
      add(t);
    },
    [add, entry],
  );

  const addShape = useCallback(
    (kind: ShapeKind, color = "#2563eb") => {
      const e = entry();
      if (!e) return;
      const o =
        kind === "circle"
          ? makeCircle(e.g, { x: 0.5, y: 0.5, r: 0.18, fill: color })
          : kind === "line"
            ? makeLine(e.g, { x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5, color, width: 0.01 })
            : makeRect(e.g, { x: 0.5, y: 0.5, w: 0.4, h: 0.25 * (e.g.trim.w / e.g.trim.h), fill: color, rx: kind === "rounded" ? 0.04 : 0 });
      add(o);
    },
    [add, entry],
  );

  const addQr = useCallback(
    (data: string) => {
      const e = entry();
      if (!e || !data.trim()) return;
      add(makeQr(e.g, data.trim(), { x: 0.5, y: 0.5, size: 0.3, color: e.surface.transparent ? inkRef.current : "#111111" }));
    },
    [add, entry],
  );

  /** Replace the selected QR code with one for new text, keeping its position, size and color. */
  const updateQr = useCallback(
    (data: string) => {
      const e = entry();
      const old = e?.canvas.getActiveObject();
      if (!e || !old || role(old) !== "qr" || !data.trim()) return;
      const next = makeQr(e.g, data.trim(), { x: 0.5, y: 0.5, size: 0.3, color: String(old.fill ?? "#111111") });
      next.scaleToWidth(old.getScaledWidth());
      next.setPositionByOrigin(old.getCenterPoint(), "center", "center");
      next.set({ angle: old.angle });
      const objs = e.canvas.getObjects();
      const idx = objs.indexOf(old);
      e.canvas.remove(old);
      e.canvas.insertAt(idx, next);
      e.canvas.setActiveObject(next);
      e.canvas.requestRenderAll();
    },
    [entry],
  );

  const addImageFile = useCallback(
    async (file: File, mode: "fit" | "cover" = "fit") => {
      const e = entry();
      if (!e) return;
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("Use a PNG, JPG or WebP image. For a print-ready PDF, use “Upload a finished design”.");
      if (file.size > 30 * 1024 * 1024) throw new Error("Images can be up to 30 MB.");
      setUploading({ name: file.name, pct: 0 });
      try {
        const url = await uploadFile(file, "asset", (pct) => setUploading({ name: file.name, pct }));
        const img = await loadImage(url);
        if (mode === "cover") {
          coverAll(img, e.g);
          setRole(img, "bg");
          e.canvas.add(img);
          e.canvas.sendObjectToBack(img);
          e.canvas.setActiveObject(img);
          e.canvas.requestRenderAll();
        } else {
          fitSafe(img, e.g, 0.6);
          add(img);
        }
      } finally {
        setUploading(null);
      }
    },
    [add, entry],
  );

  const setBackground = useCallback(
    (color: string) => {
      const e = entry();
      if (!e || e.surface.transparent) return;
      e.canvas.backgroundColor = color;
      e.canvas.requestRenderAll();
      persist(e.surface.id);
    },
    [entry, persist],
  );

  const update = useCallback(
    async (props: Record<string, unknown>) => {
      const c = canvas();
      const o = c?.getActiveObject();
      if (!c || !o) return;
      if (typeof props.fontFamily === "string" || props.fontWeight || props.fontStyle) {
        const t = o as Textbox;
        await ensureFont((props.fontFamily as string) ?? t.fontFamily, (props.fontWeight as number) ?? t.fontWeight, (props.fontStyle ?? t.fontStyle) === "italic");
      }
      o.set(props);
      if (o instanceof Textbox) o.initDimensions();
      o.setCoords();
      c.requestRenderAll();
      c.fire("object:modified", { target: o } as never);
    },
    [canvas],
  );

  const remove = useCallback(() => {
    const c = canvas();
    if (!c) return;
    const objs = c.getActiveObjects();
    objs.forEach((o) => c.remove(o));
    c.discardActiveObject();
    c.requestRenderAll();
  }, [canvas]);

  const duplicate = useCallback(async () => {
    const c = canvas();
    const o = c?.getActiveObject();
    if (!c || !o) return;
    const copy = await o.clone(["role", "qrData"]);
    const off = 14 / c.getZoom();
    copy.set({ left: o.left + off, top: o.top + off });
    add(copy);
  }, [add, canvas]);

  const layer = useCallback(
    (dir: "forward" | "backward" | "front" | "back") => {
      const c = canvas();
      const o = c?.getActiveObject();
      if (!c || !o) return;
      if (dir === "forward") c.bringObjectForward(o);
      if (dir === "backward") c.sendObjectBackwards(o);
      if (dir === "front") c.bringObjectToFront(o);
      if (dir === "back") c.sendObjectToBack(o);
      c.requestRenderAll();
      persist(active);
    },
    [active, canvas, persist],
  );

  const align = useCallback(
    (axis: "h" | "v") => {
      const e = entry();
      const o = e?.canvas.getActiveObject();
      if (!e || !o) return;
      const p = o.getCenterPoint();
      const cx = e.g.trim.x + e.g.trim.w / 2;
      const cy = e.g.trim.y + e.g.trim.h / 2;
      o.setPositionByOrigin(new Point(axis === "h" ? cx : p.x, axis === "v" ? cy : p.y), "center", "center");
      o.setCoords();
      e.canvas.requestRenderAll();
      e.canvas.fire("object:modified", { target: o } as never);
    },
    [entry],
  );

  const fill = useCallback(
    (mode: "cover" | "fit") => {
      const e = entry();
      const o = e?.canvas.getActiveObject();
      if (!e || !o) return;
      if (mode === "cover") {
        coverAll(o, e.g);
        setRole(o, "bg");
        e.canvas.sendObjectToBack(o);
      } else {
        fitSafe(o, e.g, 0.9);
        if (role(o) === "bg") setRole(o, "");
      }
      e.canvas.requestRenderAll();
      e.canvas.fire("object:modified", { target: o } as never);
    },
    [entry],
  );

  const applyTemplate = useCallback(
    async (id: string | null) => {
      const t = templates.find((x) => x.id === id);
      design.current.template = t?.id;
      setTemplateId(t?.id);
      for (const e of canvases.current.values()) {
        restoring.current = true;
        buildInto(e, t);
        await settleText(e.canvas);
        restoring.current = false;
        e.canvas.discardActiveObject();
        e.canvas.requestRenderAll();
        persistNow(e.surface.id);
      }
    },
    [buildInto, persistNow, templates],
  );

  const restore = useCallback(
    async (id: string, dir: -1 | 1) => {
      const h = history.current[id];
      const e = canvases.current.get(id);
      if (!h || !e) return;
      const next = h.i + dir;
      if (next < 0 || next >= h.stack.length) return;
      h.i = next;
      restoring.current = true;
      const json = JSON.parse(h.stack[next]);
      await fontsReady(json);
      await e.canvas.loadFromJSON(json);
      await settleText(e.canvas);
      if (e.surface.transparent) e.canvas.backgroundColor = "";
      e.canvas.requestRenderAll();
      restoring.current = false;
      setSelected(null);
      persistNow(id, false);
    },
    [persistNow],
  );
  const undo = useCallback(() => restore(active, -1), [active, restore]);
  const redo = useCallback(() => restore(active, 1), [active, restore]);
  const h = history.current[active];
  const canUndo = !!h && h.i > 0;
  const canRedo = !!h && h.i < h.stack.length - 1;

  // ── Keyboard shortcuts ────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const t = ev.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const c = canvas();
      const o = c?.getActiveObject() as (FabricObject & { isEditing?: boolean }) | undefined;
      if (o?.isEditing) return;
      const mod = ev.metaKey || ev.ctrlKey;
      if (mod && ev.key.toLowerCase() === "z") {
        ev.preventDefault();
        void (ev.shiftKey ? redo() : undo());
      } else if (mod && ev.key.toLowerCase() === "y") {
        ev.preventDefault();
        void redo();
      } else if (mod && ev.key.toLowerCase() === "d" && o) {
        ev.preventDefault();
        void duplicate();
      } else if ((ev.key === "Delete" || ev.key === "Backspace") && o) {
        ev.preventDefault();
        remove();
      } else if (o && ev.key.startsWith("Arrow") && c) {
        ev.preventDefault();
        const step = (ev.shiftKey ? 10 : 1) / c.getZoom();
        const dx = ev.key === "ArrowLeft" ? -step : ev.key === "ArrowRight" ? step : 0;
        const dy = ev.key === "ArrowUp" ? -step : ev.key === "ArrowDown" ? step : 0;
        o.set({ left: o.left + dx, top: o.top + dy });
        o.setCoords();
        c.requestRenderAll();
        persist(active);
      } else if (ev.key === "Escape" && c) {
        c.discardActiveObject();
        c.requestRenderAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, canvas, duplicate, persist, redo, remove, undo]);

  // ── Preflight ─────────────────────────────────────────────────────────────────────────────────
  const warnings = useCallback((): Warning[] => {
    const out: Warning[] = [];
    for (const s of surfaces) {
      const e = canvases.current.get(s.id);
      if (!e) continue;
      const objs = e.canvas.getObjects();
      const bg = String(e.canvas.backgroundColor ?? "").toLowerCase();
      const blank = !objs.length && (s.transparent || !bg || bg === "#ffffff" || bg === "#fff" || bg === "white");
      if (blank && (s.id === "front" || s.transparent || s.id === "wrap" || surfaces.length === 1))
        out.push({ level: "error", surface: s.id, text: `The ${s.label.toLowerCase()} is empty. Add text, an image or a template.` });
      else if (blank && s.id === "back") out.push({ level: "warn", surface: s.id, text: "The back is blank. That's fine, or choose a one-sided option to save." });
      for (const o of objs) {
        if (o instanceof FabricImage) {
          const dpi = imageDpi(o, e.g);
          if (dpi && dpi < 150) out.push({ level: "warn", surface: s.id, text: `An image on the ${s.label.toLowerCase()} is ${dpi} dpi and may print blurry. Use a larger image or make it smaller.` });
        }
        if (!s.transparent && o instanceof Textbox) {
          const r = o.getBoundingRect();
          const sf = e.g.safe;
          if (r.left < sf.x - 0.5 || r.top < sf.y - 0.5 || r.left + r.width > sf.x + sf.w + 0.5 || r.top + r.height > sf.y + sf.h + 0.5)
            out.push({ level: "warn", surface: s.id, text: `Text “${o.text.split("\n")[0].slice(0, 30)}” on the ${s.label.toLowerCase()} is outside the safe area and could be trimmed.` });
        }
        if (s.transparent) {
          const r = o.getBoundingRect();
          if (r.left < -1 || r.top < -1 || r.left + r.width > e.g.W + 1 || r.top + r.height > e.g.H + 1)
            out.push({ level: "warn", surface: s.id, text: `Part of your design on the ${s.label.toLowerCase()} is outside the print area and won't print.` });
        }
        if (role(o) === "sample" && o instanceof Textbox)
          out.push({ level: "warn", surface: s.id, text: `Sample text “${o.text.split("\n")[0].slice(0, 30)}” hasn't been changed.` });
      }
    }
    return out;
  }, [surfaces]);

  // ── Export print files and previews, upload them ──────────────────────────────────────────────
  const exportFiles = useCallback(
    async (onStep?: (text: string, pct?: number) => void) => {
      const list = surfaces.map((s) => canvases.current.get(s.id)).filter(Boolean) as Entry[];
      for (const e of list) {
        e.canvas.discardActiveObject();
        e.canvas.requestRenderAll();
      }
      const states = list.map((e) => ({ e, state: { json: e.canvas.toObject() as Record<string, unknown>, w: e.surface.w, h: e.surface.h, bleed: e.surface.bleed } }));
      const files: { type: string; url: string }[] = [];
      onStep?.("Preparing print files…");
      if (usesPdf(product)) {
        const pages = [];
        for (const { e, state } of states) pages.push({ blob: (await renderSurface(state, e.surface, { format: "jpeg", dpi: 300 })).blob, surface: e.surface });
        onStep?.("Building your print-ready PDF…");
        const pdf = await buildPdf(pages, `${product.name} design`);
        onStep?.("Uploading print file…", 0);
        files.push({ type: "default", url: await uploadFile(pdf, "print", (p) => onStep?.("Uploading print file…", p)) });
      } else {
        for (const { e, state } of states) {
          const { blob } = await renderSurface(state, e.surface, { format: "png", dpi: 300 });
          onStep?.(`Uploading ${e.surface.label.toLowerCase()}…`, 0);
          files.push({ type: e.surface.fileType, url: await uploadFile(blob, "print", (p) => onStep?.(`Uploading ${e.surface.label.toLowerCase()}…`, p)) });
        }
      }
      onStep?.("Saving previews…");
      const previews: string[] = [];
      for (const { e, state } of states) {
        const { blob } = await renderSurface(state, e.surface, { format: e.surface.transparent ? "png" : "jpeg", maxSide: 720 });
        previews.push(await uploadFile(blob, "preview"));
      }
      return { files, previews, design: { ...design.current, selection: selectionRef.current } as DesignState };
    },
    [product, surfaces],
  );

  const activeEntry = canvases.current.get(active);
  return useMemo(
    () => ({
      family,
      photoFirst: !!product.startBlank,
      templates,
      templateId,
      applyTemplate,
      surfaces,
      active,
      setActive,
      hosts,
      setZoom,
      geometryOf: (id: string) => canvases.current.get(id)?.g ?? geometry(surfaces.find((s) => s.id === id) ?? surfaces[0]),
      canvas,
      activeSurface: activeEntry?.surface ?? surfaces[0],
      background: String(activeEntry?.canvas.backgroundColor ?? ""),
      selected,
      tick,
      ready,
      guides,
      uploading,
      addText,
      addShape,
      addQr,
      updateQr,
      addImageFile,
      setBackground,
      update,
      remove,
      duplicate,
      layer,
      align,
      fill,
      undo,
      redo,
      canUndo,
      canRedo,
      warnings,
      exportFiles,
      design,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [family, templates, templateId, surfaces, active, selected, tick, ready, guides, uploading, canUndo, canRedo, activeEntry],
  );
}

export type DesignerApi = ReturnType<typeof useDesigner>;
