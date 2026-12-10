import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bot, ExternalLink, FileX, Monitor, Smartphone, Tablet } from "lucide-react";
import { useDaily, useGa4, useGoogleStatus, useRealtime } from "@/lib/search-intel/client";
import type { GaRow } from "@/lib/search-intel/types";
import { Bars, DataTable, Delta, IntelHeader, Kpi, NeedsConnection, Notice, Panel, Spinner, Tabs, TrendChart, type Column } from "@/components/admin/intel/ui";
import { siteConfig } from "@/lib/seo-config";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

const AI = /chatgpt|openai|perplexity|gemini|bard|copilot|claude\.ai|anthropic|you\.com|phind|deepseek|meta\.ai/i;
const pct = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;
const n0 = (n: number) => Math.round(n).toLocaleString();
const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`);
const conv = (r: { sessions: number; keyEvents: number }) => (r.sessions ? r.keyEvents / r.sessions : 0);

function columns<K extends "channel" | "page" | "source">(key: K, label: string): Column<GaRow<K>>[] {
  return [
    {
      key,
      label,
      value: (r) => String(r[key]),
      className: "max-w-[320px]",
      render: (r) =>
        key === "page" ? (
          <a href={`${siteConfig.url}${r[key]}`} target="_blank" rel="noreferrer" className="group inline-flex max-w-full items-center gap-1 text-foreground hover:text-primary">
            <span className="truncate">{String(r[key])}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100" />
          </a>
        ) : (
          <span className="flex items-center gap-1.5 text-foreground">
            <span className="truncate">{String(r[key])}</span>
            {key === "source" && AI.test(String(r[key])) && <Bot className="h-3.5 w-3.5 shrink-0 text-violet-500" />}
          </span>
        ),
    },
    {
      key: "sessions",
      label: "Visits",
      align: "right",
      value: (r) => r.sessions,
      render: (r) => (
        <span className="inline-flex flex-col items-end">
          {n0(r.sessions)}
          <Delta cur={r.sessions} prev={r.prev?.sessions} />
        </span>
      ),
    },
    { key: "engagementRate", label: "Engaged", align: "right", value: (r) => r.engagementRate, render: (r) => <span className={cn(r.sessions >= 20 && r.engagementRate < 0.4 && "font-semibold text-amber-600")}>{pct(r.engagementRate)}</span> },
    { key: "keyEvents", label: "Leads", align: "right", value: (r) => r.keyEvents, render: (r) => <span className={cn(r.keyEvents > 0 && "font-semibold text-emerald-600 dark:text-emerald-400")}>{n0(r.keyEvents)}</span> },
    { key: "conv", label: "Conv.", align: "right", value: (r) => conv(r), render: (r) => pct(conv(r)), hideOnMobile: true },
    { key: "avgDuration", label: "Avg. time", align: "right", value: (r) => r.avgDuration, render: (r) => dur(r.avgDuration), hideOnMobile: true },
  ];
}

function LiveNow({ enabled }: { enabled: boolean }) {
  const { data, error, isLoading, dataUpdatedAt } = useRealtime(enabled);
  if (!enabled) return null;
  const max = Math.max(1, ...(data?.perMinute ?? [1]));
  return (
    <section className="min-w-0 border border-border bg-background">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <h2 className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-base font-semibold text-foreground">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          Right now
        </h2>
        <span className="truncate text-xs text-muted-foreground">{dataUpdatedAt ? `Updated ${timeAgo(new Date(dataUpdatedAt).toISOString())}` : "Live from Google Analytics"}<span className="hidden sm:inline"> · refreshes automatically</span></span>
      </header>
      {error ? (
        <div className="p-4">
          <Notice tone="warn">{(error as Error).message}</Notice>
        </div>
      ) : isLoading || !data ? (
        <Spinner label="Connecting to live data…" />
      ) : (
        <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <p className="font-display text-5xl font-semibold tabular-nums text-foreground">{data.activeUsers}</p>
            <p className="text-sm text-muted-foreground">active {data.activeUsers === 1 ? "visitor" : "visitors"} in the last 30 minutes</p>
            <div className="mt-4 flex h-16 items-end gap-[3px]" aria-label="Visitors per minute, last 30 minutes">
              {data.perMinute.map((v, i) => (
                <motion.span
                  key={i}
                  className={cn("flex-1", i === 29 ? "bg-primary" : "bg-primary/40")}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(v ? 8 : 2, (v / max) * 100)}%` }}
                  transition={{ duration: 0.5, delay: i * 0.01 }}
                  title={`${29 - i} min ago: ${v}`}
                />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
              <span>30 min ago</span>
              <span>now</span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pages being viewed</p>
            <Bars rows={data.pages.slice(0, 6).map((p) => ({ label: p.name.replace(/ \| Cardinal.*$/, ""), value: p.users }))} />
          </div>
          <div className="min-w-0 space-y-5">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Where they are</p>
              <Bars rows={(data.cities.length ? data.cities : data.countries).slice(0, 4).map((p) => ({ label: p.name, value: p.users }))} />
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              {data.devices.map((dv) => {
                const Icon = dv.name === "mobile" ? Smartphone : dv.name === "tablet" ? Tablet : Monitor;
                return (
                  <span key={dv.name} className="inline-flex items-center gap-1.5 border border-border px-2 py-1 text-foreground">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" /> {dv.users}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function AdminTraffic() {
  const { data: status, error: statusError } = useGoogleStatus();
  const { data: ga, isLoading } = useGa4();
  const { data: history = [] } = useDaily("ga4", 480);
  const [days, setDays] = useState(90);
  const d = ga?.data;
  const chart = useMemo(() => (history.length ? history : (d?.daily ?? [])).slice(-days) as Record<string, number | string>[], [history, d, days]);
  const live = !!status?.connected && !!status.ga4Property;

  if (isLoading) return <Spinner />;
  if (!d)
    return (
      <div className="space-y-6">
        <IntelHeader title="Website traffic" sub="Who visits, where they come from, what they do, and who's on the site right now." />
        <LiveNow enabled={live} />
        {status?.connected ? <Panel title="No data yet">Click Sync now to import your Google Analytics data.</Panel> : <NeedsConnection status={status} error={statusError} what="your website traffic" />}
      </div>
    );

  const { cur, prev } = d.totals;
  const ai = d.sources.filter((r) => AI.test(r.source));
  const leadEvent = d.events.find((e) => e.event === "generate_lead");
  return (
    <div className="space-y-6">
      <IntelHeader title="Website traffic" sub={`Last 28 days vs the 28 before · ${status?.ga4PropertyName ?? d.property} · updated ${timeAgo(ga!.at)}`} />

      <LiveNow enabled={live} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Visitors" value={n0(cur.users)} cur={cur.users} prev={prev.users} />
        <Kpi label="New visitors" value={n0(cur.newUsers)} cur={cur.newUsers} prev={prev.newUsers} />
        <Kpi label="Visits" value={n0(cur.sessions)} cur={cur.sessions} prev={prev.sessions} />
        <Kpi label="Engaged visits" value={pct(cur.engagementRate)} cur={cur.engagementRate} prev={prev.engagementRate} />
        <Kpi label="Leads (key events)" value={n0(cur.keyEvents)} cur={cur.keyEvents} prev={prev.keyEvents} hint={cur.keyEvents === 0 && leadEvent ? "not marked as key event" : undefined} />
        <Kpi label="Conversion rate" value={pct(conv(cur))} cur={conv(cur)} prev={conv(prev)} />
      </div>

      <Panel title="Trend" action={<Tabs value={String(days)} onChange={(v) => setDays(Number(v))} options={[{ id: "28", label: "28d" }, { id: "90", label: "90d" }, { id: "365", label: "1y" }]} />}>
        <TrendChart
          data={chart}
          series={[
            { key: "sessions", label: "Visits" },
            { key: "users", label: "Visitors" },
            { key: "engagementRate", label: "Engaged", format: (n) => `${Math.round(n * 100)}%` },
            { key: "keyEvents", label: "Leads" },
          ]}
        />
      </Panel>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Panel title="Channels" sub="How visitors found you">
          <DataTable rows={d.channels} columns={columns("channel", "Channel")} initialSort={{ key: "sessions", desc: true }} pageSize={10} />
        </Panel>
        <Panel title="Sources" sub={ai.length ? `AI assistants sent ${n0(ai.reduce((s, r) => s + r.sessions, 0))} visits` : "Sites and apps that sent visitors"}>
          <DataTable rows={d.sources} columns={columns("source", "Source")} initialSort={{ key: "sessions", desc: true }} search={(r) => r.source} pageSize={10} />
        </Panel>
      </div>

      <Panel title="Landing pages" sub="Where visits start, how engaged they are and which pages bring leads">
        <DataTable rows={d.landingPages} columns={columns("page", "Page")} initialSort={{ key: "sessions", desc: true }} search={(r) => r.page} pageSize={15} />
      </Panel>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Panel title="Devices">
          <Bars rows={d.devices.map((r) => ({ label: <span className="capitalize">{r.device}</span>, value: r.sessions, sub: <span className="text-xs font-normal text-muted-foreground">{pct(r.engagementRate)}</span> }))} />
        </Panel>
        <Panel title="Cities">
          <Bars rows={d.cities.filter((c) => c.city !== "(not set)").slice(0, 7).map((r) => ({ label: r.city, value: r.sessions }))} />
        </Panel>
        <Panel title="Events" sub="Green = counted as a key event">
          <ul className="space-y-2 text-sm">
            {d.events.slice(0, 9).map((e) => (
              <li key={e.event} className="flex justify-between gap-3">
                <span className={cn("truncate", e.keyEvents > 0 ? "font-semibold text-emerald-600 dark:text-emerald-400" : "text-foreground")}>{e.event}</span>
                <span className="tabular-nums text-foreground">{n0(e.count)}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><FileX className="h-4 w-4 text-muted-foreground" /> Missing pages hit</span>} sub="“Page not found” views">
          {d.notFound.length ? (
            <ul className="space-y-2 text-sm">
              {d.notFound.slice(0, 8).map((n) => (
                <li key={n.path} className="flex justify-between gap-3">
                  <span className="truncate font-mono text-xs text-foreground">{n.path}</span>
                  <span className="tabular-nums font-semibold text-rose-600">{n.views}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-emerald-600">None in 28 days.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
