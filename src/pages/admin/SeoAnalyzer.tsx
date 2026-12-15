// /admin/seo-analyzer: audit any website with Firecrawl (crawl + render), Google PageSpeed and a
// search snapshot, then score it across indexing, on-page, content, links, schema, speed, AI search
// readiness, images, trust and social. Finished reports are saved for later.
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, CircleSlash, Clock, Loader2, Radar, Search, Trash2 } from "lucide-react";
import { FirecrawlKeyPanel, FirecrawlMark } from "@/components/admin/FirecrawlKeyPanel";
import { ReportView } from "@/components/admin/seo/ReportView";
import { PublicToolPanel } from "@/components/admin/seo/PublicToolPanel";
import { Notice, Panel, Spinner } from "@/components/admin/intel/ui";
import { adminTransport, deleteAudit, loadAudit, runAudit, saveAudit, useAuditHistory, useFirecrawlStatus } from "@/lib/seo-analyzer/api";
import type { AuditStep, Report } from "@/lib/seo-analyzer/types";
import { siteConfig } from "@/lib/seo-config";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

const SIZES = [
  { pages: 10, label: "Quick", note: "10 pages" },
  { pages: 25, label: "Standard", note: "25 pages" },
  { pages: 50, label: "Deep", note: "50 pages" },
];

function StepIcon({ state }: { state: AuditStep["state"] }) {
  if (state === "running") return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
  if (state === "done") return <Check className="h-4 w-4 text-emerald-500" />;
  if (state === "error") return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  if (state === "skipped") return <CircleSlash className="h-4 w-4 text-muted-foreground/60" />;
  return <Clock className="h-4 w-4 text-muted-foreground/60" />;
}

function scoreTone(s: number) {
  return s >= 90 ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : s >= 70 ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300";
}

