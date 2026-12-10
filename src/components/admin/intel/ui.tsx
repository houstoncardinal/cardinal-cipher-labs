// Shared building blocks for the /admin search & analytics pages.
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, ArrowDown, ArrowUp, ChevronDown, Loader2, Plug, RefreshCw, Search } from "lucide-react";
import { googleApi, useGoogleStatus, useSync, type GoogleStatus } from "@/lib/search-intel/client";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

export function Panel({ title, sub, action, children, className, bodyClass }: { title: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={cn("min-w-0 border border-border bg-background", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-foreground">{title}</h2>
          {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
        </div>
        {action}
      </header>
      <div className={cn("p-4 sm:p-5", bodyClass)}>{children}</div>
    </section>
  );
}

/** Change badge. `invert` for metrics where lower is better (position). */
export function Delta({ cur, prev, invert, format = "pct", className }: { cur: number; prev?: number | null; invert?: boolean; format?: "pct" | "abs" | "pos"; className?: string }) {
  if (prev == null || (!prev && !cur)) return null;
  const diff = cur - prev;
  if (Math.abs(diff) < 1e-9) return <span className={cn("text-[11px] font-semibold text-muted-foreground", className)}>±0</span>;
  const good = invert ? diff < 0 : diff > 0;
  const label = format === "pct" ? (prev ? `${Math.abs((diff / prev) * 100).toFixed(Math.abs(diff / prev) < 0.1 ? 1 : 0)}%` : "new") : format === "pos" ? Math.abs(diff).toFixed(1) : Math.abs(Math.round(diff)).toLocaleString();
  const Icon = good ? ArrowUp : ArrowDown; // for position (invert), moving up the rankings shows as up
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums", good ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400", className)}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

export function Kpi({ label, value, cur, prev, invert, format, hint }: { label: string; value: ReactNode; cur?: number; prev?: number; invert?: boolean; format?: "pct" | "abs" | "pos"; hint?: string }) {
  return (
    <div className="min-w-0 border border-border bg-background p-4">
      <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      <div className="mt-1 flex items-center gap-2">
        {cur != null && <Delta cur={cur} prev={prev} invert={invert} format={format} />}
        {hint && <span className="truncate text-[11px] text-muted-foreground">{hint}</span>}
      </div>
    </div>
  );
}

export const SEVERITY: Record<string, { label: string; tone: string; dot: string }> = {
  critical: { label: "Critical", tone: "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300", dot: "bg-rose-500" },
  high: { label: "High", tone: "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-300", dot: "bg-orange-500" },
  medium: { label: "Medium", tone: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300", dot: "bg-amber-500" },
  low: { label: "Low", tone: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300", dot: "bg-sky-500" },
  info: { label: "Info", tone: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500" },
};
export const SOURCE_LABEL: Record<string, string> = { gsc: "Search Console", ga4: "Analytics", crawl: "Site audit", pagespeed: "Speed", inspection: "Indexing" };

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-semibold", className)}>{children}</span>;
}

export function Empty({ icon: Icon = Search, title, children }: { icon?: typeof Search; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center border border-border bg-secondary">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </span>
      <p className="mt-3 font-display text-base font-semibold text-foreground">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function Notice({ tone = "warn", children }: { tone?: "warn" | "info" | "error"; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 border-l-2 px-4 py-3 text-sm text-foreground",
        tone === "error" && "border-rose-500 bg-rose-500/5",
        tone === "warn" && "border-amber-500 bg-amber-500/5",
        tone === "info" && "border-primary bg-primary/5",
      )}
    >
      <AlertTriangle className={cn("mt-0.5 h-4 w-4 shrink-0", tone === "error" ? "text-rose-500" : tone === "warn" ? "text-amber-500" : "text-primary")} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Header row used by every intelligence page: subtitle, last sync and Sync now. */
export function IntelHeader({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  const { data: status } = useGoogleStatus();
  const sync = useSync();
  return (
    <div className="space-y-3">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="font-display text-2xl font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {children}
          {status?.connected && (
            <>
              {status.lastSyncAt && <span className="text-xs text-muted-foreground">Synced {timeAgo(status.lastSyncAt)}</span>}
              <button
                type="button"
                onClick={() => sync.mutate()}
                disabled={sync.isPending}
                className="inline-flex h-9 items-center gap-2 bg-foreground px-4 text-sm font-semibold text-background disabled:opacity-70"
              >
                <RefreshCw className={cn("h-4 w-4", sync.isPending && "animate-spin")} />
                {sync.isPending ? "Syncing…" : "Sync now"}
              </button>
            </>
          )}
        </div>
      </div>
      {sync.data?.errors.length ? (
        <Notice tone="error">
          {sync.data.errors.map((e) => (
            <p key={e}>{e}</p>
          ))}
        </Notice>
      ) : null}
      {sync.error && <Notice tone="error">{(sync.error as Error).message}</Notice>}
    </div>
  );
}

/** Shown when Google isn't connected yet: one click to connect (or to the 2-minute setup). */
export function NeedsConnection({ status, error, what }: { status?: GoogleStatus; error?: unknown; what: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  if (status?.connected) return null;
  const connect = async () => {
    setBusy(true);
    setFailed(null);
    try {
      const { url } = await googleApi<{ url: string }>("connect");
      window.location.assign(url);
    } catch (e) {
      setFailed((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section className="border border-border bg-background">
      <Empty icon={Plug} title={error ? "Google data isn't available here" : `Connect Google to see ${what}`}>
        <p>{error ? (error as Error).message : "Sign in with Google once and this fills in automatically, then refreshes every morning."}</p>
        {!error && status?.configured && (
          <button type="button" onClick={connect} disabled={busy} className="mx-auto mt-4 flex h-11 w-fit items-center gap-2.5 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-70">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plug className="h-4 w-4" />} Connect Google
          </button>
        )}
        {!error && status && !status.configured && (
          <Link to="/admin/connections" className="mx-auto mt-4 flex h-11 w-fit items-center gap-2 bg-foreground px-5 text-sm font-semibold text-background">
            <Plug className="h-4 w-4" /> Set up Google (2 minutes)
          </Link>
        )}
        {failed && <p className="mt-3 text-xs text-rose-600">{failed}</p>}
      </Empty>
    </section>
  );
}

export const Spinner = ({ label = "Loading…" }: { label?: string }) => (
  <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
    <Loader2 className="h-4 w-4 animate-spin" /> {label}
  </div>
);

// ── Charts ───────────────────────────────────────────────────────────────────────────────────────
const axis = { fontSize: 11, fill: "hsl(var(--muted-foreground))" };
const shortDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export type Series = { key: string; label: string; format?: (n: number) => string; invert?: boolean };

export function TrendChart({ data, series, height = 260 }: { data: Record<string, number | string>[]; series: Series[]; height?: number }) {
  const [active, setActive] = useState(series[0].key);
  const s = series.find((x) => x.key === active) ?? series[0];
  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {series.map((x) => (
          <button
            key={x.key}
            type="button"
            onClick={() => setActive(x.key)}
            className={cn("h-8 border px-3 text-xs font-semibold transition-colors", active === x.key ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground")}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="date" tickFormatter={shortDate} tick={axis} tickLine={false} axisLine={false} minTickGap={28} />
            <YAxis tick={axis} tickLine={false} axisLine={false} width={48} reversed={s.invert} tickFormatter={(v) => (s.format ? s.format(v) : Number(v).toLocaleString())} domain={s.invert ? [1, "auto"] : [0, "auto"]} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: 0, fontSize: 12 }}
              labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
              labelFormatter={(d) => shortDate(String(d))}
              formatter={(v: number) => [s.format ? s.format(v) : Number(v).toLocaleString(), s.label]}
            />
            <Area type="monotone" dataKey={s.key} stroke="hsl(var(--primary))" strokeWidth={2} fill={`url(#fill-${s.key})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function Sparkline({ values, invert, className }: { values: number[]; invert?: boolean; className?: string }) {
  if (values.length < 2) return <span className={cn("block h-6 w-20", className)} />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => {
    const y = max === min ? 0.5 : (v - min) / (max - min);
    return `${(i / (values.length - 1)) * 100},${(invert ? y : 1 - y) * 24}`;
  });
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className={cn("h-6 w-20", className)} aria-hidden>
      <polyline points={pts.join(" ")} fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Bars({ rows, format = (n: number) => n.toLocaleString() }: { rows: { label: ReactNode; value: number; sub?: ReactNode }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-muted-foreground">No data yet.</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((r, i) => (
        <li key={i} className="text-sm">
          <div className="flex justify-between gap-3">
            <span className="min-w-0 truncate text-foreground">{r.label}</span>
            <span className="shrink-0 font-semibold tabular-nums text-foreground">
              {format(r.value)} {r.sub}
            </span>
          </div>
          <span className="mt-1 block h-1.5 bg-secondary">
            <span className="block h-full bg-primary" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// ── Table ────────────────────────────────────────────────────────────────────────────────────────
export type Column<T> = { key: string; label: string; value: (r: T) => number | string; render?: (r: T) => ReactNode; align?: "right"; className?: string; hideOnMobile?: boolean };

export function DataTable<T>({ rows, columns, initialSort, search, pageSize = 25, empty = "No rows." }: { rows: T[]; columns: Column<T>[]; initialSort?: { key: string; desc?: boolean }; search?: (r: T) => string; pageSize?: number; empty?: string }) {
  const [sort, setSort] = useState(initialSort ?? { key: columns[0].key, desc: true });
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort.key) ?? columns[0];
    const filtered = q && search ? rows.filter((r) => search(r).toLowerCase().includes(q.toLowerCase())) : rows;
    return [...filtered].sort((a, b) => {
      const x = col.value(a);
      const y = col.value(b);
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.desc ? -c : c;
    });
  }, [rows, columns, sort, q, search]);
  return (
    <div className="min-w-0">
      {search && (
        <label className="mb-3 flex h-9 items-center gap-2 border border-border px-3 text-sm focus-within:border-foreground">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
          {q && <span className="text-xs text-muted-foreground">{sorted.length}</span>}
        </label>
      )}
      <div className="-mx-4 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              {columns.map((c) => (
                <th key={c.key} className={cn("whitespace-nowrap px-4 py-2 font-semibold first:pl-4 sm:first:pl-0", c.align === "right" && "text-right", c.hideOnMobile && "hidden md:table-cell")}>
                  <button type="button" onClick={() => setSort((s) => ({ key: c.key, desc: s.key === c.key ? !s.desc : true }))} className={cn("inline-flex items-center gap-1 uppercase hover:text-foreground", sort.key === c.key && "text-foreground")}>
                    {c.label}
                    {sort.key === c.key && <ChevronDown className={cn("h-3 w-3 transition-transform", !sort.desc && "rotate-180")} />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, limit).map((r, i) => (
              <tr key={i} className="border-b border-border/60 last:border-0 hover:bg-secondary/50">
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-2.5 align-top first:pl-4 sm:first:pl-0", c.align === "right" && "text-right tabular-nums", c.hideOnMobile && "hidden md:table-cell", c.className)}>
                    {c.render ? c.render(r) : c.value(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!sorted.length && <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>}
      {sorted.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + pageSize * 2)} className="mt-3 h-9 w-full border border-border text-sm font-medium text-foreground hover:bg-secondary">
          Show more ({sorted.length - limit} left)
        </button>
      )}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { id: T; label: string; count?: number }[] }) {
  return (
    <div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={cn(
            "inline-flex h-9 shrink-0 items-center gap-1.5 border px-3 text-sm font-medium transition-colors",
            value === o.id ? "border-foreground bg-foreground text-background" : "border-border bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
          {o.count != null && <span className={cn("text-xs tabular-nums", value === o.id ? "text-background/70" : "text-muted-foreground")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
