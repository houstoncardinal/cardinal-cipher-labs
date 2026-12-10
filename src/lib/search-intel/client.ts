// /admin data layer for Search Console + Analytics: calls the google-api Netlify function with the
// admin's session, and reads synced data and insights from Supabase.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Ga4Snapshot, GscSnapshot, InsightDraft, InsightSource, Realtime } from "./types";

export type Insight = Tables<"seo_insights">;
export type GoogleStatus = {
  configured: boolean;
  connected: boolean;
  redirectUri: string;
  origin: string;
  email: string | null;
  gscSite: string | null;
  ga4Property: string | null;
  ga4PropertyName: string | null;
  connectedAt: string | null;
  lastSyncAt: string | null;
  lastSyncStatus: string | null;
  lastSyncError: string | null;
};
export type SyncResult = { status: string; synced: string[]; errors: string[] };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function googleApi<T = unknown>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  let res: Response;
  try {
    res = await fetch("/.netlify/functions/google-api", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token ?? ""}` },
      body: JSON.stringify({ action, ...body }),
    });
  } catch {
    throw new ApiError(0, "Couldn't reach the server.");
  }
  const type = res.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) throw new ApiError(res.status === 404 ? 404 : res.status, "The Google functions aren't available here (they run on the live site, or locally with `netlify dev`).");
  const json = await res.json();
  if (!res.ok) throw new ApiError(res.status, json.error ?? "Request failed");
  return json as T;
}

export function useGoogleStatus() {
  return useQuery({
    queryKey: ["google", "status"],
    queryFn: () => googleApi<GoogleStatus>("status"),
    retry: false,
    staleTime: 30_000,
  });
}

export function useSnapshot<T>(source: InsightSource) {
  return useQuery({
    queryKey: ["seo", "snapshot", source],
    queryFn: async () => {
      const { data, error } = await supabase.from("seo_snapshots").select("created_at, data").eq("source", source).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data ? { at: data.created_at, data: data.data as unknown as T } : null;
    },
  });
}
export const useGsc = () => useSnapshot<GscSnapshot>("gsc");
export const useGa4 = () => useSnapshot<Ga4Snapshot>("ga4");

export function useDaily(source: "gsc" | "ga4", days = 365) {
  return useQuery({
    queryKey: ["seo", "daily", source, days],
    queryFn: async () => {
      const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
      const { data, error } = await supabase.from("seo_metrics_daily").select("date, metrics").eq("source", source).gte("date", since).order("date");
      if (error) throw error;
      return (data ?? []).map((r) => ({ date: r.date, ...(r.metrics as Record<string, number>) }));
    },
  });
}

export function useInsights() {
  return useQuery({
    queryKey: ["seo", "insights"],
    queryFn: async () => {
      const { data, error } = await supabase.from("seo_insights").select("*").order("last_seen_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return data as Insight[];
    },
  });
}

export function useUpdateInsight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<Insight> & { id: string }) => {
      const { error } = await supabase
        .from("seo_insights")
        .update({ ...patch, updated_at: new Date().toISOString(), ...(patch.status === "done" || patch.status === "dismissed" ? { resolved_at: new Date().toISOString() } : {}) })
        .eq("id", id);
      if (error) throw error;
    },
    onMutate: async ({ id, ...patch }) => {
      await qc.cancelQueries({ queryKey: ["seo", "insights"] });
      const before = qc.getQueryData<Insight[]>(["seo", "insights"]);
      qc.setQueryData<Insight[]>(["seo", "insights"], (rows) => rows?.map((r) => (r.id === id ? { ...r, ...patch } : r)));
      return { before };
    },
    onError: (_e, _v, ctx) => ctx?.before && qc.setQueryData(["seo", "insights"], ctx.before),
    onSettled: () => qc.invalidateQueries({ queryKey: ["seo", "insights"] }),
  });
}

export function useKeywords() {
  return useQuery({
    queryKey: ["seo", "keywords"],
    queryFn: async () => {
      const { data, error } = await supabase.from("seo_keywords").select("keyword").order("created_at");
      if (error) throw error;
      return (data ?? []).map((r) => r.keyword);
    },
  });
}

/** Sync both sources in parallel (one function call each, so neither hits the time limit). */
export function useSync() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const results = await Promise.allSettled([googleApi<SyncResult>("sync", { source: "gsc" }), googleApi<SyncResult>("sync", { source: "ga4" })]);
      const synced: string[] = [];
      const errors: string[] = [];
      for (const r of results) {
        if (r.status === "fulfilled") {
          synced.push(...r.value.synced);
          errors.push(...r.value.errors);
        } else errors.push((r.reason as Error).message);
      }
      return { synced, errors };
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["seo"] });
      qc.invalidateQueries({ queryKey: ["google", "status"] });
    },
  });
}

export function useRealtime(enabled: boolean) {
  return useQuery({
    queryKey: ["google", "realtime"],
    queryFn: () => googleApi<Realtime>("realtime"),
    enabled,
    refetchInterval: 45_000,
    retry: false,
  });
}

/** Store a browser-run check (crawl, speed, indexing) and update its findings. */
export async function saveCheck(source: InsightSource, data: unknown, items: InsightDraft[]) {
  const snap = await supabase.from("seo_snapshots").insert({ source, data: data as never });
  if (snap.error) throw snap.error;
  const { error } = await supabase.rpc("apply_seo_insights", { p_source: source, p_items: items as never });
  if (error) throw error;
}
