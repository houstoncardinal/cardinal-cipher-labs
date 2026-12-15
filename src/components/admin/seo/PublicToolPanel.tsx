// Controls for the free public SEO audit (/seo-audit): on/off, how many audits per day and per
// visitor, pages per audit, keyword comparisons, plus today's usage and leads captured.
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Notice, Panel } from "@/components/admin/intel/ui";
import { cn } from "@/lib/utils";

type Settings = { public_enabled: boolean; daily_limit: number; per_visitor_limit: number; max_pages: number; allow_keyword: boolean };

export function PublicToolPanel() {
  const qc = useQueryClient();
  const settings = useQuery({
    queryKey: ["seo-tool-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("seo_tool_settings").select("public_enabled, daily_limit, per_visitor_limit, max_pages, allow_keyword").eq("id", 1).single();
      if (error) throw error;
      return data as Settings;
    },
  });
  const usage = useQuery({
    queryKey: ["seo-tool-usage"],
    queryFn: async () => {
      const day = new Date(Date.now() - 24 * 3_600_000).toISOString();
      const week = new Date(Date.now() - 7 * 24 * 3_600_000).toISOString();
      const [today, weekAll, weekLeads] = await Promise.all([
        supabase.from("seo_audits").select("id", { count: "exact", head: true }).eq("source", "public").gte("created_at", day),
        supabase.from("seo_audits").select("id", { count: "exact", head: true }).eq("source", "public").gte("created_at", week),
        supabase.from("seo_audits").select("id", { count: "exact", head: true }).eq("source", "public").gte("created_at", week).not("lead_email", "is", null),
      ]);
      return { today: today.count ?? 0, week: weekAll.count ?? 0, leads: weekLeads.count ?? 0 };
    },
    refetchInterval: 60_000,
  });
  const [form, setForm] = useState<Settings | null>(null);
  useEffect(() => {
    if (settings.data) setForm(settings.data);
  }, [settings.data]);
  const save = useMutation({
    mutationFn: async (s: Settings) => {
      const { error } = await supabase.from("seo_tool_settings").update({ ...s, updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["seo-tool-settings"] }),
  });

  const dirty = form && settings.data && JSON.stringify(form) !== JSON.stringify(settings.data);
  const maxCredits = form ? form.daily_limit * (form.max_pages + 1 + (form.allow_keyword ? 5 : 0)) : 0;
  const num = (k: keyof Settings, min: number, max: number) => (
    <input
      type="number"
      min={min}
      max={max}
      value={form ? Number(form[k]) : ""}
      onChange={(e) => form && setForm({ ...form, [k]: Math.max(min, Math.min(max, Number(e.target.value) || min)) })}
      className="h-10 w-24 border border-border bg-background px-3 text-sm tabular-nums text-foreground"
    />
  );

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          Free public audit tool
          {form && (
            <span className={cn("inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-semibold", form.public_enabled ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-border text-muted-foreground")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", form.public_enabled ? "bg-emerald-500" : "bg-muted-foreground")} /> {form.public_enabled ? "Live" : "Off"}
            </span>
          )}
        </span>
      }
      sub="Visitors audit any site at /seo-audit, see their score free, and unlock the full report with their name and email. Each unlock arrives in Leads and by email."
      action={
        <a href="/seo-audit" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
          Open tool <ArrowUpRight className="h-4 w-4" />
        </a>
      }
    >
      {settings.error ? (
        <Notice tone="warn">{(settings.error as Error).message}</Notice>
      ) : !form ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[
              ["Audits, last 24 h", usage.data ? `${usage.data.today} / ${form.daily_limit}` : "—"],
              ["Audits, last 7 days", usage.data?.week ?? "—"],
              ["Leads, last 7 days", usage.data?.leads ?? "—"],
            ].map(([k, v]) => (
              <div key={k as string} className="border border-border p-3">
                <p className="text-xs text-muted-foreground">{k}</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums text-foreground">{v}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <label className="flex items-center justify-between gap-3 border border-border p-3">
              <span>
                <span className="block font-medium text-foreground">Tool is live</span>
                <span className="text-xs text-muted-foreground">Off shows visitors a "call us" message</span>
              </span>
              <input type="checkbox" checked={form.public_enabled} onChange={(e) => setForm({ ...form, public_enabled: e.target.checked })} className="h-5 w-5 accent-current" />
            </label>
            <label className="flex items-center justify-between gap-3 border border-border p-3">
              <span>
                <span className="block font-medium text-foreground">Keyword & competitor comparison</span>
                <span className="text-xs text-muted-foreground">About 5 extra credits per audit that uses it</span>
              </span>
              <input type="checkbox" checked={form.allow_keyword} onChange={(e) => setForm({ ...form, allow_keyword: e.target.checked })} className="h-5 w-5 accent-current" />
            </label>
            <label className="flex items-center justify-between gap-3 border border-border p-3">
              <span>
                <span className="block font-medium text-foreground">Audits per day (all visitors)</span>
                <span className="text-xs text-muted-foreground">Repeat audits of the same page within 12 h are free and don't count</span>
              </span>
              {num("daily_limit", 0, 1000)}
            </label>
            <label className="flex items-center justify-between gap-3 border border-border p-3">
              <span>
                <span className="block font-medium text-foreground">Audits per visitor per day</span>
                <span className="text-xs text-muted-foreground">Stops one person draining credits</span>
              </span>
              {num("per_visitor_limit", 1, 50)}
            </label>
            <label className="flex items-center justify-between gap-3 border border-border p-3 sm:col-span-2">
              <span>
                <span className="block font-medium text-foreground">Pages scanned per audit</span>
                <span className="text-xs text-muted-foreground">1 Firecrawl credit each. 8–12 is plenty for a convincing report.</span>
              </span>
              {num("max_pages", 3, 25)}
            </label>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">Worst case at these settings: about {maxCredits.toLocaleString()} Firecrawl credits a day.</p>
            <button type="button" disabled={!dirty || save.isPending} onClick={() => form && save.mutate(form)} className="inline-flex h-10 items-center justify-center gap-2 bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-50">
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : save.isSuccess && !dirty ? <Check className="h-4 w-4" /> : null}
              {save.isSuccess && !dirty ? "Saved" : "Save settings"}
            </button>
          </div>
          {save.error && <Notice tone="error">{(save.error as Error).message}</Notice>}
        </div>
      )}
    </Panel>
  );
}
