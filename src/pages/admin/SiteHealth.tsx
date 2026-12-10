import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Activity, CheckCircle2, Gauge, Loader2, Play, ScanSearch, XCircle } from "lucide-react";
import { googleApi, saveCheck, useGoogleStatus, useSnapshot } from "@/lib/search-intel/client";
import { runCrawl, runSpeed, sitemapUrls } from "@/lib/search-intel/checks";
import { crawlInsights, inspectionInsights, pathOf, speedInsights } from "@/lib/search-intel/engine";
import type { CrawlSnapshot, Inspection, InspectionSnapshot, SpeedResult, SpeedSnapshot } from "@/lib/search-intel/types";
import { DataTable, Notice, Pill, SEVERITY, Tabs } from "@/components/admin/intel/ui";
import { siteConfig } from "@/lib/seo-config";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

type Progress = { done: number; total: number; label: string } | null;

function ToolCard({ icon: Icon, title, sub, last, running, progress, onRun, runLabel, disabled, children }: { icon: typeof Gauge; title: string; sub: string; last?: string | null; running: boolean; progress: Progress; onRun: () => void; runLabel: string; disabled?: ReactNode; children?: ReactNode }) {
  return (
    <section className="min-w-0 border border-border bg-background">
      <header className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-secondary">
            <Icon className="h-5 w-5 text-primary" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-foreground">{title}</h2>
            <p className="text-xs text-muted-foreground">
              {sub}
              {last && <> · last run {timeAgo(last)}</>}
            </p>
          </div>
        </div>
        {!disabled && (
          <button type="button" onClick={onRun} disabled={running} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-70">
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} {running ? "Running…" : runLabel}
          </button>
        )}
      </header>
      {running && progress && (
        <div className="border-b border-border px-4 py-3 sm:px-5">
          <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
            <span>{progress.label}</span>
            <span className="tabular-nums">
              {progress.done} / {progress.total}
            </span>
          </div>
          <div className="h-1.5 bg-secondary">
            <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
          </div>
        </div>
      )}
      <div className="p-4 sm:p-5">{disabled ?? children}</div>
    </section>
  );
}

