import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, FileWarning, Monitor, Plus, Smartphone, Tablet, Target, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useDaily, useGoogleStatus, useGsc, useKeywords } from "@/lib/search-intel/client";
import { BRAND, expectedCtr, pathOf } from "@/lib/search-intel/engine";
import type { Row } from "@/lib/search-intel/types";
import { Bars, DataTable, Delta, IntelHeader, Kpi, NeedsConnection, Panel, Sparkline, Spinner, Tabs, TrendChart, type Column } from "@/components/admin/intel/ui";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

const pct = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;
const n0 = (n: number) => Math.round(n).toLocaleString();
const dateLabel = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

type QView = "all" | "striking" | "low-ctr" | "rising" | "declining";

function queryColumns<K extends "query" | "page">(key: K): Column<Row<K>>[] {
  return [
    {
      key,
      label: key === "query" ? "Query" : "Page",
      value: (r) => String(r[key]),
      className: "max-w-[340px]",
      render: (r) =>
        key === "page" ? (
          <a href={String(r[key])} target="_blank" rel="noreferrer" className="group inline-flex max-w-full items-center gap-1 text-foreground hover:text-primary">
            <span className="truncate">{pathOf(String(r[key]))}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100" />
          </a>
        ) : (
          <span className="flex items-center gap-1.5 text-foreground">
            <span className="truncate">{String(r[key])}</span>
            {BRAND.test(String(r[key])) && <span className="shrink-0 border border-border px-1 text-[10px] text-muted-foreground">brand</span>}
          </span>
        ),
    },
    {
      key: "clicks",
      label: "Clicks",
      align: "right",
      value: (r) => r.clicks,
      render: (r) => (
        <span className="inline-flex flex-col items-end">
          {n0(r.clicks)}
          <Delta cur={r.clicks} prev={r.prev?.clicks} />
        </span>
      ),
    },
    { key: "impressions", label: "Impr.", align: "right", value: (r) => r.impressions, render: (r) => n0(r.impressions) },
    {
      key: "ctr",
      label: "CTR",
      align: "right",
      value: (r) => r.ctr,
      hideOnMobile: true,
      render: (r) => <span className={cn(r.position <= 10 && r.impressions >= 40 && r.ctr < expectedCtr(r.position) * 0.5 && "font-semibold text-amber-600")}>{pct(r.ctr)}</span>,
    },
    {
      key: "position",
      label: "Position",
      align: "right",
      value: (r) => r.position,
      render: (r) => (
        <span className="inline-flex flex-col items-end">
          {r.position.toFixed(1)}
          <Delta cur={r.position} prev={r.prev?.position} invert format="pos" />
        </span>
      ),
    },
  ];
}

