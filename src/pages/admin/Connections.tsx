import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, BarChart3, Check, CheckCircle2, Copy, ExternalLink, Loader2, LogOut, Plug, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { googleApi, useGoogleStatus, useSync, type GoogleStatus } from "@/lib/search-intel/client";
import { Notice, Panel, Spinner } from "@/components/admin/intel/ui";
import { FirecrawlKeyPanel } from "@/components/admin/FirecrawlKeyPanel";
import { PageSpeedKeyPanel } from "@/components/admin/PageSpeedKeyPanel";
import { timeAgo } from "@/lib/admin";
import { cn } from "@/lib/utils";

type Properties = { gsc: { site: string; permission: string }[]; ga4: { property: string; name: string }[]; errors: string[] };

function CopyField({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="mt-2 flex min-w-0 items-stretch border border-border">
      <code className="min-w-0 flex-1 truncate bg-secondary/60 px-3 py-2 text-xs text-foreground">{value}</code>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
        className="inline-flex shrink-0 items-center gap-1.5 border-l border-border px-3 text-xs font-semibold text-foreground hover:bg-secondary"
      >
        {done ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />} {done ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
    {children} <ExternalLink className="h-3 w-3" />
  </a>
);

function Step({ n, title, done, children }: { n: number; title: string; done?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      <span className={cn("relative z-10 flex h-7 w-7 shrink-0 items-center justify-center text-xs font-bold", done ? "bg-emerald-500 text-white" : "bg-foreground text-background")}>
        {done ? <Check className="h-4 w-4" /> : n}
      </span>
      <span aria-hidden className="absolute bottom-0 left-[13px] top-7 w-px bg-border" />
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="font-semibold text-foreground">{title}</p>
        <div className="mt-1 space-y-1.5 text-sm text-muted-foreground">{children}</div>
      </div>
    </li>
  );
}

const ENABLE_APIS = "https://console.cloud.google.com/flows/enableapi?apiid=searchconsole.googleapis.com,analyticsdata.googleapis.com,analyticsadmin.googleapis.com";

function StepButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="mt-2 inline-flex h-10 items-center gap-2 border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground">
      {children} <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
    </a>
  );
}

/** First-time setup: two links to Google Cloud, then paste the keys here and connect. */
function SetupGuide({ status }: { status: GoogleStatus }) {
  const [clientId, setClientId] = useState("");
  const [secret, setSecret] = useState("");
  const save = useMutation({
    mutationFn: () => googleApi<{ url: string }>("save-keys", { clientId, clientSecret: secret }),
    onSuccess: ({ url }) => window.location.assign(url),
  });
  const input = "h-10 w-full min-w-0 border border-border bg-background px-3 font-mono text-xs text-foreground outline-none placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground focus:border-foreground";
  return (
    <Panel title="Connect Google: one-time setup" sub="About 2 minutes. Google needs your website to have its own sign-in key; after this it's one click, forever.">
      <ol>
        <Step n={1} title="Turn on the Google APIs">
          <p>Sign in with the Google account that has your Search Console and Analytics. If Google asks, create a project called “Cardinal Admin”, then click Next and Enable.</p>
          <StepButton href={ENABLE_APIS}>Turn on Google APIs</StepButton>
        </Step>
        <Step n={2} title="Create your sign-in key">
          <p>
            If Google asks you to set up the app first: name <strong className="text-foreground">Cardinal Admin</strong>, your email, audience <strong className="text-foreground">External</strong>, Create. Then choose <strong className="text-foreground">Web application</strong>, add this under Authorized redirect URIs and click Create:
          </p>
          <CopyField value={status.redirectUri} />
          <StepButton href="https://console.cloud.google.com/auth/clients/create">Create sign-in key</StepButton>
          <p className="pt-1 text-xs">
            Then open <Ext href="https://console.cloud.google.com/auth/audience">Audience</Ext> and click <strong className="text-foreground">Publish app</strong>, so Google doesn't log you out after 7 days.
          </p>
        </Step>
        <Step n={3} title="Paste the key here and connect">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
            }}
            className="space-y-2 pt-1"
          >
            <input className={input} value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="Client ID (ends in .apps.googleusercontent.com)" autoComplete="off" spellCheck={false} />
            <input className={input} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Client secret" type="password" autoComplete="off" spellCheck={false} />
            {save.error && <Notice tone="error">{(save.error as Error).message}</Notice>}
            <button
              type="submit"
              disabled={save.isPending || !clientId || !secret}
              className="mt-1 inline-flex h-11 items-center justify-center gap-3 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-50"
            >
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleG />} Save &amp; connect Google
            </button>
            <p className="text-xs">The secret is encrypted and stored only in your database. When Google says the app isn't verified, click Advanced → Go to Cardinal Admin (it's your own app).</p>
          </form>
        </Step>
      </ol>
    </Panel>
  );
}

