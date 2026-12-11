// The designer's canvas area: fits each surface to the screen, draws the print guides (bleed, trim,
// safe area) over flat products, and places garments' print areas on the garment drawing.
import { useEffect, useRef, useState } from "react";
import type { PrintProduct } from "@/lib/print/catalog";
import { cn } from "@/lib/utils";
import { Garment, PRINT_BOX, garmentKindFor, printBoxStyle } from "../mockups";
import type { DesignerApi } from "./useDesigner";

export function Stage({ api, product, garmentColor }: { api: DesignerApi; product: PrintProduct; garmentColor: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const garment = product.editor === "garment";
  const kind = garmentKindFor(product.slug);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fit every surface into the stage
  const pad = box.w < 500 ? 20 : 48;
  const garmentW = Math.max(0, Math.min(box.w - pad, (box.h - pad) * (400 / 440)));
  const sig = api.surfaces.map((s) => `${s.id}${s.w}${s.h}${s.bleed}`).join();
  useEffect(() => {
    if (!box.w || !box.h) return;
    for (const s of api.surfaces) {
      const g = api.geometryOf(s.id);
      const z = garment ? (garmentW * PRINT_BOX[kind][s.id === "back" ? "back" : "front"].w) / g.W : Math.min((box.w - pad) / g.W, (box.h - pad) / g.H);
      api.setZoom(s.id, z);
    }
  }, [box.w, box.h, sig, api.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={ref} className="relative flex h-full w-full items-center justify-center overflow-hidden">
      {api.surfaces.map((s) => {
        const g = api.geometryOf(s.id);
        const visible = s.id === api.active;
        const key = `${s.id}:${s.w}x${s.h}+${s.bleed}`;
        if (garment) {
          const side = s.id === "back" ? "back" : "front";
          return (
            <div key={key} className={cn("relative", !visible && "hidden")} style={{ width: garmentW }}>
              <Garment kind={kind} color={garmentColor} side={side}>
                <div className="absolute" style={printBoxStyle(kind, side, { w: s.w, h: s.h })}>
                  <div className="pointer-events-none absolute inset-0 z-10 border border-dashed border-sky-400/80" />
                  <span className="pointer-events-none absolute -top-5 left-0 z-10 text-[10px] font-semibold uppercase tracking-wider text-sky-600">Print area</span>
                  <div
                    ref={(el) => {
                      api.hosts.current[s.id] = el;
                    }}
                    className="absolute inset-0"
                  />
                  <Guides g={g} flat={false} guides={visible ? api.guides : { v: false, h: false }} />
                </div>
              </Garment>
            </div>
          );
        }
        const z = Math.min((box.w - pad) / g.W, (box.h - pad) / g.H) || 0.5;
        return (
          <div key={key} className={cn("relative shadow-[0_10px_40px_-12px_rgba(15,23,42,0.45)]", !visible && "hidden")} style={{ width: g.W * z, height: g.H * z }}>
            <div
              ref={(el) => {
                api.hosts.current[s.id] = el;
              }}
              className="absolute inset-0"
            />
            <Guides g={g} flat guides={visible ? api.guides : { v: false, h: false }} wrapLabel={product.slug === "canvas-prints"} />
          </div>
        );
      })}
    </div>
  );
}

/** Bleed shading, trim and safe lines, and snapping guides, drawn over the canvas (not printed). */
function Guides({ g, flat, guides, wrapLabel }: { g: ReturnType<DesignerApi["geometryOf"]>; flat: boolean; guides: { v: boolean; h: boolean }; wrapLabel?: boolean }) {
  const { W, H, trim, safe } = g;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden>
      {flat && g.bleed > 0 && (
        <>
          <defs>
            <pattern id="bleed-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="14" height="14" fill="rgba(255,255,255,0.45)" />
              <line x1="0" y1="0" x2="0" y2="14" stroke="rgba(15,23,42,0.18)" strokeWidth="5" />
            </pattern>
          </defs>
          <path d={`M0 0H${W}V${H}H0Z M${trim.x} ${trim.y}V${trim.y + trim.h}H${trim.x + trim.w}V${trim.y}Z`} fill="url(#bleed-hatch)" fillRule="evenodd" />
          <rect x={trim.x} y={trim.y} width={trim.w} height={trim.h} fill="none" stroke="#e11d48" strokeWidth={Math.max(1.5, W / 600)} vectorEffect="non-scaling-stroke" />
          {wrapLabel && (
            <text x={W / 2} y={trim.y / 2} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(trim.y * 0.35, 22)} fill="#334155" fontFamily="Inter, sans-serif">
              Wraps around the frame edge
            </text>
          )}
        </>
      )}
      {flat && (
        <rect x={safe.x} y={safe.y} width={safe.w} height={safe.h} fill="none" stroke="#16a34a" strokeDasharray="8 6" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
      )}
      {guides.v && <line x1={trim.x + trim.w / 2} y1={0} x2={trim.x + trim.w / 2} y2={H} stroke="#d946ef" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
      {guides.h && <line x1={0} y1={trim.y + trim.h / 2} x2={W} y2={trim.y + trim.h / 2} stroke="#d946ef" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
