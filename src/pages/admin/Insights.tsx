import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertOctagon, Check, ChevronDown, CircleDot, ExternalLink, Lightbulb, ListChecks, PlayCircle, RotateCcw, Search, Sparkles, Trophy, X } from "lucide-react";
import { useGoogleStatus, useInsights, useUpdateInsight, type Insight } from "@/lib/search-intel/client";
import { healthScore } from "@/lib/search-intel/engine";
import { Empty, IntelHeader, NeedsConnection, Pill, SEVERITY, SOURCE_LABEL, Spinner, Tabs } from "@/components/admin/intel/ui";
import { siteConfig } from "@/lib/seo-config";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

type View = "todo" | "problem" | "opportunity" | "win" | "done" | "archived";
const WEIGHT: Record<string, number> = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
const IMPACT_UNIT: Record<string, string> = { "no-conversions": "leads/mo", "not-found": "views/mo", "low-engagement": "engaged visits", "sudden-drop": "clicks/wk" };
const isOpen = (i: Insight) => i.status === "open" || i.status === "in_progress";

const METRIC_LABEL: Record<string, string> = {
  impressions: "Impressions",
  clicks: "Clicks",
  prevClicks: "Clicks before",
  ctr: "CTR",
  position: "Position",
  prevPosition: "Position before",
  sessions: "Visits",
  prevSessions: "Visits before",
  engagementRate: "Engaged",
  siteRate: "Site average",
  keyEvents: "Leads",
  views: "Views",
  events: "Events",
  change: "Change",
  last7: "Last 7 days",
  prev7: "Previous 7 days",
  mobilePosition: "Mobile position",
  desktopPosition: "Desktop position",
  mobileCtr: "Mobile CTR",
  desktopCtr: "Desktop CTR",
  mobile: "Mobile engaged",
  desktop: "Desktop engaged",
  performance: "Speed score",
  lcp: "LCP",
  inp: "INP",
  cls: "CLS",
  tbt: "Blocking time",
  count: "Pages affected",
  errors: "Errors",
  warnings: "Warnings",
  submitted: "URLs submitted",
};
function fmtMetric(k: string, v: number | string | null) {
  if (v == null) return "—";
  if (typeof v === "string") return v;
  if (/ctr|rate|change|^mobile$|^desktop$/i.test(k)) return `${(v * 100).toFixed(1)}%`;
  if (/position/i.test(k)) return v.toFixed(1);
  if (k === "performance") return `${Math.round(v * 100)}/100`;
  if (k === "lcp" || k === "tbt") return v >= 1000 ? `${(v / 1000).toFixed(1)}s` : `${Math.round(v)}ms`;
  if (k === "inp") return `${Math.round(v)}ms`;
  if (k === "cls") return v.toFixed(2);
  return Math.round(v).toLocaleString();
}
const absolute = (p: string) => (/^https?:/.test(p) ? p : `${siteConfig.url}${p.startsWith("/") ? "" : "/"}${p}`);
const shortPath = (p: string) => {
  try {
    return new URL(absolute(p)).pathname;
  } catch {
    return p;
  }
};

function ScoreRing({ score }: { score: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const tone = score >= 85 ? "#10b981" : score >= 65 ? "#f59e0b" : "#e11d48";
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="7" />
        <motion.circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="7"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-semibold tabular-nums text-foreground">{score}</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">of 100</span>
      </span>
    </div>
  );
}