function PropertyPicker({ status }: { status: GoogleStatus }) {
  const qc = useQueryClient();
  const props = useQuery({ queryKey: ["google", "properties"], queryFn: () => googleApi<Properties>("properties"), retry: false, staleTime: 5 * 60_000 });
  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) => googleApi("select", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["google", "status"] }),
  });
  if (props.isLoading) return <Spinner label="Loading your properties…" />;
  if (props.error) return <Notice tone="error">{(props.error as Error).message}</Notice>;
  const p = props.data!;
  const select = "h-10 w-full min-w-0 border border-border bg-background px-3 text-sm text-foreground";
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="min-w-0">
        <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Search className="h-3.5 w-3.5" /> Search Console property
        </span>
        <select className={select} value={status.gscSite ?? ""} onChange={(e) => save.mutate({ gscSite: e.target.value })}>
          <option value="">Not selected</option>
          {p.gsc.map((s) => (
            <option key={s.site} value={s.site}>
              {s.site.replace("sc-domain:", "Domain: ")}
            </option>
          ))}
        </select>
        {!p.gsc.length && <span className="mt-1 block text-xs text-muted-foreground">No verified properties on this Google account.</span>}
      </label>
      <label className="min-w-0">
        <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <BarChart3 className="h-3.5 w-3.5" /> Google Analytics 4 property
        </span>
        <select
          className={select}
          value={status.ga4Property ?? ""}
          onChange={(e) => save.mutate({ ga4Property: e.target.value, ga4PropertyName: p.ga4.find((x) => x.property === e.target.value)?.name ?? null })}
        >
          <option value="">Not selected</option>
          {p.ga4.map((s) => (
            <option key={s.property} value={s.property}>
              {s.name}
            </option>
          ))}
        </select>
        {!p.ga4.length && <span className="mt-1 block text-xs text-muted-foreground">No GA4 properties on this Google account.</span>}
      </label>
      {p.errors.map((e) => (
        <div key={e} className="md:col-span-2">
          <Notice tone="error">{e}</Notice>
        </div>
      ))}
      {save.isPending && <p className="text-xs text-muted-foreground">Saving…</p>}
    </div>
  );
}

