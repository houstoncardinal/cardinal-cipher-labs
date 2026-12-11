// The designer's tool panel: templates, text, images, shapes & QR codes, background color, and the
// properties of whatever is selected.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FabricImage, Path, Rect, Textbox, type FabricObject } from "fabric";
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  ChevronDown,
  ChevronUp,
  Circle as CircleIcon,
  Copy,
  ImagePlus,
  Italic,
  LayoutTemplate,
  Loader2,
  Maximize,
  Minimize,
  Minus,
  Paintbrush,
  QrCode,
  Shapes,
  Square,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FONTS } from "./fonts";
import { imageDpi, role } from "./engine";
import type { DesignerApi } from "./useDesigner";

export type ToolTab = "edit" | "templates" | "text" | "images" | "elements" | "background";

const SWATCHES = ["#111827", "#ffffff", "#6b7280", "#dc2626", "#ea580c", "#f59e0b", "#16a34a", "#0d9488", "#0284c7", "#2563eb", "#4f46e5", "#9333ea", "#db2777", "#1f3d2b", "#1e3a5f", "#7c2d12"];

export const TOOL_TABS: { id: ToolTab; label: string; icon: typeof Type }[] = [
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "text", label: "Text", icon: Type },
  { id: "images", label: "Images", icon: ImagePlus },
  { id: "elements", label: "Shapes", icon: Shapes },
  { id: "background", label: "Background", icon: Paintbrush },
];

export function ToolPanel({ api, tab, setTab, compact }: { api: DesignerApi; tab: ToolTab; setTab: (t: ToolTab) => void; compact?: boolean }) {
  const transparent = api.activeSurface?.transparent;
  const tabs = TOOL_TABS.filter((t) => !(t.id === "background" && transparent));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex shrink-0 gap-1 border-b border-border px-2 py-2", compact ? "overflow-x-auto px-1" : "flex-wrap")} role="tablist">
        {api.selected && (
          <TabButton active={tab === "edit"} onClick={() => setTab("edit")} icon={Paintbrush} label="Edit" highlight />
        )}
        {tabs.map((t) => (
          <TabButton key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} icon={t.icon} label={t.label} />
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === "edit" && api.selected ? <EditPanel api={api} /> : null}
        {tab === "edit" && !api.selected ? <p className="text-sm text-muted-foreground">Select something on your design to edit it.</p> : null}
        {tab === "templates" && <TemplatesPanel api={api} />}
        {tab === "text" && <TextPanel api={api} />}
        {tab === "images" && <ImagesPanel api={api} />}
        {tab === "elements" && <ElementsPanel api={api} />}
        {tab === "background" && !transparent && <BackgroundPanel api={api} />}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label, highlight }: { active: boolean; onClick: () => void; icon: typeof Type; label: string; highlight?: boolean }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
        active ? "bg-foreground text-background" : highlight ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </button>
  );
}

function Section({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-2.5", className)}>
      {title && <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</p>}
      {children}
    </div>
  );
}

function ColorPicker({ value, onChange, allowNone }: { value: string; onChange: (c: string) => void; allowNone?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {allowNone && (
        <button
          type="button"
          onClick={() => onChange("transparent")}
          className={cn("h-7 w-7 rounded-full border border-border bg-[linear-gradient(135deg,#fff_45%,#ef4444_45%,#ef4444_55%,#fff_55%)]", value === "transparent" && "ring-2 ring-primary ring-offset-2")}
          aria-label="No fill"
        />
      )}
      {SWATCHES.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          className={cn("h-7 w-7 rounded-full border border-black/10", value?.toLowerCase() === c && "ring-2 ring-primary ring-offset-2")}
          style={{ background: c }}
          aria-label={`Color ${c}`}
        />
      ))}
      <label className="relative inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-border px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
        <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: value && value !== "transparent" ? value : "#ffffff" }} />
        Custom
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