function KeywordTracker() {
  const { data: gsc } = useGsc();
  const { data: keywords = [] } = useKeywords();
  const qc = useQueryClient();
  const [input, setInput] = useState("");
  const add = useMutation({
    mutationFn: async (k: string) => {
      const { error } = await supabase.from("seo_keywords").insert({ keyword: k.toLowerCase().trim() });
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: () => {
      setInput("");
      qc.invalidateQueries({ queryKey: ["seo", "keywords"] });
    },
  });
  const remove = useMutation({
    mutationFn: async (k: string) => {
      const { error } = await supabase.from("seo_keywords").delete().eq("keyword", k);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["seo", "keywords"] }),
  });
  const rows = keywords.map((k) => {
    const q = gsc?.data.queries.find((r) => r.query.toLowerCase() === k);
    const series = gsc?.data.keywords.find((x) => x.keyword.toLowerCase() === k)?.daily ?? [];
    return { k, q, series };
  });

  return (
    <Panel className="self-start" title={<span className="flex items-center gap-2"><Target className="h-4 w-4 text-primary" /> Keyword tracker</span>} sub="Average Google position over the last 28 days. New keywords fill in after the next sync.">
      <ul className="divide-y divide-border">
        {rows.map(({ k, q, series }) => (
          <li key={k} className="flex items-center gap-3 py-2.5">
            <span className={cn("flex h-10 w-12 shrink-0 flex-col items-center justify-center border text-sm font-bold tabular-nums", !q ? "border-border text-muted-foreground" : q.position <= 3 ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : q.position <= 10 ? "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300" : "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300")}>
              {q ? q.position.toFixed(1) : "—"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">{k}</span>
              <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
                {q ? (
                  <>
                    {n0(q.clicks)} clicks · {n0(q.impressions)} impr.
                    <Delta cur={q.position} prev={q.prev?.position} invert format="pos" />
                  </>
                ) : (
                  "Not in the top results yet"
                )}
              </span>
            </span>
            <Sparkline values={series.map((d) => d.position)} invert className="hidden sm:block" />
            <button type="button" onClick={() => remove.mutate(k)} aria-label={`Stop tracking ${k}`} className="p-1.5 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim().length >= 2) add.mutate(input);
        }}
        className="mt-3 flex gap-2"
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Track a keyword, e.g. houston app developer" className="h-9 min-w-0 flex-1 border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground" />
        <button type="submit" disabled={add.isPending} className="inline-flex h-9 items-center gap-1.5 bg-foreground px-3 text-sm font-semibold text-background">
          <Plus className="h-4 w-4" /> Track
        </button>
      </form>
    </Panel>
  );
}

const DEVICE_ICON: Record<string, typeof Monitor> = { DESKTOP: Monitor, MOBILE: Smartphone, TABLET: Tablet };

export function AdminSearchPerformance() {
  const { data: status, error: statusError } = useGoogleStatus();
  const { data: gsc, isLoading } = useGsc();
  const { data: history = [] } = useDaily("gsc", 480);
  const [days, setDays] = useState(90);
  const [qView, setQView] = useState<QView>("all");
  const [nonBrand, setNonBrand] = useState(false);

  const d = gsc?.data;
  const chart = useMemo(() => {
    const rows = history.length ? history : (d?.daily ?? []);
    return rows.slice(-days) as Record<string, number | string>[];
  }, [history, d, days]);

  const queries = useMemo(() => {
    if (!d) return [];
    let rows = d.queries;
    if (nonBrand) rows = rows.filter((r) => !BRAND.test(r.query));
    switch (qView) {
      case "striking":
        return rows.filter((r) => r.position > 7.5 && r.position <= 20 && r.impressions >= 10);
      case "low-ctr":
        return rows.filter((r) => r.position <= 10 && r.impressions >= 20 && r.ctr < expectedCtr(r.position) * 0.5);
      case "rising":
        return rows.filter((r) => (!r.prev || r.clicks > r.prev.clicks || r.impressions > r.prev.impressions * 1.5) && r.impressions >= 5);
      case "declining":
        return rows.filter((r) => r.prev && (r.clicks < r.prev.clicks || r.position - r.prev.position >= 1));
      default:
        return rows;
    }
  }, [d, qView, nonBrand]);

  if (isLoading) return <Spinner />;
  if (!d)
    return (
      <div className="space-y-6">
        <IntelHeader title="Search performance" sub="How you show up on Google: queries, pages, rankings and tracked keywords." />
        {status?.connected ? <Panel title="No data yet">Click Sync now to import your Search Console data.</Panel> : <NeedsConnection status={status} error={statusError} what="your Google search data" />}
      </div>
    );

  const { cur, prev } = d.totals;
  return (
    <div className="space-y-6">
      <IntelHeader
        title="Search performance"
        sub={`${dateLabel(d.range.start)} – ${dateLabel(d.range.end)} vs the 28 days before · ${d.site.replace("sc-domain:", "")} · updated ${timeAgo(gsc!.at)}`}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Clicks" value={n0(cur.clicks)} cur={cur.clicks} prev={prev.clicks} />
        <Kpi label="Impressions" value={n0(cur.impressions)} cur={cur.impressions} prev={prev.impressions} />
        <Kpi label="Click-through rate" value={pct(cur.ctr)} cur={cur.ctr} prev={prev.ctr} />
        <Kpi label="Average position" value={cur.position.toFixed(1)} cur={cur.position} prev={prev.position} invert format="pos" />
      </div>

      <Panel
        title="Trend"
        sub={history.length > 90 ? "Daily history is stored in your database, so it goes beyond Google's 16-month limit." : "Daily, from Search Console"}
        action={<Tabs value={String(days)} onChange={(v) => setDays(Number(v))} options={[{ id: "28", label: "28d" }, { id: "90", label: "90d" }, { id: "365", label: "1y" }]} />}
      >
        <TrendChart
          data={chart}
          series={[
            { key: "clicks", label: "Clicks" },
            { key: "impressions", label: "Impressions" },
            { key: "ctr", label: "CTR", format: (n) => `${(n * 100).toFixed(1)}%` },
            { key: "position", label: "Position", format: (n) => n.toFixed(1), invert: true },
          ]}
        />
      </Panel>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <KeywordTracker />
        <Panel
          title="Queries"
          sub="What people searched when your site appeared"
          action={
            <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <input type="checkbox" checked={nonBrand} onChange={(e) => setNonBrand(e.target.checked)} className="accent-[hsl(var(--primary))]" /> Hide brand searches
            </label>
          }
        >
          <div className="mb-3">
            <Tabs<QView>
              value={qView}
              onChange={setQView}
              options={[
                { id: "all", label: "All" },
                { id: "striking", label: "Page 2 → page 1" },
                { id: "low-ctr", label: "Low CTR" },
                { id: "rising", label: "Rising" },
                { id: "declining", label: "Declining" },
              ]}
            />
          </div>
          <DataTable rows={queries} columns={queryColumns("query")} initialSort={{ key: qView === "striking" || qView === "low-ctr" ? "impressions" : "clicks", desc: true }} search={(r) => r.query} pageSize={15} empty="No queries in this view." />
        </Panel>
      </div>

      <Panel title="Pages" sub="Which pages earn your Google traffic">
        <DataTable rows={d.pages} columns={queryColumns("page")} initialSort={{ key: "clicks", desc: true }} search={(r) => r.page} pageSize={15} />
      </Panel>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Devices">
          <ul className="space-y-3">
            {d.devices.map((r) => {
              const Icon = DEVICE_ICON[r.device] ?? Monitor;
              return (
                <li key={r.device} className="flex items-center gap-3 text-sm">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 capitalize text-foreground">{r.device.toLowerCase()}</span>
                  <span className="text-xs text-muted-foreground">#{r.position.toFixed(1)} · {pct(r.ctr)}</span>
                  <span className="w-16 text-right font-semibold tabular-nums text-foreground">{n0(r.clicks)}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Countries" sub="Clicks">
          <Bars rows={d.countries.slice(0, 6).map((r) => ({ label: r.country.toUpperCase(), value: r.clicks }))} />
        </Panel>
        <Panel title="Sitemaps">
          {d.sitemaps.length ? (
            <ul className="space-y-3 text-sm">
              {d.sitemaps.map((s) => (
                <li key={s.path} className="min-w-0">
                  <p className="truncate font-medium text-foreground">{pathOf(s.path)}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.submitted} URLs · read {s.lastDownloaded ? timeAgo(s.lastDownloaded) : "never"}
                    {s.errors > 0 && <span className="ml-2 font-semibold text-rose-600">{s.errors} errors</span>}
                    {s.warnings > 0 && <span className="ml-2 font-semibold text-amber-600">{s.warnings} warnings</span>}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-amber-600">
              <FileWarning className="h-4 w-4" /> No sitemap submitted
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
