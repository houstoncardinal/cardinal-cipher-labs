// Google PageSpeed Insights API key: makes speed scores work in the SEO analyzer, the free public
// audit and Site health. Without it, Google's shared anonymous quota is usually used up.
import { useState } from "react";
import { CheckCircle2, ExternalLink, Gauge, KeyRound, Loader2, Trash2 } from "lucide-react";
import { Notice, Panel } from "@/components/admin/intel/ui";
import { usePageSpeedStatus, useRemovePageSpeedKey, useSavePageSpeedKey } from "@/lib/seo-analyzer/api";

const Ext = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline">
    {children} <ExternalLink className="h-3 w-3" />
  </a>
);

export function PageSpeedKeyPanel() {
  const { data: status, isLoading, error } = usePageSpeedStatus();
  const save = useSavePageSpeedKey();
  const remove = useRemovePageSpeedKey();
  const [key, setKey] = useState("");
  const [editing, setEditing] = useState(false);

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <span aria-hidden className="inline-flex h-5 w-5 items-center justify-center bg-[#1a73e8] text-white">
            <Gauge className="h-3.5 w-3.5" />
          </span>
          Google PageSpeed
          {status?.configured && (
            <span className="inline-flex items-center gap-1 border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected
            </span>
          )}
        </span>
      }
      sub="Mobile speed and Core Web Vitals in the SEO analyzer, the free public audit and Site health. Free: 25,000 tests a day."
    >
      {isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Checking…
        </p>
      ) : error ? (
        <Notice tone="warn">{(error as Error).message}</Notice>
      ) : status?.configured && !editing ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Key ending ••••{status.hint}
            <span className="font-normal text-muted-foreground">{status.source === "env" ? "(from Netlify environment variables)" : "(saved here)"}</span>
          </p>
          {status.source === "saved" && (
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(true)} className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
                <KeyRound className="h-4 w-4" /> Replace key
              </button>
              <button type="button" disabled={remove.isPending} onClick={() => confirm("Remove the PageSpeed key? Speed scores will often be unavailable.") && remove.mutate()} className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-muted-foreground hover:text-foreground">
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <ol className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
            <li className="border border-border p-3">
              <span className="font-semibold text-foreground">1. Enable the API.</span> Open the <Ext href="https://console.cloud.google.com/apis/library/pagespeedonline.googleapis.com">PageSpeed Insights API</Ext> in Google Cloud and click Enable.
            </li>
            <li className="border border-border p-3">
              <span className="font-semibold text-foreground">2. Create a key.</span> In <Ext href="https://console.cloud.google.com/apis/credentials">Credentials</Ext>, choose Create credentials → API key.
            </li>
            <li className="border border-border p-3">
              <span className="font-semibold text-foreground">3. Restrict and paste.</span> Limit it to the PageSpeed Insights API and websites <code className="text-foreground">www.visitcardinal.com/*</code>, then paste it below.
            </li>
          </ol>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(key.trim(), { onSuccess: () => (setKey(""), setEditing(false)) });
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <label className="sr-only" htmlFor="psi-key">
              PageSpeed API key
            </label>
            <input id="psi-key" type="password" autoComplete="off" spellCheck={false} value={key} onChange={(e) => setKey(e.target.value)} placeholder="AIza…" className="h-11 min-w-0 flex-1 border border-border bg-background px-3 font-mono text-sm text-foreground outline-none focus:border-foreground" />
            <button type="submit" disabled={!key.trim() || save.isPending} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-50">
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              {save.isPending ? "Checking with Google…" : "Save key"}
            </button>
          </form>
          {editing && (
            <button type="button" onClick={() => (setEditing(false), setKey(""))} className="text-xs font-semibold text-foreground underline">
              Cancel
            </button>
          )}
          {save.error && <Notice tone="error">{(save.error as Error).message}</Notice>}
        </div>
      )}
    </Panel>
  );
}