function InsightCard({ item, site, open, onToggle }: { item: Insight; site: string | null; open: boolean; onToggle: () => void }) {
  const update = useUpdateInsight();
  const [notes, setNotes] = useState(item.notes ?? "");
  const s = SEVERITY[item.severity] ?? SEVERITY.low;
  const metrics = (item.metrics ?? {}) as Record<string, number | string | null>;
  const pages = typeof metrics.pages === "string" ? metrics.pages.split("\n").filter(Boolean) : [];
  const fix = (Array.isArray(item.fix) ? item.fix : []) as string[];
  const CatIcon = item.category === "problem" ? AlertOctagon : item.category === "win" ? Trophy : Lightbulb;
  const set = (status: Insight["status"]) => update.mutate({ id: item.id, status });

  return (
    <li className={cn("border border-border bg-background transition-colors", open && "border-foreground/40", !isOpen(item) && "opacity-80")}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left sm:items-center">
        <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full sm:mt-0", s.dot)} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug text-foreground">{item.title}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Pill className={s.tone}>
              <CatIcon className="h-3 w-3" /> {item.category === "win" ? "Win" : s.label}
            </Pill>
            <Pill className="border-border text-muted-foreground">{SOURCE_LABEL[item.source] ?? item.source}</Pill>
            {item.status === "in_progress" && <Pill className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300">In progress</Pill>}
            {item.status === "done" && <Pill className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Done</Pill>}
            {item.status === "resolved" && <Pill className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Resolved automatically</Pill>}
            {item.status === "done" && item.active && <Pill className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">Still detected</Pill>}
            {item.page && pages.length === 0 && <span className="max-w-[220px] truncate text-xs text-muted-foreground">{shortPath(item.page)}</span>}
          </span>
        </span>
        {item.impact != null && Number(item.impact) >= (item.kind === "no-conversions" ? 0.1 : 1) && item.category !== "win" && (
          <span className="hidden shrink-0 text-right sm:block">
            <span className="block font-display text-lg font-semibold tabular-nums text-foreground">
              +{item.kind === "no-conversions" ? Number(item.impact).toFixed(1) : Math.round(Number(item.impact)).toLocaleString()}
            </span>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">{IMPACT_UNIT[item.kind] ?? (item.source === "ga4" ? "visits/mo" : "clicks/mo")}</span>
          </span>
        )}
        <ChevronDown className={cn("mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform sm:mt-0", open && "rotate-180")} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
            <div className="space-y-5 border-t border-border px-4 pb-4 pt-4 sm:pl-[2.4rem]">
              {item.detail && <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>}

              {Object.keys(metrics).filter((k) => k !== "pages").length > 0 && (
                <dl className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
                  {Object.entries(metrics)
                    .filter(([k]) => k !== "pages")
                    .slice(0, 8)
                    .map(([k, v]) => (
                      <div key={k} className="bg-background px-3 py-2">
                        <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{METRIC_LABEL[k] ?? k}</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums text-foreground">{fmtMetric(k, v)}</dd>
                      </div>
                    ))}
                </dl>
              )}

              {pages.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Affected ({pages.length})</p>
                  <ul className="max-h-56 space-y-1 overflow-y-auto border border-border p-2 text-xs">
                    {pages.map((p) => (
                      <li key={p} className="break-all font-mono text-foreground">
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {fix.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <ListChecks className="h-3.5 w-3.5" /> How to fix
                  </p>
                  <ol className="space-y-2">
                    {fix.map((f, i) => (
                      <li key={i} className="flex gap-3 text-sm text-foreground">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-secondary text-[11px] font-bold">{i + 1}</span>
                        <span className="leading-relaxed">{f}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {item.page && !item.page.includes(" ") && (
                  <a href={absolute(item.page)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                    Open page <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {item.query && (
                  <a href={`https://www.google.com/search?q=${encodeURIComponent(item.query)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                    See the Google results <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {site && item.page && !item.page.includes(" ") && (
                  <a
                    href={`https://search.google.com/search-console/inspect?resource_id=${encodeURIComponent(site)}&id=${encodeURIComponent(absolute(item.page))}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    Inspect in Search Console <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={() => notes !== (item.notes ?? "") && update.mutate({ id: item.id, notes })}
                rows={2}
                placeholder="Notes (what you changed, when, who's on it)…"
                className="w-full resize-y border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground"
              />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  First seen {timeAgo(item.first_seen_at)} · last detected {timeAgo(item.last_seen_at)}
                </p>
                <div className="grid grid-cols-3 gap-2 sm:flex">
                  {isOpen(item) ? (
                    <>
                      {item.status === "open" && item.category !== "win" && (
                        <button type="button" onClick={() => set("in_progress")} className="inline-flex h-9 items-center justify-center gap-1.5 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
                          <PlayCircle className="h-4 w-4" /> Start
                        </button>
                      )}
                      <button type="button" onClick={() => set("done")} className="inline-flex h-9 items-center justify-center gap-1.5 bg-foreground px-3 text-sm font-semibold text-background">
                        <Check className="h-4 w-4" /> {item.category === "win" ? "Got it" : "Done"}
                      </button>
                      <button type="button" onClick={() => set("dismissed")} className="inline-flex h-9 items-center justify-center gap-1.5 border border-border px-3 text-sm font-medium text-muted-foreground hover:text-foreground">
                        <X className="h-4 w-4" /> Dismiss
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => set("open")} className="col-span-3 inline-flex h-9 items-center justify-center gap-1.5 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
                      <RotateCcw className="h-4 w-4" /> Reopen
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function AdminInsights() {
  const { data: status, error: statusError } = useGoogleStatus();
  const { data: items = [], isLoading } = useInsights();
  const [view, setView] = useState<View>("todo");
  const [source, setSource] = useState<string>("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const s = useMemo(() => {
    const open = items.filter(isOpen);
    const monthAgo = Date.now() - 30 * 86_400_000;
    return {
      open,
      score: healthScore(open.filter((i) => i.active)),
      critical: open.filter((i) => i.category === "problem" && (i.severity === "critical" || i.severity === "high")).length,
      problems: open.filter((i) => i.category === "problem").length,
      opportunities: open.filter((i) => i.category === "opportunity").length,
      upside: Math.round(open.filter((i) => i.category === "opportunity" && i.source === "gsc").reduce((n, i) => n + Number(i.impact ?? 0), 0)),
      wins: items.filter((i) => i.category === "win" && i.active).length,
      fixed: items.filter((i) => (i.status === "done" || i.status === "resolved") && i.resolved_at && new Date(i.resolved_at).getTime() > monthAgo).length,
    };
  }, [items]);

  const list = useMemo(() => {
    const inView = (i: Insight) => {
      switch (view) {
        case "todo":
          return isOpen(i) && i.category !== "win";
        case "problem":
        case "opportunity":
          return isOpen(i) && i.category === view;
        case "win":
          return i.category === "win" && i.status !== "dismissed" && i.active;
        case "done":
          return i.status === "done";
        case "archived":
          return i.status === "dismissed" || i.status === "resolved";
      }
    };
    return items
      .filter(inView)
      .filter((i) => source === "all" || i.source === source)
      .filter((i) => !q || `${i.title} ${i.page ?? ""} ${i.query ?? ""}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (b.status === "in_progress" ? 1 : 0) - (a.status === "in_progress" ? 1 : 0) || WEIGHT[b.severity] - WEIGHT[a.severity] || Number(b.impact ?? 0) - Number(a.impact ?? 0));
  }, [items, view, source, q]);

  const sources = useMemo(() => [...new Set(items.map((i) => i.source))], [items]);
  const count = (v: View) =>
    items.filter((i) =>
      v === "todo" ? isOpen(i) && i.category !== "win" : v === "win" ? i.category === "win" && i.status !== "dismissed" && i.active : v === "done" ? i.status === "done" : v === "archived" ? i.status === "dismissed" || i.status === "resolved" : isOpen(i) && i.category === v,
    ).length;

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <IntelHeader title="Insights" sub="Every problem, opportunity and win found in your Google data and site checks, ranked by impact." />

      {!items.length && <NeedsConnection status={status} error={statusError} what="your insights" />}

      {items.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)]">
          <div className="flex items-center gap-5 border border-border bg-background p-5">
            <ScoreRing score={s.score} />
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold text-foreground">{s.score >= 85 ? "In great shape" : s.score >= 65 ? "Healthy, with work to do" : "Needs attention"}</p>
              <p className="mt-1 text-sm text-muted-foreground">Health score from open problems, weighted by severity.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: AlertOctagon, label: "Urgent problems", value: s.critical, tone: s.critical ? "text-rose-600 dark:text-rose-400" : "text-foreground", to: "problem" as View },
              { icon: Lightbulb, label: "Opportunities", value: s.opportunities, sub: s.upside ? `≈ +${s.upside.toLocaleString()} clicks/mo` : undefined, to: "opportunity" as View },
              { icon: Trophy, label: "Wins", value: s.wins, to: "win" as View },
              { icon: Sparkles, label: "Fixed in 30 days", value: s.fixed, to: "done" as View },
            ].map((k) => (
              <button key={k.label} type="button" onClick={() => setView(k.to)} className="min-w-0 border border-border bg-background p-4 text-left transition-colors hover:border-foreground">
                <k.icon className="h-4 w-4 text-muted-foreground" />
                <p className={cn("mt-2 font-display text-2xl font-semibold tabular-nums", k.tone ?? "text-foreground")}>{k.value}</p>
                <p className="truncate text-xs text-muted-foreground">{k.label}</p>
                {k.sub && <p className="mt-0.5 truncate text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">{k.sub}</p>}
              </button>
            ))}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-3">
          <Tabs
            value={view}
            onChange={(v) => {
              setView(v);
              setOpenId(null);
            }}
            options={[
              { id: "todo", label: "To do", count: count("todo") },
              { id: "problem", label: "Problems", count: count("problem") },
              { id: "opportunity", label: "Opportunities", count: count("opportunity") },
              { id: "win", label: "Wins", count: count("win") },
              { id: "done", label: "Done", count: count("done") },
              { id: "archived", label: "Resolved & dismissed", count: count("archived") },
            ]}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 border border-border bg-background px-3 text-sm focus-within:border-foreground">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search insights, pages, keywords…" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
            </label>
            <select value={source} onChange={(e) => setSource(e.target.value)} className="h-9 border border-border bg-background px-3 text-sm text-foreground">
              <option value="all">All sources</option>
              {sources.map((x) => (
                <option key={x} value={x}>
                  {SOURCE_LABEL[x] ?? x}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {items.length > 0 &&
        (list.length ? (
          <ul className="space-y-2">
            {list.map((i) => (
              <InsightCard key={i.id} item={i} site={status?.gscSite ?? null} open={openId === i.id} onToggle={() => setOpenId((o) => (o === i.id ? null : i.id))} />
            ))}
          </ul>
        ) : (
          <section className="border border-border bg-background">
            <Empty icon={CircleDot} title={view === "todo" ? "Nothing to do right now" : "Nothing here"}>
              {view === "todo" ? "New findings appear after each sync and site check." : "Try another tab or source."}
            </Empty>
          </section>
        ))}

      <p className="text-xs text-muted-foreground">
        Sources: Search Console and Analytics sync every morning. Run the <Link to="/admin/site-health" className="font-medium text-primary hover:underline">site audit, speed and indexing checks</Link> any time; findings that disappear are resolved automatically.
      </p>
    </div>
  );
}
