// Firecrawl API key: paste, verify, replace or remove. The key goes straight to the server, which
// checks it with Firecrawl and stores it encrypted; the browser only ever sees the last 4 characters.
import { useState } from "react";
import { CheckCircle2, ExternalLink, Flame, KeyRound, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { Notice, Panel } from "@/components/admin/intel/ui";
import { useFirecrawlStatus, useRemoveFirecrawlKey, useSaveFirecrawlKey } from "@/lib/seo-analyzer/api";
import { cn } from "@/lib/utils";

export function FirecrawlMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex h-5 w-5 items-center justify-center bg-[#ff4c00] text-white", className)}>
      <Flame className="h-3.5 w-3.5" />
    </span>
  );
}

export function FirecrawlKeyPanel({ compact }: { compact?: boolean }) {
  const { data: status, isLoading, error } = useFirecrawlStatus();
  const save = useSaveFirecrawlKey();
  const remove = useRemoveFirecrawlKey();
  const [key, setKey] = useState("");
  const [editing, setEditing] = useState(false);

  const form = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(key.trim(), { onSuccess: () => (setKey(""), setEditing(false)) });
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <label className="sr-only" htmlFor="firecrawl-key">
        Firecrawl API key
      </label>
      <input
        id="firecrawl-key"
        type="password"
        autoComplete="off"
        spellCheck={false}
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder="fc-…"
        className="h-11 min-w-0 flex-1 border border-border bg-background px-3 font-mono text-sm text-foreground outline-none focus:border-foreground"
      />
      <button type="submit" disabled={!key.trim() || save.isPending} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-50">
        {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
        {save.isPending ? "Checking with Firecrawl…" : "Save key"}
      </button>
    </form>
  );

  const title = (
    <span className="flex items-center gap-2">
      <FirecrawlMark /> Firecrawl
      {status?.configured && (
        <span className="inline-flex items-center gap-1 border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected
        </span>
      )}
    </span>
  );

  return (
    <Panel title={title} sub="Crawls and renders any website for the SEO analyzer. Your key is verified, encrypted and stored only in your own database.">
      {isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Checking…
        </p>
      ) : error ? (
        <Notice tone="warn">{(error as Error).message}</Notice>
      ) : status?.configured && !editing ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-sm">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Key ending ••••{status.hint}
              <span className="font-normal text-muted-foreground">{status.source === "env" ? "(from Netlify environment variables)" : "(saved here)"}</span>
            </p>
            {status.credits ? (
              <p className="text-muted-foreground">
                <strong className="font-semibold tabular-nums text-foreground">{status.credits.remaining?.toLocaleString() ?? "—"}</strong> credits left
                {status.credits.plan ? ` of ${status.credits.plan.toLocaleString()}` : ""}
                {status.credits.periodEnd ? ` · renews ${new Date(status.credits.periodEnd).toLocaleDateString()}` : ""}
                <span className="text-muted-foreground"> · about 1 credit per page scanned</span>
              </p>
            ) : status.error ? (
              <p className="text-amber-600">{status.error}</p>
            ) : null}
          </div>
          {status.source === "saved" && (
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => setEditing(true)} className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
                <KeyRound className="h-4 w-4" /> Replace key
              </button>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => confirm("Remove the Firecrawl key? The SEO analyzer stops working until you add one again. Saved reports stay.") && remove.mutate()}
                className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {!compact && !editing && (
            <ol className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
              <li className="border border-border p-3">
                <span className="font-semibold text-foreground">1. Get a key.</span> Sign in at{" "}
                <a href="https://www.firecrawl.dev/app/api-keys" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline">
                  firecrawl.dev <ExternalLink className="h-3 w-3" />
                </a>{" "}
                (free plan available) and open API Keys.
              </li>
              <li className="border border-border p-3">
                <span className="font-semibold text-foreground">2. Copy it.</span> It starts with <code className="text-foreground">fc-</code>.
              </li>
              <li className="border border-border p-3">
                <span className="font-semibold text-foreground">3. Paste it below.</span> We check it with Firecrawl before saving.
              </li>
            </ol>
          )}
          {form}
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Encrypted with AES-256 on the server. It's never sent back to the browser.
            {editing && (
              <button type="button" onClick={() => (setEditing(false), setKey(""))} className="ml-auto font-semibold text-foreground underline">
                Cancel
              </button>
            )}
          </p>
          {save.error && <Notice tone="error">{(save.error as Error).message}</Notice>}
        </div>
      )}
    </Panel>
  );
}