function IconBtn({ onClick, label, icon: Icon, active, danger, disabled }: { onClick: () => void; label: string; icon: typeof Type; active?: boolean; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground transition-colors disabled:opacity-40",
        active ? "bg-foreground text-background" : danger ? "hover:border-red-300 hover:bg-red-50 hover:text-red-600" : "hover:bg-muted",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}

// ── Templates ───────────────────────────────────────────────────────────────────────────────────
function TemplatesPanel({ api }: { api: DesignerApi }) {
  const [confirm, setConfirm] = useState<string | null>(null);
  const pick = (id: string | null) => {
    if (confirm !== (id ?? "blank")) {
      setConfirm(id ?? "blank");
      return;
    }
    setConfirm(null);
    void api.applyTemplate(id);
  };
  return (
    <Section title="Start from a template">
      <p className="text-xs text-muted-foreground">Templates fill every side. Click twice to replace your current design.</p>
      <div className="grid grid-cols-2 gap-2.5">
        {api.templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => pick(t.id)}
            className={cn(
              "group overflow-hidden rounded-lg border text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
              api.templateId === t.id ? "border-primary ring-1 ring-primary" : "border-border",
            )}
          >
            <div className="flex h-16 items-center justify-center" style={{ background: t.swatch[0] }}>
              <span className="h-2 w-10 rounded-full" style={{ background: t.swatch[1] }} />
            </div>
            <div className="px-2.5 py-2 text-xs font-semibold">{confirm === t.id ? "Click again to apply" : t.name}</div>
          </button>
        ))}
        <button type="button" onClick={() => pick(null)} className="flex flex-col overflow-hidden rounded-lg border border-dashed border-border text-left hover:bg-muted/50">
          <div className="flex h-16 items-center justify-center text-xs text-muted-foreground">Blank</div>
          <div className="px-2.5 py-2 text-xs font-semibold">{confirm === "blank" ? "Click again to clear" : "Start blank"}</div>
        </button>
      </div>
    </Section>
  );
}

// ── Text ────────────────────────────────────────────────────────────────────────────────────────
function TextPanel({ api }: { api: DesignerApi }) {
  return (
    <Section title="Add text">
      <button type="button" onClick={() => void api.addText("heading")} className="w-full rounded-lg border border-border px-4 py-3 text-left text-xl font-bold hover:bg-muted">
        Add a heading
      </button>
      <button type="button" onClick={() => void api.addText("subheading")} className="w-full rounded-lg border border-border px-4 py-3 text-left text-base font-semibold hover:bg-muted">
        Add a subheading
      </button>
      <button type="button" onClick={() => void api.addText("body")} className="w-full rounded-lg border border-border px-4 py-3 text-left text-sm hover:bg-muted">
        Add body text
      </button>
      <p className="pt-1 text-xs text-muted-foreground">Double-click text on the design to type. Fonts, sizes and colors are in the Edit tab once it's selected.</p>
    </Section>
  );
}

