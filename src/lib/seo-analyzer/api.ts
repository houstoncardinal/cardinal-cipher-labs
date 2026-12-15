// Browser side of the SEO analyzer: calls the firecrawl-api Netlify function with the admin's
// session, runs an audit step by step, and saves finished reports to Supabase.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { ApiError } from "@/lib/search-intel/client";
import type { AuditTransport } from "./runner";
import type { FirecrawlStatus, Probe, Report, SerpResult } from "./types";

export { runAudit } from "./runner";

export async function firecrawlApi<T = unknown>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  let res: Response;
  try {
    res = await fetch("/.netlify/functions/firecrawl-api", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token ?? ""}` },
      body: JSON.stringify({ action, ...body }),
    });
  } catch {
    throw new ApiError(0, "Couldn't reach the server. Check your connection.");
  }
  const type = res.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) throw new ApiError(res.status, res.status === 404 ? "The analyzer runs on the live site (or locally with `netlify dev`)." : `The server didn't answer properly (${res.status}). Try again.`);
  const json = await res.json();
  if (!res.ok) throw new ApiError(res.status, json.error ?? "Request failed");
  return json as T;
}

// ── Key ──────────────────────────────────────────────────────────────────────────────────────────
export function useFirecrawlStatus() {
  return useQuery({ queryKey: ["firecrawl", "status"], queryFn: () => firecrawlApi<FirecrawlStatus>("status"), retry: false, staleTime: 60_000 });
}
export function useSaveFirecrawlKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => firecrawlApi<{ ok: true; remaining: number | null }>("save-key", { key }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["firecrawl"] }),
  });
}
export function useRemoveFirecrawlKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => firecrawlApi("remove-key"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["firecrawl"] }),
  });
}

// ── Saved reports ────────────────────────────────────────────────────────────────────────────────
export type AuditRow = { id: string; created_at: string; url: string; domain: string; keyword: string | null; score: number; pages: number; issues: number; source: string; status: string; lead_name: string | null; lead_email: string | null; lead_phone: string | null; lead_company: string | null; requests: { kind: string; at: string; due?: string }[] | null };
export function useAuditHistory() {
  return useQuery({
    queryKey: ["seo-audits"],
    queryFn: async () => {
      const { data, error } = await supabase.from("seo_audits").select("id, created_at, url, domain, keyword, score, pages, issues, source, status, lead_name, lead_email, lead_phone, lead_company, requests").neq("status", "running").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as unknown as AuditRow[];
    },
  });
}
export async function loadAudit(id: string) {
  const { data, error } = await supabase.from("seo_audits").select("report").eq("id", id).single();
  if (error) throw error;
  if (!data.report) throw new Error("This audit didn't finish, so there's no report.");
  return data.report as unknown as Report;
}
export async function saveAudit(r: Report) {
  const { data, error } = await supabase
    .from("seo_audits")
    .insert({ url: r.url, domain: r.domain, keyword: r.keyword, score: r.score, pages: r.stats.pagesScanned, issues: r.issues.length, report: r as unknown as Json })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}
export async function deleteAudit(id: string) {
  const { error } = await supabase.from("seo_audits").delete().eq("id", id);
  if (error) throw error;
}

// ── Admin transport: the firecrawl-api function, no limits ──────────────────────────────────────
export const adminTransport: AuditTransport = {
  probe: (url) => firecrawlApi<Probe>("probe", { url }),
  map: (url) => firecrawlApi<{ links: { url: string }[] }>("map", { url, limit: 400 }).then((r) => r.links.map((l) => l.url)),
  search: (query, location) => firecrawlApi<{ results: SerpResult[] }>("search", { query, location }).then((r) => r.results),
  start: (urls) => firecrawlApi<{ id: string }>("start", { urls }),
  poll: (id) => firecrawlApi("poll", { id }),
};

// ── PageSpeed key (Admin → Connections) ──────────────────────────────────────────────────────────
export type PageSpeedStatus = { configured: boolean; source?: "env" | "saved"; hint?: string };
export function usePageSpeedStatus() {
  return useQuery({ queryKey: ["pagespeed", "status"], queryFn: () => firecrawlApi<PageSpeedStatus>("pagespeed-status"), retry: false, staleTime: 60_000 });
}
export function useSavePageSpeedKey() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (key: string) => firecrawlApi("save-pagespeed", { key }), onSuccess: () => qc.invalidateQueries({ queryKey: ["pagespeed"] }) });
}
export function useRemovePageSpeedKey() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: () => firecrawlApi("remove-pagespeed"), onSuccess: () => qc.invalidateQueries({ queryKey: ["pagespeed"] }) });
}