export function AdminSeoAnalyzer() {
  const { data: status, isLoading } = useFirecrawlStatus();
  const history = useAuditHistory();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [url, setUrl] = useState("");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [size, setSize] = useState(25);
  const [steps, setSteps] = useState<AuditStep[] | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // Open a saved report from ?audit=<id> (skipped when that report is already on screen)
  const auditId = params.get("audit");
  const shownId = useRef<string | null>(null);
  useEffect(() => {
    if (!auditId || shownId.current === auditId) return;
    let live = true;
    setLoadingId(auditId);
    setError(null);
    loadAudit(auditId)
      .then((r) => {
        if (!live) return;
        shownId.current = auditId;
        setReport(r);
      })
      .catch((e) => live && setError((e as Error).message))
      .finally(() => live && setLoadingId(null));
    return () => {
      live = false;
    };
  }, [auditId]);

  const [filter, setFilter] = useState<"all" | "leads" | "public" | "admin">("all");
  const rows = (history.data ?? []).filter((a) => (filter === "all" ? true : filter === "leads" ? !!a.lead_email : a.source === filter));
  const credits = status?.credits?.remaining;
  const estimate = size + 1 + (keyword.trim() ? 5 : 0);

  async function start(e?: React.FormEvent) {
    e?.preventDefault();
    if (!url.trim() || running) return;
    setError(null);
    setReport(null);
    setRunning(true);
    setParams({});
    abort.current = new AbortController();
    try {
      const r = await runAudit({ url, keyword, location, maxPages: size }, setSteps, adminTransport, { signal: abort.current.signal });
      setReport(r);
      try {
        const id = await saveAudit(r);
        shownId.current = id;
        setParams({ audit: id }, { replace: true });
        qc.invalidateQueries({ queryKey: ["seo-audits"] });
        qc.invalidateQueries({ queryKey: ["firecrawl", "status"] });
      } catch (err) {
        setError(`The report is ready but couldn't be saved: ${(err as Error).message}`);
      }
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRunning(false);
      abort.current = null;
    }
  }

  if (isLoading) return <Spinner />;

  return (
    <div ref={top} className="scroll-mt-24 space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-display text-2xl font-semibold text-foreground">SEO analyzer</p>
          <p className="mt-1 text-sm text-muted-foreground">Audit any website: crawling, on-page SEO, content, links, structured data, speed, AI-search readiness and competitors.</p>
        </div>
        {status?.configured && (
          <span className="inline-flex items-center gap-2 self-start border border-border px-3 py-1.5 text-xs text-muted-foreground sm:self-auto">
            <FirecrawlMark className="h-4 w-4" /> {credits != null ? `${credits.toLocaleString()} Firecrawl credits left` : "Firecrawl connected"}
          </span>
        )}
      </div>

      {!status?.configured ? (
        <FirecrawlKeyPanel />
      ) : report && !running ? (
        <>
          {error && <Notice tone="warn">{error}</Notice>}
          <ReportView
            report={report}
            onNew={() => {
              shownId.current = null;
              setReport(null);
              setSteps(null);
              setParams({});
              setUrl(report.url);
              setKeyword(report.keyword ?? "");
            }}
          />
        </>
      ) : loadingId ? (
        <Spinner />
      ) : (
        <>
          <Panel title="Run an audit" sub="Enter any public website. Firecrawl renders each page like a real browser; we check it against 60+ ranking factors.">
            <form onSubmit={start} className="space-y-4">
              <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
                <label className="block min-w-0">
                  <span className="text-xs font-semibold text-foreground">Website</span>
                  <input value={url} onChange={(e) => setUrl(e.target.value)} disabled={running} required inputMode="url" autoComplete="url" placeholder="example.com or https://example.com/page" className="mt-1 h-11 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-foreground disabled:opacity-60" />
                </label>
                <label className="block min-w-0">
                  <span className="text-xs font-semibold text-foreground">Target keyword <span className="font-normal text-muted-foreground">(optional)</span></span>
                  <input value={keyword} onChange={(e) => setKeyword(e.target.value)} disabled={running} placeholder="e.g. web design houston" className="mt-1 h-11 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-foreground disabled:opacity-60" />
                </label>
                <label className="block min-w-0">
                  <span className="text-xs font-semibold text-foreground">Search location <span className="font-normal text-muted-foreground">(optional)</span></span>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} disabled={running || !keyword.trim()} placeholder="e.g. Houston, Texas" className="mt-1 h-11 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-foreground disabled:opacity-60" />
                </label>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Audit size">
                  {SIZES.map((s) => (
                    <button key={s.pages} type="button" role="radio" aria-checked={size === s.pages} disabled={running} onClick={() => setSize(s.pages)} className={cn("inline-flex h-10 items-center gap-1.5 border px-3 text-sm", size === s.pages ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:bg-secondary")}>
                      <span className="font-semibold">{s.label}</span> <span className="opacity-70">{s.note}</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className={cn("text-xs", credits != null && credits < estimate ? "text-rose-600" : "text-muted-foreground")}>≈ {estimate} credits{credits != null ? ` of ${credits.toLocaleString()} left` : ""}</span>
                  {running ? (
                    <button type="button" onClick={() => abort.current?.abort()} className="inline-flex h-11 items-center justify-center gap-2 border border-border px-6 text-sm font-semibold text-foreground">
                      Cancel
                    </button>
                  ) : (
                    <button type="submit" disabled={!url.trim()} className="inline-flex h-11 items-center justify-center gap-2 bg-foreground px-6 text-sm font-semibold text-background disabled:opacity-50">
                      <Radar className="h-4 w-4" /> Run audit
                    </button>
                  )}
                </div>
              </div>
              {!running && !url && (
                <p className="text-xs text-muted-foreground">
                  Try it on your own site:{" "}
                  <button type="button" onClick={() => (setUrl(siteConfig.url), setKeyword("web design houston"), setLocation("Houston, Texas"))} className="font-semibold text-primary">
                    {siteConfig.url.replace(/^https:\/\//, "")} · "web design houston"
                  </button>
                </p>
              )}
            </form>
          </Panel>

          {error && <Notice tone="error">{error}</Notice>}

          {steps && (
            <Panel title={running ? "Auditing…" : "Audit stopped"} sub={running ? "This usually takes 30–90 seconds. You can keep this tab open in the background." : undefined}>
              <ol className="space-y-3">
                {steps.map((s) => (
                  <li key={s.id} className="flex items-start gap-3">
                    <span className="mt-0.5">
                      <StepIcon state={s.state} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm", s.state === "pending" || s.state === "skipped" ? "text-muted-foreground" : "font-medium text-foreground")}>{s.label}</p>
                      {s.note && <p className="text-xs text-muted-foreground">{s.note}</p>}
                      {s.id === "scrape" && s.state === "running" && (
                        <div className="mt-2 h-1.5 bg-secondary">
                          <div className="h-1.5 bg-primary transition-[width] duration-500" style={{ width: `${Math.max(4, (s.progress ?? 0) * 100)}%` }} />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
          )}

          <PublicToolPanel />

          <Panel
            title="Past audits"
            sub="Your audits and every visitor audit from /seo-audit. Visitors who unlocked their report show their contact details."
            action={
              <div className="flex gap-1" role="tablist">
                {(["all", "leads", "public", "admin"] as const).map((f) => (
                  <button key={f} type="button" onClick={() => setFilter(f)} className={cn("h-8 border px-2.5 text-xs font-semibold", filter === f ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground")}>
                    {f === "all" ? "All" : f === "leads" ? "Leads" : f === "public" ? "Visitors" : "Mine"}
                  </button>
                ))}
              </div>
            }
          >
            {history.isLoading ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading…
              </p>
            ) : history.error ? (
              <Notice tone="warn">{(history.error as Error).message}</Notice>
            ) : !rows.length ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Search className="h-4 w-4" /> {history.data?.length ? "Nothing matches this filter yet." : "No audits yet. Run your first one above."}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {rows.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-2.5">
                    <span className={cn("inline-flex h-9 w-11 shrink-0 items-center justify-center border font-display text-sm font-semibold tabular-nums", scoreTone(a.score))}>{a.score}</span>
                    <button type="button" disabled={a.status === "failed"} onClick={() => setParams({ audit: a.id })} className="min-w-0 flex-1 text-left disabled:cursor-default">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-semibold text-foreground hover:text-primary">{a.domain}</span>
                        {a.source === "public" && <span className="shrink-0 border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Visitor</span>}
                        {a.status === "failed" && <span className="shrink-0 text-[11px] font-semibold text-amber-600">didn't finish</span>}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {timeAgo(a.created_at)} · {a.pages} pages · {a.issues} issues{a.keyword ? ` · "${a.keyword}"` : ""}
                      </span>
                      {a.lead_email && (
                        <span className="mt-0.5 block truncate text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Lead: {a.lead_name} · {a.lead_email}
                          {a.lead_phone ? ` · ${a.lead_phone}` : ""}
                          {a.lead_company ? ` · ${a.lead_company}` : ""}
                        </span>
                      )}
                      {a.requests && a.requests.length > 0 && (
                        <span className="mt-1 flex flex-wrap gap-1">
                          {a.requests.map((r) => (
                            <span key={r.kind} className={cn("border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", r.kind === "recheck" && r.due && new Date(r.due) <= new Date() ? "border-amber-500/50 bg-amber-500/10 text-amber-700" : "border-primary/40 bg-primary/5 text-primary")}>
                              {r.kind === "video" ? "Wants video walkthrough" : r.kind === "quote" ? "Wants a quote" : `Re-check ${r.due ? new Date(r.due).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}`}
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete audit of ${a.domain}`}
                      onClick={async () => {
                        if (!confirm(`Delete this audit of ${a.domain}?`)) return;
                        await deleteAudit(a.id).catch((e) => setError((e as Error).message));
                        qc.invalidateQueries({ queryKey: ["seo-audits"] });
                      }}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-muted-foreground hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