// ── Images ──────────────────────────────────────────────────────────────────────────────────────
function ImagesPanel({ api }: { api: DesignerApi }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"fit" | "cover">(api.photoFirst ? "cover" : "fit");
  const [drag, setDrag] = useState(false);
  const transparent = api.activeSurface?.transparent;
  const onFiles = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    setError(null);
    try {
      await api.addImageFile(f, mode);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
  };
  return (
    <Section title="Upload your logo, photo or artwork">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void onFiles(e.dataTransfer.files);
        }}
        className={cn("flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors", drag ? "border-primary bg-primary/5" : "border-border")}
      >
        {api.uploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden />
            <p className="text-sm font-medium">Uploading… {api.uploading.pct}%</p>
          </>
        ) : (
          <>
            <Upload className="h-6 w-6 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium">Drop an image here</p>
            <button type="button" onClick={() => input.current?.click()} className="rounded-md bg-foreground px-3 py-1.5 text-xs font-semibold text-background">
              Choose a file
            </button>
            <p className="text-[11px] text-muted-foreground">PNG, JPG or WebP up to 30 MB</p>
          </>
        )}
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => void onFiles(e.target.files)} />
      </div>
      {!transparent && (
        <div className="flex gap-2 text-xs">
          {(["fit", "cover"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn("flex-1 rounded-md border px-2 py-1.5 font-semibold", mode === m ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground")}
            >
              {m === "fit" ? "Place on design" : "Fill the whole design"}
            </button>
          ))}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="space-y-1 text-xs text-muted-foreground">
        <li>· For sharp prints, use images at least 300 dpi at their printed size. We'll warn you if one looks too small.</li>
        {transparent ? <li>· PNG logos with a transparent background look best on garments.</li> : <li>· Finished design? Choose “Fill the whole design” so it covers the bleed.</li>}
      </ul>
    </Section>
  );
}

// ── Shapes & QR ─────────────────────────────────────────────────────────────────────────────────
function ElementsPanel({ api }: { api: DesignerApi }) {
  const [qr, setQr] = useState("https://");
  return (
    <div className="space-y-6">
      <Section title="Shapes">
        <div className="grid grid-cols-4 gap-2">
          <ShapeBtn label="Rectangle" onClick={() => api.addShape("rect")}>
            <Square className="h-6 w-6" />
          </ShapeBtn>
          <ShapeBtn label="Rounded" onClick={() => api.addShape("rounded")}>
            <span className="h-5 w-6 rounded-md border-2 border-current" />
          </ShapeBtn>
          <ShapeBtn label="Circle" onClick={() => api.addShape("circle")}>
            <CircleIcon className="h-6 w-6" />
          </ShapeBtn>
          <ShapeBtn label="Line" onClick={() => api.addShape("line")}>
            <Minus className="h-6 w-6" />
          </ShapeBtn>
        </div>
      </Section>
      <Section title="QR code">
        <p className="text-xs text-muted-foreground">Link to your website, booking page, menu or reviews.</p>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            api.addQr(qr);
          }}
        >
          <input value={qr} onChange={(e) => setQr(e.target.value)} className="min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 py-2 text-sm" placeholder="https://yourcompany.com" aria-label="QR code link" />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 text-xs font-semibold text-background">
            <QrCode className="h-4 w-4" aria-hidden />
            Add
          </button>
        </form>
      </Section>
    </div>
  );
}
function ShapeBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-border text-foreground hover:bg-muted" aria-label={`Add ${label.toLowerCase()}`}>
      {children}
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </button>
  );
}

// ── Background ──────────────────────────────────────────────────────────────────────────────────
function BackgroundPanel({ api }: { api: DesignerApi }) {
  return (
    <Section title={`Background · ${api.activeSurface?.label ?? ""}`}>
      <ColorPicker value={api.background || "#ffffff"} onChange={(c) => api.setBackground(c === "transparent" ? "#ffffff" : c)} />
      <p className="text-xs text-muted-foreground">Background color runs to the edge (through the bleed), so there are no white borders after trimming.</p>
    </Section>
  );
}

