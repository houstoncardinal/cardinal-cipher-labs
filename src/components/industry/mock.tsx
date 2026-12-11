// Building blocks for the product mockups on industry pages (hero compositions and capability
// previews). They read the page's CSS variables, so the same pieces take on each industry's look.
// All mock content is illustrative: fictional businesses, no real people, no performance claims.
import { createContext, useContext, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const Line = ({ w = "100%", className, style }: { w?: string | number; className?: string; style?: CSSProperties }) => (
  <span className={cn("block h-[6px] rounded-full bg-current opacity-[0.09]", className)} style={{ width: w, ...style }} />
);

export function Field({ label, value, focus, icon: Icon, className, placeholder }: { label?: string; value?: string; focus?: boolean; icon?: LucideIcon; className?: string; placeholder?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] opacity-60">{label}</span>}
      <span className={cn("flex h-10 items-center gap-2 rounded-[calc(var(--m-r,10px))] border bg-white/70 px-3 text-[13px]", focus ? "border-[color:var(--i-accent)] ring-4 ring-[color:color-mix(in_srgb,var(--i-accent)_18%,transparent)]" : "border-black/10")}>
        {Icon && <Icon className="h-4 w-4 opacity-50" />}
        {value ? <span>{value}</span> : <span className="opacity-40">{placeholder}</span>}
        {focus && <span className="ix-caret ml-[-4px] h-4 w-px bg-current" />}
      </span>
    </label>
  );
}

export function Select({ label, value }: { label?: string; value: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] opacity-60">{label}</span>}
      <span className="flex h-10 items-center justify-between rounded-[var(--m-r,10px)] border border-black/10 bg-white/70 px-3 text-[13px]">
        {value} <ChevronDown className="h-4 w-4 opacity-50" />
      </span>
    </label>
  );
}

export function Btn({ children, solid = true, className, style }: { children: ReactNode; solid?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--m-btn,999px)] px-5 text-[13px] font-semibold",
        solid ? "bg-[var(--i-accent)] text-[color:var(--i-accent-fg)] shadow-[0_10px_24px_-12px_var(--i-accent)]" : "border border-black/15",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  );
}

export function Chip({ children, on, className }: { children: ReactNode; on?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium", on ? "border-[color:var(--i-accent)] bg-[color:color-mix(in_srgb,var(--i-accent)_12%,transparent)] text-[color:var(--i-accent)]" : "border-black/10", className)}>
      {children}
    </span>
  );
}

export function Avatar({ initials, hue = 170, size = 44 }: { initials: string; hue?: number; size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, hsl(${hue} 55% 55%), hsl(${hue + 30} 60% 38%))` }}>
      {initials}
    </span>
  );
}

export function Toggle({ on }: { on?: boolean }) {
  return (
    <span className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-[var(--i-accent)]" : "bg-black/15")}>
      <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
    </span>
  );
}

export const Tick = ({ className }: { className?: string }) => (
  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--i-accent)] text-[color:var(--i-accent-fg)]", className)}>
    <Check className="h-3 w-3" strokeWidth={3} />
  </span>
);

/** A click ripple at a point (as % of the preview), after `delay` seconds. */
export function Click({ at, delay }: { at: [number, number]; delay: number }) {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute z-20 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--i-accent)]"
      style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
      initial={{ opacity: 0, scale: 0.3 }}
      animate={{ opacity: [0, 0.45, 0], scale: [0.3, 1.6, 2] }}
      transition={{ duration: 0.7, delay }}
    />
  );
}

/** A demo cursor that glides between points (as % of the preview). */
export function Cursor({ path, duration = 4, delay = 0.4, dark }: { path: [number, number][]; duration?: number; delay?: number; dark?: boolean }) {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 24 24"
      className="pointer-events-none absolute z-30 h-6 w-6 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]"
      initial={{ left: `${path[0][0]}%`, top: `${path[0][1]}%` }}
      animate={{ left: path.map((p) => `${p[0]}%`), top: path.map((p) => `${p[1]}%`) }}
      transition={{ duration, delay, ease: [0.65, 0, 0.35, 1], times: path.map((_, i) => i / (path.length - 1)) }}
    >
      <path d="M4 2l15 10.5-6.5 1.2 3.8 7.3-2.6 1.3-3.8-7.4L4 19.8z" fill={dark ? "#fff" : "#111"} stroke={dark ? "#111" : "#fff"} strokeWidth="1.3" strokeLinejoin="round" />
    </motion.svg>
  );
}

// ── Pointer parallax for layered hero compositions ──────────────────────────────────────────────
const ParallaxCtx = createContext<{ x: MotionValue<number>; y: MotionValue<number> } | null>(null);

export function Parallax({ children, className }: { children: ReactNode; className?: string }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 60, damping: 18 });
  const y = useSpring(my, { stiffness: 60, damping: 18 });
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <ParallaxCtx.Provider value={{ x, y }}>
      <div
        className={className}
        onMouseMove={onMove}
        onMouseLeave={() => {
          mx.set(0);
          my.set(0);
        }}
      >
        {children}
      </div>
    </ParallaxCtx.Provider>
  );
}

/** A layer that drifts with the pointer; higher depth moves more. */
export function Layer({ depth = 10, className, style, children, delay = 0 }: { depth?: number; className?: string; style?: CSSProperties; children: ReactNode; delay?: number }) {
  const ctx = useContext(ParallaxCtx);
  const zero = useMotionValue(0);
  const tx = useTransform(ctx?.x ?? zero, (v) => v * depth * 2);
  const ty = useTransform(ctx?.y ?? zero, (v) => v * depth * 2);
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }} className={className} style={style}>
      <motion.div style={{ x: tx, y: ty }}>{children}</motion.div>
    </motion.div>
  );
}