// ── Site audit ───────────────────────────────────────────────────────────────────────────────────
function SiteAudit() {
  const qc = useQueryClient();
  const { data: last } = useSnapshot<CrawlSnapshot>("crawl");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<Progress>(null);
  const [error, setError] = useState<string | null>(null);
  const [fresh, setFresh] = useState<CrawlSnapshot | null>(null);
  const snap = fresh ?? last?.data ?? null;
  const findings = useMemo(() => (snap ? crawlInsights(snap) : []), [snap]);

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      const result = await runCrawl((done, total, label) => setProgress({ done, total, label }));
      setFresh(result);
      await saveCheck("crawl", result, crawlInsights(result));
      qc.invalidateQueries({ queryKey: ["seo"] });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  return (
    <ToolCard icon={ScanSearch} title="Site audit" sub="Crawls every page in your sitemap and checks titles, descriptions, headings, canonicals, indexing tags, structured data and broken links." last={fresh?.finishedAt ?? last?.at} running={running} progress={progress} onRun={run} runLabel="Run audit">
      {error && <Notice tone="error">{error}</Notice>}
      {!snap ? (
        <p className="text-sm text-muted-foreground">Not run yet. Takes about a minute.</p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
            {[
              { label: "Pages checked", value: snap.pages.length },
              { label: "Loading OK", value: snap.pages.filter((p) => p.status === 200).length },
              { label: "Issue types", value: findings.length },
              { label: "Broken links", value: snap.brokenLinks.length },
            ].map((k) => (
              <div key={k.label} className="bg-background px-4 py-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{k.label}</p>
                <p className="font-display text-xl font-semibold tabular-nums text-foreground">{k.value}</p>
              </div>
            ))}
          </div>
          {findings.length ? (
            <ul className="divide-y divide-border border border-border">
              {findings.map((f) => (
                <li key={f.key} className="flex items-start gap-3 px-4 py-3">
                  <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", SEVERITY[f.severity].dot)} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">{f.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{String(f.metrics?.pages ?? "").split("\n").slice(0, 3).join(" · ")}</p>
                  </div>
                  <Pill className={SEVERITY[f.severity].tone}>{SEVERITY[f.severity].label}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-emerald-600">
              <CheckCircle2 className="h-4 w-4" /> No issues found.
            </p>
          )}
          <details className="group">
            <summary className="cursor-pointer text-sm font-medium text-primary">All pages</summary>
            <div className="mt-3">
              <DataTable
                rows={snap.pages}
                search={(p) => p.url}
                pageSize={20}
                initialSort={{ key: "url", desc: false }}
                columns={[
                  { key: "url", label: "Page", value: (p) => pathOf(p.url), className: "max-w-[260px] truncate" },
                  { key: "status", label: "Status", align: "right", value: (p) => p.status, render: (p) => <span className={cn(p.status !== 200 && "font-semibold text-rose-600")}>{p.status || "—"}</span> },
                  { key: "title", label: "Title", align: "right", value: (p) => p.title?.length ?? 0, render: (p) => <span className={cn((!p.title || p.title.length > 65) && "text-amber-600")}>{p.title?.length ?? "none"}</span> },
                  { key: "desc", label: "Desc.", align: "right", value: (p) => p.description?.length ?? 0, render: (p) => <span className={cn((!p.description || p.description.length > 165) && "text-amber-600")}>{p.description?.length ?? "none"}</span> },
                  { key: "h1", label: "H1", align: "right", value: (p) => p.h1.length, hideOnMobile: true },
                  { key: "words", label: "Words", align: "right", value: (p) => p.words, hideOnMobile: true },
                  { key: "schema", label: "Schema", value: (p) => p.schemaTypes.join(", "), className: "max-w-[200px] truncate text-xs text-muted-foreground", hideOnMobile: true },
                ]}
              />
            </div>
          </details>
        </div>
      )}
    </ToolCard>
  );
}

// ── Speed & Core Web Vitals ──────────────────────────────────────────────────────────────────────
const DEFAULT_URLS = ["/", "/houston-web-design", "/services", "/contact"];
const scoreTone = (s?: number) => (s == null ? "text-muted-foreground" : s >= 0.9 ? "text-emerald-600 dark:text-emerald-400" : s >= 0.5 ? "text-amber-600" : "text-rose-600");
function Vital({ label, value, good, poor, unit }: { label: string; value?: number; good: number; poor: number; unit: "s" | "ms" | "" }) {
  const tone = value == null ? "border-border text-muted-foreground" : value <= good ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : value <= poor ? "border-amber-500/40 text-amber-700 dark:text-amber-300" : "border-rose-500/40 text-rose-700 dark:text-rose-300";
  const shown = value == null ? "—" : unit === "s" ? `${(value / 1000).toFixed(1)}s` : unit === "ms" ? `${Math.round(value)}ms` : value.toFixed(2);
  return (
    <div className={cn("border px-2.5 py-1.5", tone)}>
      <p className="text-[10px] uppercase tracking-wider opacity-80">{label}</p>
      <p className="font-semibold tabular-nums">{shown}</p>
    </div>
  );
}

function SpeedCheck() {
  const qc = useQueryClient();
  const { data: last } = useSnapshot<SpeedSnapshot>("pagespeed");
  const [urls, setUrls] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cc-speed-urls") ?? "null") ?? DEFAULT_URLS;
    } catch {
      return DEFAULT_URLS;
    }
  });
  const [strategy, setStrategy] = useState<"mobile" | "desktop">("mobile");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<Progress>(null);
  const [fresh, setFresh] = useState<SpeedSnapshot | null>(null);
  const snap = fresh ?? last?.data ?? null;
  const shown = snap?.results.filter((r) => r.strategy === strategy) ?? [];

  const run = async () => {
    setRunning(true);
    const list: string[] = urls.map((u: string) => `${siteConfig.url}${u.startsWith("/") ? u : `/${u}`}`);
    const results: SpeedResult[] = [];
    let done = 0;
    const jobs = list.flatMap((u) => (["mobile", "desktop"] as const).map((s) => [u, s] as const));
    setProgress({ done: 0, total: jobs.length, label: "Testing with Google PageSpeed (about 15s per page)" });
    // Two at a time keeps under PageSpeed's free rate limit
    for (let i = 0; i < jobs.length; i += 2) {
      const batch = await Promise.all(jobs.slice(i, i + 2).map(([u, s]) => runSpeed(u, s)));
      results.push(...batch);
      done += batch.length;
      setProgress({ done, total: jobs.length, label: "Testing with Google PageSpeed (about 15s per page)" });
    }
    const result = { results, finishedAt: new Date().toISOString() };
    setFresh(result);
    try {
      await saveCheck("pagespeed", result, speedInsights(result));
      qc.invalidateQueries({ queryKey: ["seo"] });
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  return (
    <ToolCard icon={Gauge} title="Speed & Core Web Vitals" sub="Google PageSpeed lab scores plus real-visitor Core Web Vitals (LCP, INP, CLS), mobile and desktop." last={fresh?.finishedAt ?? last?.at} running={running} progress={progress} onRun={run} runLabel="Run speed test">
      <div className="space-y-4">
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground">Pages to test (one path per line)</span>
          <textarea
            rows={3}
            value={urls.join("\n")}
            onChange={(e) => {
              const v = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 10);
              setUrls(v.length ? v : DEFAULT_URLS);
              try {
                localStorage.setItem("cc-speed-urls", JSON.stringify(v));
              } catch {
                /* optional */
              }
            }}
            className="mt-1 w-full border border-border bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus:border-foreground"
          />
        </label>
        {snap && <Tabs<"mobile" | "desktop"> value={strategy} onChange={setStrategy} options={[{ id: "mobile", label: "Mobile" }, { id: "desktop", label: "Desktop" }]} />}
        {shown.length > 0 && (
          <ul className="grid gap-3 lg:grid-cols-2">
            {shown.map((r) => (
              <li key={r.url + r.strategy} className="min-w-0 border border-border p-4">
                <p className="truncate text-sm font-semibold text-foreground">{pathOf(r.url)}</p>
                {r.error ? (
                  <p className="mt-2 text-sm text-rose-600">{r.error}</p>
                ) : (
                  <>
                    <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                      {(
                        [
                          ["Speed", r.scores.performance],
                          ["SEO", r.scores.seo],
                          ["Access.", r.scores.accessibility],
                          ["Best pr.", r.scores.bestPractices],
                        ] as const
                      ).map(([l, s]) => (
                        <div key={l}>
                          <p className={cn("font-display text-2xl font-semibold tabular-nums", scoreTone(s))}>{s == null ? "—" : Math.round(s * 100)}</p>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mb-1.5 mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {r.field ? `Real visitors${r.field.origin ? " (whole site)" : ""}` : "Lab test (not enough real-visitor data yet)"}
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <Vital label="LCP" value={r.field?.lcp ?? r.lab?.lcp} good={2500} poor={4000} unit="s" />
                      {r.field ? <Vital label="INP" value={r.field.inp} good={200} poor={500} unit="ms" /> : <Vital label="Blocking" value={r.lab?.tbt} good={200} poor={600} unit="ms" />}
                      <Vital label="CLS" value={r.field?.cls ?? r.lab?.cls} good={0.1} poor={0.25} unit="" />
                    </div>
                    {r.opportunities.length > 0 && (
                      <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                        {r.opportunities.slice(0, 3).map((o) => (
                          <li key={o.id} className="flex justify-between gap-3">
                            <span className="truncate">{o.title}</span>
                            {o.savingsMs ? <span className="shrink-0 font-semibold text-foreground">−{(o.savingsMs / 1000).toFixed(1)}s</span> : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolCard>
  );
}

// ── Index coverage ───────────────────────────────────────────────────────────────────────────────
function IndexCoverage() {
  const qc = useQueryClient();
  const { data: status } = useGoogleStatus();
  const { data: last } = useSnapshot<InspectionSnapshot>("inspection");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<Progress>(null);
  const [error, setError] = useState<string | null>(null);
  const [fresh, setFresh] = useState<InspectionSnapshot | null>(null);
  const snap = fresh ?? last?.data ?? null;

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      const urls = (await sitemapUrls()).map((u) => u.replace(/^https?:\/\/[^/]+/, siteConfig.url));
      const results: Inspection[] = [];
      setProgress({ done: 0, total: urls.length, label: "Asking Google about each page" });
      for (let i = 0; i < urls.length; i += 5) {
        const r = await googleApi<{ results: Inspection[] }>("inspect", { urls: urls.slice(i, i + 5) });
        results.push(...r.results);
        setProgress({ done: results.length, total: urls.length, label: "Asking Google about each page" });
      }
      const result = { results, finishedAt: new Date().toISOString() };
      setFresh(result);
      await saveCheck("inspection", result, inspectionInsights(result));
      qc.invalidateQueries({ queryKey: ["seo"] });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  const indexed = snap?.results.filter((r) => r.verdict === "PASS").length ?? 0;
  return (
    <ToolCard
      icon={Activity}
      title="Index coverage"
      sub="Asks Google, page by page, whether each sitemap URL is indexed, which canonical it chose, when it last crawled, and whether structured data is valid."
      last={fresh?.finishedAt ?? last?.at}
      running={running}
      progress={progress}
      onRun={run}
      runLabel="Check indexing"
      disabled={
        !status?.connected || !status.gscSite ? (
          <p className="text-sm text-muted-foreground">
            Needs Search Console. <Link to="/admin/connections" className="font-medium text-primary hover:underline">Connect Google</Link> first.
          </p>
        ) : undefined
      }
    >
      {error && <Notice tone="error">{error}</Notice>}
      {!snap ? (
        <p className="text-sm text-muted-foreground">Not run yet. Takes 1 to 2 minutes for the whole site.</p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-display text-3xl font-semibold tabular-nums text-foreground">
              {indexed}
              <span className="text-lg text-muted-foreground"> / {snap.results.length}</span>
            </p>
            <p className="text-sm text-muted-foreground">pages indexed by Google</p>
            <div className="h-2 min-w-[120px] flex-1 bg-secondary">
              <div className="h-full bg-emerald-500" style={{ width: `${snap.results.length ? (indexed / snap.results.length) * 100 : 0}%` }} />
            </div>
          </div>
          <DataTable
            rows={snap.results}
            search={(r) => `${r.url} ${r.coverageState ?? ""}`}
            pageSize={20}
            initialSort={{ key: "verdict", desc: false }}
            columns={[
              { key: "url", label: "Page", value: (r) => pathOf(r.url), className: "max-w-[240px] truncate" },
              {
                key: "verdict",
                label: "Indexed",
                value: (r) => (r.verdict === "PASS" ? 1 : 0),
                render: (r) => (r.error ? <span className="text-xs text-rose-600">{r.error.slice(0, 60)}</span> : r.verdict === "PASS" ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-rose-500" />),
              },
              { key: "coverage", label: "Status", value: (r) => r.coverageState ?? "", className: "max-w-[260px] text-xs text-muted-foreground" },
              { key: "crawl", label: "Last crawl", value: (r) => r.lastCrawlTime ?? "", render: (r) => (r.lastCrawlTime ? timeAgo(r.lastCrawlTime) : "—"), hideOnMobile: true },
              {
                key: "canonical",
                label: "Canonical",
                value: (r) => (r.googleCanonical && r.userCanonical && pathOf(r.googleCanonical) !== pathOf(r.userCanonical) ? 0 : 1),
                render: (r) => (r.googleCanonical && r.userCanonical && pathOf(r.googleCanonical) !== pathOf(r.userCanonical) ? <span className="text-xs font-semibold text-amber-600">Google: {pathOf(r.googleCanonical)}</span> : <span className="text-xs text-muted-foreground">Matches</span>),
                hideOnMobile: true,
              },
            ]}
          />
        </div>
      )}
    </ToolCard>
  );
}

export function AdminSiteHealth() {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-2xl font-semibold text-foreground">Site health</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Technical checks you can run any time. Problems they find go straight to <Link to="/admin/insights" className="font-medium text-primary hover:underline">Insights</Link>, and resolve themselves once a re-run no longer finds them.
        </p>
      </div>
      <SiteAudit />
      <SpeedCheck />
      <IndexCoverage />
    </div>
  );
}