export function AdminConnections() {
  const { data: status, isLoading, error } = useGoogleStatus();
  const [params, setParams] = useSearchParams();
  const qc = useQueryClient();
  const sync = useSync();
  const firstSync = useRef(false);
  const connect = useMutation({
    mutationFn: () => googleApi<{ url: string }>("connect"),
    onSuccess: ({ url }) => window.location.assign(url),
  });
  const disconnect = useMutation({
    mutationFn: () => googleApi("disconnect"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["google"] }),
  });

  const result = params.get("google");
  // Fresh connection: run the first sync automatically
  useEffect(() => {
    if (result === "connected" && status?.connected && !firstSync.current) {
      firstSync.current = true;
      sync.mutate();
    }
  }, [result, status?.connected, sync]);

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-2xl font-semibold text-foreground">Connections</p>
        <p className="mt-1 text-sm text-muted-foreground">Google Search Console and Google Analytics, synced into this admin automatically every morning, plus Firecrawl for the SEO analyzer.</p>
      </div>

      {result === "error" && (
        <Notice tone="error">
          <p className="font-semibold">Google wasn't connected.</p>
          <p>{params.get("reason")}</p>
          <button type="button" className="mt-1 text-xs font-semibold underline" onClick={() => setParams({})}>
            Dismiss
          </button>
        </Notice>
      )}
      {result === "connected" && (
        <div className="flex items-start gap-3 border-l-2 border-emerald-500 bg-emerald-500/5 px-4 py-3 text-sm text-foreground">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Google is connected.</p>
            <p className="text-muted-foreground">
              {sync.isPending
                ? "Importing your Search Console and Analytics data…"
                : sync.data
                  ? sync.data.synced.length
                    ? `Imported ${sync.data.synced.join(" and ")}. Your insights are ready.`
                    : "Choose your properties below, then sync."
                  : "Starting the first import…"}
            </p>
            {params.get("missing") && <p className="mt-1 text-amber-600">Some permissions weren't granted ({params.get("missing")}). Reconnect and tick every box.</p>}
            {sync.data?.synced.length ? (
              <Link to="/admin/insights" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Open insights →
              </Link>
            ) : null}
          </div>
        </div>
      )}

      {error ? (
        <Notice tone="warn">{(error as Error).message}</Notice>
      ) : !status ? null : !status.configured ? (
        <SetupGuide status={status} />
      ) : !status.connected ? (
        <Panel title="Connect your Google account" sub="Read-only access. Cardinal can view your Search Console and Analytics data but never change it.">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                "Search Console: queries, pages, rankings, sitemaps and index status",
                "Analytics 4: visitors, channels, landing pages, leads and live activity",
                "Your access token is encrypted and stored only in your own database",
                "Disconnect any time here or at myaccount.google.com/permissions",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {t}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => connect.mutate()}
              disabled={connect.isPending}
              className="inline-flex h-12 items-center justify-center gap-3 border border-border bg-background px-6 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-secondary disabled:opacity-70"
            >
              {connect.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleG />}
              Connect Google
            </button>
          </div>
          {connect.error && (
            <div className="mt-4">
              <Notice tone="error">{(connect.error as Error).message}</Notice>
            </div>
          )}
        </Panel>
      ) : (
        <>
          <Panel
            title={
              <span className="flex items-center gap-2">
                <GoogleG /> Google
                <span className="inline-flex items-center gap-1 border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected
                </span>
              </span>
            }
            sub={`${status.email ?? "Google account"} · connected ${status.connectedAt ? timeAgo(status.connectedAt) : ""}`}
            action={
              <button
                type="button"
                onClick={() => {
                  if (confirm("Disconnect Google? Synced data and insights stay; syncing stops until you reconnect.")) disconnect.mutate();
                }}
                className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" /> Disconnect
              </button>
            }
          >
            <PropertyPicker status={status} />
          </Panel>

          <Panel title="Sync" sub="Runs automatically every morning at 6:15am Houston time. Search Console data is 2 to 3 days behind; Analytics is up to yesterday, plus live data on Website traffic.">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                <p className="text-foreground">
                  Last sync: <strong>{status.lastSyncAt ? timeAgo(status.lastSyncAt) : "never"}</strong>
                  {status.lastSyncStatus && (
                    <span className={cn("ml-2 text-xs font-semibold", status.lastSyncStatus === "ok" ? "text-emerald-600" : "text-amber-600")}>
                      {status.lastSyncStatus === "ok" ? "Successful" : status.lastSyncStatus}
                    </span>
                  )}
                </p>
                {status.lastSyncError && <p className="mt-1 whitespace-pre-line text-xs text-rose-600">{status.lastSyncError}</p>}
              </div>
              <button type="button" onClick={() => sync.mutate()} disabled={sync.isPending} className="inline-flex h-10 items-center justify-center gap-2 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-70">
                <RefreshCw className={cn("h-4 w-4", sync.isPending && "animate-spin")} /> {sync.isPending ? "Syncing…" : "Sync now"}
              </button>
            </div>
            {sync.data?.errors.length ? (
              <div className="mt-4">
                <Notice tone="error">
                  {sync.data.errors.map((e) => (
                    <p key={e}>{e}</p>
                  ))}
                </Notice>
              </div>
            ) : null}
            {sync.error && (
              <div className="mt-4">
                <Notice tone="error">{(sync.error as Error).message}</Notice>
              </div>
            )}
          </Panel>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { to: "/admin/insights", title: "Insights", body: "Problems, opportunities and wins to act on" },
              { to: "/admin/search", title: "Search performance", body: "Queries, pages, rankings, tracked keywords" },
              { to: "/admin/traffic", title: "Website traffic", body: "Live visitors, channels, landing pages, leads" },
              { to: "/admin/site-health", title: "Site health", body: "Site audit, speed and index coverage" },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="group border border-border bg-background p-4 transition-colors hover:border-foreground">
                <p className="flex items-center justify-between font-semibold text-foreground">
                  {l.title} <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{l.body}</p>
              </Link>
            ))}
          </div>
        </>
      )}

      <FirecrawlKeyPanel />
      <PageSpeedKeyPanel />
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
