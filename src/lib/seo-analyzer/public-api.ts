// The free public SEO audit (/seo-audit): calls the seo-audit Netlify function, which enforces the
// limits set in /admin and ties every call to one audit. Analysis runs in the visitor's browser.
import { ApiError } from "@/lib/search-intel/client";
import type { AuditTransport, PollResult } from "./runner";
import type { Probe, Report, SerpResult } from "./types";

export async function auditApi<T = unknown>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/.netlify/functions/seo-audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, ...body }) });
  } catch {
    throw new ApiError(0, "We couldn't reach our server. Check your connection and try again.");
  }
  if (!(res.headers.get("content-type") ?? "").includes("application/json")) throw new ApiError(res.status, "The audit tool is temporarily unavailable. Please try again shortly.");
  const json = await res.json();
  if (!res.ok) throw new ApiError(res.status, json.error ?? "Something went wrong. Please try again.");
  return json as T;
}

export type PublicConfig = { enabled: boolean; maxPages: number; allowKeyword: boolean; psiKey?: string | null };
export type PublicAudit = { id: string; token: string; maxPages: number; keyword: string | null; cached: Report | null };

export const publicConfig = () => auditApi<PublicConfig>("config");
export const beginAudit = (input: { url: string; keyword?: string; location?: string; company_site?: string }) => auditApi<PublicAudit>("begin", input);

export function publicTransport(a: { id: string; token: string }, withSearch: boolean): AuditTransport {
  const auth = { id: a.id, token: a.token };
  return {
    probe: () => auditApi<Probe>("probe", auth),
    map: () => auditApi<{ links: { url: string }[] }>("map", auth).then((r) => r.links.map((l) => l.url)),
    search: withSearch ? () => auditApi<{ results: SerpResult[] }>("search", auth).then((r) => r.results) : undefined,
    start: (urls) => auditApi<{ id: string }>("start", { ...auth, urls }),
    poll: () => auditApi<PollResult>("poll", auth),
  };
}

export const finishAudit = (a: { id: string; token: string }, report: Report) => auditApi("finish", { id: a.id, token: a.token, report });
export const failAudit = (a: { id: string; token: string }) => auditApi("failed", { id: a.id, token: a.token }).catch(() => undefined);
export const unlockAudit = (a: { id: string; token: string }, lead: { name: string; email: string; phone?: string; company?: string }) => auditApi("unlock", { id: a.id, token: a.token, ...lead });
export const viewAudit = (a: { id: string; token: string }) => auditApi<{ report: Report; unlocked: boolean }>("view", { id: a.id, token: a.token });
export type FollowUp = "video" | "quote" | "recheck";
export const requestFollowUp = (a: { id: string; token: string }, kind: FollowUp) => auditApi("request", { id: a.id, token: a.token, kind });