// ── Selected object ─────────────────────────────────────────────────────────────────────────────
function EditPanel({ api }: { api: DesignerApi }) {
  const o = api.selected as FabricObject;
  const g = api.geometryOf(api.active);
  const isText = o instanceof Textbox;
  const isImage = o instanceof FabricImage;
  const isQr = role(o) === "qr";
  const isRect = o instanceof Rect;
  const isPath = o instanceof Path;
  const ptPerUnit = 1 / g.K / 0.3528; // logical units → points
  return (
    <div className="space-y-5" key={api.tick}>
      {isText && <TextProps api={api} t={o as Textbox} ptPerUnit={ptPerUnit} />}
      {isImage && (
        <Section title="Image">
          {(() => {
            const dpi = imageDpi(o, g);
            return dpi ? (
              <p className={cn("rounded-md px-2.5 py-1.5 text-xs font-medium", dpi < 150 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800")}>
                {dpi} dpi at this size {dpi < 150 ? "· may print blurry" : dpi < 250 ? "· good" : "· sharp"}
              </p>
            ) : null;
          })()}
          {!api.activeSurface?.transparent && (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => api.fill("cover")} className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border px-2 py-2 text-xs font-semibold hover:bg-muted">
                <Maximize className="h-3.5 w-3.5" aria-hidden /> Fill design
              </button>
              <button type="button" onClick={() => api.fill("fit")} className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border px-2 py-2 text-xs font-semibold hover:bg-muted">
                <Minimize className="h-3.5 w-3.5" aria-hidden /> Fit inside
              </button>
            </div>
          )}
          <Slider label="Opacity" min={10} max={100} value={Math.round((o.opacity ?? 1) * 100)} onChange={(v) => void api.update({ opacity: v / 100 })} suffix="%" />
        </Section>
      )}
      {isQr && <QrProps api={api} o={o} />}
      {!isText && !isImage && (isRect || o.type === "circle" || isPath || o.type === "line") && (
        <Section title={o.type === "line" ? "Line color" : "Fill"}>
          <ColorPicker
            value={String((o.type === "line" ? o.stroke : o.fill) ?? "")}
            onChange={(c) => void api.update(o.type === "line" ? { stroke: c } : { fill: c })}
            allowNone={!isQr && o.type !== "line"}
          />
          {isRect && (
            <Slider
              label="Corner radius"
              min={0}
              max={50}
              value={Math.round(((o as Rect).rx / Math.min(o.width, o.height)) * 100)}
              onChange={(v) => {
                const r = (v / 100) * Math.min(o.width, o.height);
                void api.update({ rx: r, ry: r });
              }}
              suffix="%"
            />
          )}
          {(o.type === "circle" || isRect) && !isQr && (
            <>
              <p className="pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Outline</p>
              <ColorPicker value={String(o.stroke ?? "")} onChange={(c) => void api.update({ stroke: c, strokeWidth: o.strokeWidth || Math.min(g.trim.w, g.trim.h) * 0.01 })} allowNone />
            </>
          )}
        </Section>
      )}
      <Section title="Arrange">
        <div className="flex flex-wrap gap-1.5">
          <IconBtn onClick={() => api.align("h")} label="Center horizontally" icon={AlignCenterVertical} />
          <IconBtn onClick={() => api.align("v")} label="Center vertically" icon={AlignCenterHorizontal} />
          <IconBtn onClick={() => api.layer("forward")} label="Bring forward" icon={ChevronUp} />
          <IconBtn onClick={() => api.layer("backward")} label="Send backward" icon={ChevronDown} />
          <IconBtn onClick={() => api.layer("front")} label="Bring to front" icon={ArrowUpToLine} />
          <IconBtn onClick={() => api.layer("back")} label="Send to back" icon={ArrowDownToLine} />
          <IconBtn onClick={() => void api.duplicate()} label="Duplicate" icon={Copy} />
          <IconBtn onClick={api.remove} label="Delete" icon={Trash2} danger />
        </div>
      </Section>
    </div>
  );
}

function TextProps({ api, t, ptPerUnit }: { api: DesignerApi; t: Textbox; ptPerUnit: number }) {
  const [text, setText] = useState(t.text);
  useEffect(() => setText(t.text), [t, t.text]);
  const pt = Math.round(t.fontSize * (t.scaleY ?? 1) * ptPerUnit * 10) / 10;
  const bold = Number(t.fontWeight) >= 600 || t.fontWeight === "bold";
  const font = FONTS.find((f) => f.family === t.fontFamily);
  return (
    <Section title="Text">
      <textarea
        value={text}
        rows={Math.min(5, Math.max(2, text.split("\n").length))}
        onChange={(e) => {
          setText(e.target.value);
          void api.update({ text: e.target.value });
          if (role(t) === "sample") (t as unknown as { role: string }).role = "";
        }}
        className="w-full resize-y rounded-md border border-border bg-background px-2.5 py-2 text-sm"
        aria-label="Text"
      />
      <div className="grid grid-cols-[1fr_88px] gap-2">
        <select
          value={t.fontFamily}
          onChange={(e) => {
            const f = FONTS.find((x) => x.family === e.target.value);
            void api.update({ fontFamily: e.target.value, ...(f && !f.weights.includes(Number(t.fontWeight)) ? { fontWeight: f.weights[0] } : {}) });
          }}
          className="h-9 rounded-md border border-border bg-background px-2 text-sm"
          style={{ fontFamily: t.fontFamily }}
          aria-label="Font"
        >
          {FONTS.map((f) => (
            <option key={f.family} value={f.family} style={{ fontFamily: f.family }}>
              {f.family}
            </option>
          ))}
        </select>
        <label className="flex h-9 items-center rounded-md border border-border bg-background pr-2 text-sm">
          <input
            type="number"
            min={4}
            max={400}
            step={0.5}
            value={pt}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (v > 0) void api.update({ fontSize: v / ptPerUnit / (t.scaleY ?? 1) });
            }}
            className="h-full w-full min-w-0 bg-transparent px-2 outline-none"
            aria-label="Font size in points"
          />
          <span className="text-xs text-muted-foreground">pt</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <IconBtn onClick={() => void api.update({ fontWeight: bold ? 400 : 700 })} label="Bold" icon={Bold} active={bold} disabled={!!font && !font.weights.includes(700) && !bold} />
        <IconBtn onClick={() => void api.update({ fontStyle: t.fontStyle === "italic" ? "normal" : "italic" })} label="Italic" icon={Italic} active={t.fontStyle === "italic"} />
        <span className="mx-1 w-px self-stretch bg-border" />
        <IconBtn onClick={() => void api.update({ textAlign: "left" })} label="Align left" icon={AlignLeft} active={t.textAlign === "left"} />
        <IconBtn onClick={() => void api.update({ textAlign: "center" })} label="Align center" icon={AlignCenter} active={t.textAlign === "center"} />
        <IconBtn onClick={() => void api.update({ textAlign: "right" })} label="Align right" icon={AlignRight} active={t.textAlign === "right"} />
      </div>
      <ColorPicker value={String(t.fill ?? "#000000")} onChange={(c) => void api.update({ fill: c === "transparent" ? "#000000" : c })} />
      <Slider label="Letter spacing" min={-50} max={600} value={Math.round(t.charSpacing ?? 0)} onChange={(v) => void api.update({ charSpacing: v })} />
      <Slider label="Line height" min={70} max={250} value={Math.round((t.lineHeight ?? 1.16) * 100)} onChange={(v) => void api.update({ lineHeight: v / 100 })} suffix="%" />
    </Section>
  );
}

function QrProps({ api, o }: { api: DesignerApi; o: FabricObject }) {
  const [data, setData] = useState((o as unknown as { qrData?: string }).qrData ?? "");
  return (
    <Section title="QR code">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          api.updateQr(data);
        }}
      >
        <input value={data} onChange={(e) => setData(e.target.value)} className="min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 py-2 text-sm" aria-label="QR code link" />
        <button type="submit" className="rounded-md bg-foreground px-3 text-xs font-semibold text-background">
          Update
        </button>
      </form>
      <p className="text-xs text-muted-foreground">Keep QR codes at least 0.75 in (2 cm) wide and dark on a light background so phones can scan them.</p>
    </Section>
  );
}

function Slider({ label, min, max, value, onChange, suffix }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="block text-xs">
      <span className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums text-foreground">
          {value}
          {suffix}
        </span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1.5 w-full accent-primary" />
    </label>
  );
}
