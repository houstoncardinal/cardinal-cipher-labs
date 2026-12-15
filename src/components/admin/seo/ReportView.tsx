// A finished SEO audit: overview, issues, pages, search & competitors, technical.
import { useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, Download, ExternalLink, Minus, Search, X } from "lucide-react";
import { Panel, Pill, SEVERITY } from "@/components/admin/intel/ui";
import { CATEGORIES, SEV_ORDER } from "@/lib/seo-analyzer/analyze";
import { download, toMarkdown } from "@/lib/seo-analyzer/export";
import type { CategoryId, Issue, PageSummary, Report, Severity } from "@/lib/seo-analyzer/types";
import { cn } from "@/lib/utils";

const path = (u: string) => {
  try {
    const x = new URL(u);
    return (x.pathname + x.search) || "/";
  } catch {
    return u;
  }
};
const tone = (s: number | null) => (s == null ? "text-muted-foreground" : s >= 90 ? "text-emerald-600 dark:text-emerald-400" : s >= 70 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400");
const bar = (s: number) => (s >= 90 ? "bg-emerald-500" : s >= 70 ? "bg-amber-500" : "bg-rose-500");
const catLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

function ScoreRing({ score, grade, size = 132 }: { score: number; grade: string; size?: number }) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  const color = score >= 90 ? "#10b981" : score >= 70 ? "#f59e0b" : "#f43f5e";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`SEO score ${score} out of 100, grade ${grade}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="9" className="text-border" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="butt" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset 900ms ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-semibold tabular-nums text-foreground">{score}</span>
        <span className="text-xs font-semibold text-muted-foreground">Grade {grade}</span>
      </div>
    </div>
  );
}

function SevPill({ s }: { s: Severity }) {
  return (
    <Pill className={SEVERITY[s].tone}>
      <span className={cn("h-1.5 w-1.5 rounded-full", SEVERITY[s].dot)} /> {SEVERITY[s].label}
    </Pill>
  );
}

function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0 border border-border bg-background p-4">
      <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

const Yes = ({ ok }: { ok: boolean }) => (ok ? <Check className="h-4 w-4 text-emerald-500" aria-label="Yes" /> : <X className="h-4 w-4 text-rose-500" aria-label="No" />);

function PageLink({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 break-all text-foreground hover:text-primary hover:underline">
      {path(url)} <ArrowUpRight className="h-3 w-3 shrink-0 text-muted-foreground" />
    </a>
  );
}

// ── Issues ──────────────────────────────────────────────────────────────────────────────────────
function IssueCard({ issue, open, onToggle }: { issue: Issue; open: boolean; onToggle: () => void }) {
  const [all, setAll] = useState(false);
  return (
    <div className={cn("border bg-background", open ? "border-foreground/30" : "border-border")}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left">
        <SevPill s={issue.severity} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-foreground">{issue.title}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {catLabel(issue.category)}
            {issue.pages.length > 0 && ` · ${issue.pages.length}${issue.of ? ` of ${issue.of}` : ""} page${issue.pages.length === 1 && !issue.of ? "" : "s"}`}
          </span>
        </span>
        <ChevronDown className={cn("mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-border p-4 text-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Why it matters</p>
              <p className="mt-1 leading-relaxed text-foreground">{issue.why}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How to fix it</p>
              <p className="mt-1 leading-relaxed text-foreground">{issue.fix}</p>
            </div>
          </div>
          {issue.detail?.length ? (
            <ul className="space-y-1 border-l-2 border-border pl-3 text-muted-foreground">
              {issue.detail.map((d) => (
                <li key={d} className="break-words">{d}</li>
              ))}
            </ul>
          ) : null}
          {issue.pages.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Affected pages</p>
              <ul className="mt-1.5 space-y-1">
                {(all ? issue.pages : issue.pages.slice(0, 8)).map((u) => (
                  <li key={u} className="min-w-0">
                    <PageLink url={u} />
                  </li>
                ))}
              </ul>
              {issue.pages.length > 8 && (
                <button type="button" onClick={() => setAll(!all)} className="mt-2 text-xs font-semibold text-primary">
                  {all ? "Show fewer" : `Show all ${issue.pages.length}`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function IssuesTab({ report, initialCategory }: { report: Report; initialCategory: CategoryId | "all" }) {
  const [sev, setSev] = useState<Severity | "all">("all");
  const [cat, setCat] = useState<CategoryId | "all">(initialCategory);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = report.issues.filter((i) => (sev === "all" || i.severity === sev) && (cat === "all" || i.category === cat) && (!q || `${i.title} ${i.why} ${i.pages.join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...SEV_ORDER] as const).map((s) => {
            const count = s === "all" ? report.issues.length : report.issues.filter((i) => i.severity === s).length;
            return (
              <button key={s} type="button" onClick={() => setSev(s)} className={cn("inline-flex h-9 items-center gap-1.5 border px-3 text-sm font-medium", sev === s ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:bg-secondary")}>
                {s === "all" ? "All" : SEVERITY[s].label} <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value as CategoryId | "all")} className="h-9 border border-border bg-background px-2 text-sm text-foreground lg:ml-auto" aria-label="Filter by area">
          <option value="all">All areas</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <label className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search issues or URLs" className="h-9 w-full border border-border bg-background pl-8 pr-3 text-sm text-foreground lg:w-56" />
        </label>
      </div>
      {list.length ? (
        <div className="space-y-2">
          {list.map((i) => (
            <IssueCard key={i.id} issue={i} open={open === i.id} onToggle={() => setOpen(open === i.id ? null : i.id)} />
          ))}
        </div>
      ) : (
        <p className="border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No issues match these filters.</p>
      )}
    </div>
  );
}

// ── Pages ───────────────────────────────────────────────────────────────────────────────────────
type SortKey = "url" | "status" | "words" | "inbound" | "issues" | "title";
function PagesTab({ report }: { report: Report }) {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "issues", desc: true });
  const [open, setOpen] = useState<string | null>(null);
  const issueById = useMemo(() => new Map(report.issues.map((i) => [i.id, i])), [report]);
  const rows = [...report.pages].sort((a, b) => {
    const v = (p: PageSummary) => (sort.key === "url" ? path(p.url) : sort.key === "title" ? (p.title?.length ?? 0) : sort.key === "issues" ? p.issues.length : p[sort.key]);
    const x = v(a);
    const y = v(b);
    const c = typeof x === "string" ? x.localeCompare(String(y)) : (x as number) - (y as number);
    return sort.desc ? -c : c;
  });
  const Th = ({ k, children, className }: { k: SortKey; children: ReactNode; className?: string }) => (
    <th className={cn("px-3 py-2 text-left text-xs font-semibold text-muted-foreground", className)}>
      <button type="button" onClick={() => setSort({ key: k, desc: sort.key === k ? !sort.desc : k !== "url" })} className="inline-flex items-center gap-1 hover:text-foreground">
        {children} {sort.key === k && <ChevronDown className={cn("h-3 w-3", !sort.desc && "rotate-180")} />}
      </button>
    </th>
  );
  return (
    <div className="overflow-x-auto border border-border bg-background">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-border bg-secondary/50">
          <tr>
            <Th k="url">Page</Th>
            <Th k="status">Status</Th>
            <Th k="title">Title</Th>
            <Th k="words" className="text-right">Words</Th>
            <Th k="inbound" className="text-right">Links in</Th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Schema</th>
            <Th k="issues" className="text-right">Issues</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <PageRow key={p.url} p={p} open={open === p.url} onToggle={() => setOpen(open === p.url ? null : p.url)} issueById={issueById} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PageRow({ p, open, onToggle, issueById }: { p: PageSummary; open: boolean; onToggle: () => void; issueById: Map<string, Issue> }) {
  const tl = p.title?.length ?? 0;
  return (
    <>
      <tr onClick={onToggle} className={cn("cursor-pointer border-b border-border last:border-0 hover:bg-secondary/40", open && "bg-secondary/40")}>
        <td className="max-w-[280px] px-3 py-2.5">
          <span className="flex items-center gap-1.5">
            <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
            <span className="truncate font-medium text-foreground">{path(p.url)}</span>
          </span>
        </td>
        <td className="px-3 py-2.5">
          <span className={cn("font-semibold tabular-nums", p.status >= 400 || p.status === 0 ? "text-rose-600" : p.status >= 300 ? "text-amber-600" : "text-emerald-600")}>{p.status || "—"}</span>
          {p.noindex && <span className="ml-1.5 text-[11px] font-semibold text-rose-600">noindex</span>}
        </td>
        <td className="px-3 py-2.5">
          <span className={cn("tabular-nums", !tl ? "text-rose-600" : tl > 62 || tl < 30 ? "text-amber-600" : "text-muted-foreground")}>{tl ? `${tl} chars` : "missing"}</span>
        </td>
        <td className={cn("px-3 py-2.5 text-right tabular-nums", p.words < 300 ? "text-amber-600" : "text-foreground")}>{p.words.toLocaleString()}</td>
        <td className={cn("px-3 py-2.5 text-right tabular-nums", p.inbound === 0 ? "text-amber-600" : "text-foreground")}>{p.inbound}</td>
        <td className="px-3 py-2.5 text-xs text-muted-foreground">{p.schema.length ? p.schema.slice(0, 2).join(", ") + (p.schema.length > 2 ? ` +${p.schema.length - 2}` : "") : "—"}</td>
        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-foreground">{p.issues.length}</td>
      </tr>
      {open && (
        <tr className="border-b border-border bg-secondary/20">
          <td colSpan={7} className="px-4 py-4">
            <div className="grid gap-5 lg:grid-cols-2">
              <dl className="space-y-2 text-sm">
                <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all font-semibold text-primary hover:underline">
                  {p.url} <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                {[
                  ["Title", p.title ?? "—"],
                  ["Description", p.description ? `${p.description} (${p.description.length} chars)` : "—"],
                  ["H1", p.h1.join(" | ") || "—"],
                  ["Canonical", p.canonical ?? "—"],
                  ["Content", `${p.words.toLocaleString()} words${p.readability != null ? ` · reading ease ${p.readability}` : ""} · ${p.htmlKb} KB HTML`],
                  ["Links", `${p.internal} internal out · ${p.inbound} in (scanned pages) · ${p.external} external`],
                  ["Images", `${p.images} images · ${p.missingAlt} missing alt`],
                  ["Schema", p.schema.join(", ") || "none"],
                  ["Social", p.og ? "Open Graph title and image set" : "Open Graph incomplete"],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
                    <dt className="text-xs font-semibold text-muted-foreground">{k}</dt>
                    <dd className="break-words text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="space-y-4">
                {p.issues.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Issues on this page</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {p.issues.map((id) => {
                        const i = issueById.get(id);
                        return i ? (
                          <li key={id} className="flex items-start gap-2 text-sm">
                            <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", SEVERITY[i.severity].dot)} />
                            <span className="text-foreground">{i.title}</span>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </div>
                )}
                {p.headings.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Heading outline</p>
                    <ul className="mt-1.5 max-h-56 space-y-0.5 overflow-y-auto text-sm">
                      {p.headings.map((h, i) => (
                        <li key={i} className="truncate text-muted-foreground" style={{ paddingLeft: (h.level - 1) * 12 }}>
                          <span className="mr-1.5 font-mono text-[10px] font-semibold text-foreground/60">H{h.level}</span>
                          {h.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ── Search & competitors ────────────────────────────────────────────────────────────────────────
function SearchTab({ report }: { report: Report }) {
  const best = report.keywordRows[0];
  const bestPage = best ? report.pages.find((p) => p.url === best.url) : null;
  return (
    <div className="space-y-6">
      {report.serp ? (
        <Panel title={`Search results for "${report.keyword}"${report.location ? ` · ${report.location}` : ""}`} sub="Snapshot from Firecrawl search. Results vary by location and person, so confirm positions in Google Search Console.">
          <p className={cn("mb-4 text-sm font-semibold", report.serp.ownPosition ? "text-emerald-600" : "text-rose-600")}>
            {report.serp.ownPosition ? `${report.domain} appears at position ${report.serp.ownPosition}.` : `${report.domain} isn't in the top ${report.serp.results.length} results.`}
          </p>
          <ol className="space-y-2">
            {report.serp.results.map((r) => {
              let own = false;
              try {
                own = new URL(r.url).hostname.replace(/^www\./, "") === report.domain;
              } catch {
                /* ignore */
              }
              return (
                <li key={r.url} className={cn("flex gap-3 border p-3", own ? "border-emerald-500/50 bg-emerald-500/5" : "border-border")}>
                  <span className="w-6 shrink-0 font-display text-lg font-semibold tabular-nums text-muted-foreground">{r.position}</span>
                  <div className="min-w-0">
                    <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold text-foreground hover:text-primary hover:underline">{r.title || r.url}</a>
                    <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">{r.url}</p>
                    {r.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{r.description}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </Panel>
      ) : (
        <Panel title="Search results & competitors" sub="Run the audit with a keyword to see who ranks, how your pages are optimized for it and how you compare.">
          <p className="text-sm text-muted-foreground">No keyword was entered for this audit.</p>
        </Panel>
      )}

      {report.keywordRows.length > 0 && (
        <Panel title={`Which page targets "${report.keyword}"`} sub="Pages ranked by how clearly they signal the keyword. One page should own each important search.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  {["Page", "Score", "Title", "H1", "URL", "Intro", "Description", "Exact phrase"].map((h) => (
                    <th key={h} className="px-2 py-2 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.keywordRows.slice(0, 8).map((r) => (
                  <tr key={r.url} className="border-b border-border last:border-0">
                    <td className="max-w-[240px] truncate px-2 py-2 font-medium text-foreground">{path(r.url)}</td>
                    <td className={cn("px-2 py-2 font-semibold tabular-nums", tone(r.score))}>{r.score}</td>
                    {[r.inTitle, r.inH1, r.inUrl, r.inIntro, r.inDescription].map((v, i) => (
                      <td key={i} className="px-2 py-2"><Yes ok={v} /></td>
                    ))}
                    <td className="px-2 py-2 tabular-nums text-muted-foreground">{r.count} ({r.density}%)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {report.competitors.length > 0 && (
        <Panel title="You vs. the pages that rank" sub="Your best page for the keyword compared with the top organic competitors (directories and social sites excluded).">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  {["Page", "Rank", "Words", "Headings", "Images", "Internal links", "Reading ease", "Schema"].map((h) => (
                    <th key={h} className="px-2 py-2 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bestPage && (
                  <tr className="border-b border-border bg-primary/5">
                    <td className="max-w-[220px] truncate px-2 py-2 font-semibold text-foreground">You: {path(bestPage.url)}</td>
                    <td className="px-2 py-2 tabular-nums">{report.serp?.ownPosition ?? "—"}</td>
                    <td className="px-2 py-2 tabular-nums">{bestPage.words.toLocaleString()}</td>
                    <td className="px-2 py-2 tabular-nums">{bestPage.headings.length}</td>
                    <td className="px-2 py-2 tabular-nums">{bestPage.images}</td>
                    <td className="px-2 py-2 tabular-nums">{bestPage.internal}</td>
                    <td className="px-2 py-2 tabular-nums">{bestPage.readability ?? "—"}</td>
                    <td className="px-2 py-2 text-xs text-muted-foreground">{bestPage.schema.slice(0, 3).join(", ") || "—"}</td>
                  </tr>
                )}
                {report.competitors.map((c) => (
                  <tr key={c.url} className="border-b border-border last:border-0">
                    <td className="max-w-[220px] px-2 py-2">
                      <a href={c.url} target="_blank" rel="noreferrer" className="block truncate font-medium text-foreground hover:text-primary">{c.domain}</a>
                      <span className="block truncate text-xs text-muted-foreground">{c.title}</span>
                    </td>
                    <td className="px-2 py-2 tabular-nums">{c.position || "—"}</td>
                    {c.error ? (
                      <td colSpan={6} className="px-2 py-2 text-xs text-muted-foreground">Couldn't read this page ({c.error})</td>
                    ) : (
                      <>
                        <td className="px-2 py-2 tabular-nums">{c.words.toLocaleString()}</td>
                        <td className="px-2 py-2 tabular-nums">{c.headings}</td>
                        <td className="px-2 py-2 tabular-nums">{c.images}</td>
                        <td className="px-2 py-2 tabular-nums">{c.internal}</td>
                        <td className="px-2 py-2 tabular-nums">{c.readability ?? "—"}</td>
                        <td className="px-2 py-2 text-xs text-muted-foreground">{c.schema.slice(0, 3).join(", ") || "—"}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="What your content is about" sub="The most frequent terms and phrases across the scanned pages: roughly how search engines read your topical focus.">
        <div className="flex flex-wrap gap-2">
          {report.topTerms.map((t, i) => (
            <span key={t.term} className={cn("border px-2.5 py-1 text-sm", i < 6 ? "border-foreground/30 font-semibold text-foreground" : "border-border text-muted-foreground")}>
              {t.term} <span className="text-xs tabular-nums opacity-60">{t.count}</span>
            </span>
          ))}
        </div>
      </Panel>
    </div>
  );
}

// ── Technical ───────────────────────────────────────────────────────────────────────────────────
function Row({ k, v, ok }: { k: string; v: ReactNode; ok?: boolean | null }) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-2.5 text-sm last:border-0">
      <span className="mt-0.5 shrink-0">{ok == null ? <Minus className="h-4 w-4 text-muted-foreground" /> : <Yes ok={ok} />}</span>
      <span className="w-40 shrink-0 font-medium text-foreground">{k}</span>
      <span className="min-w-0 break-words text-muted-foreground">{v}</span>
    </div>
  );
}

function TechnicalTab({ report }: { report: Report }) {
  const s = report.site;
  const sp = report.speed;
  const pct = (x?: number) => (x == null ? "—" : Math.round(x * 100));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Crawling & indexing">
        <Row k="HTTPS" v={s.https ? "Served securely" : "Not secure"} ok={s.https} />
        <Row k="http:// redirect" v={s.httpRedirect} ok={/^30[18]/.test(s.httpRedirect) && s.httpRedirect.includes("https://")} />
        <Row k="Alternate host" v={s.altHost} ok={!/: 200$/.test(s.altHost)} />
        <Row k="404 handling" v={s.softNotFound ? "Missing pages return 200 (soft 404)" : "Missing pages return an error status"} ok={!s.softNotFound} />
        <Row k="robots.txt" v={s.robots.present ? (s.robots.blocksAll ? "Blocks the whole site" : "Present") : "Missing"} ok={s.robots.present && !s.robots.blocksAll} />
        <Row k="XML sitemap" v={s.sitemap.valid ? `${s.sitemap.count.toLocaleString()} ${s.sitemap.index ? "child sitemaps" : "URLs"} · ${s.sitemap.url}${s.sitemap.newestLastmod ? ` · newest ${s.sitemap.newestLastmod.slice(0, 10)}` : ""}` : `Not found (${s.sitemap.url})`} ok={s.sitemap.valid} />
        <Row k="Pages discovered" v={`${report.discovered.toLocaleString()} URLs found · ${report.stats.pagesScanned} scanned`} />
        <Row k="Server response" v={s.serverMs ? `${s.serverMs} ms for the homepage` : "—"} ok={s.serverMs ? s.serverMs < 1200 : null} />
      </Panel>

      <Panel title="AI search crawlers" sub="Who robots.txt lets in. Search bots decide AI-answer visibility; training bots are optional.">
        {s.robots.bots.map((b) => (
          <Row key={b.bot} k={b.bot} v={b.purpose} ok={b.allowed} />
        ))}
        <Row k="llms.txt" v={s.llms ? "Present" : "Not found (optional)"} ok={s.llms ? true : null} />
        {report.stats.jsDependence && (
          <Row k="Content without JS" v={`${report.stats.jsDependence.raw.toLocaleString()} words in raw HTML vs ${report.stats.jsDependence.rendered.toLocaleString()} rendered`} ok={report.stats.jsDependence.raw >= report.stats.jsDependence.rendered * 0.35} />
        )}
      </Panel>

      <Panel title="Mobile speed (Google PageSpeed)" sub={sp ? `${sp.url} · Lighthouse mobile${sp.field ? " + real-user Chrome data" : ""}` : "PageSpeed wasn't available for this audit."}>
        {sp ? (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ["Performance", sp.scores.performance],
                  ["SEO", sp.scores.seo],
                  ["Accessibility", sp.scores.accessibility],
                  ["Best practices", sp.scores.bestPractices],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="border border-border p-2 text-center">
                  <p className={cn("font-display text-2xl font-semibold tabular-nums", tone(v == null ? null : v * 100))}>{pct(v)}</p>
                  <p className="text-[11px] text-muted-foreground">{k}</p>
                </div>
              ))}
            </div>
            <div className="text-sm">
              {sp.field && <Row k="Real users (LCP / INP / CLS)" v={`${sp.field.lcp ? (sp.field.lcp / 1000).toFixed(1) + "s" : "—"} / ${sp.field.inp ? sp.field.inp + "ms" : "—"} / ${sp.field.cls?.toFixed(2) ?? "—"}${sp.field.origin ? " (whole site)" : ""}`} ok={sp.field.category ? sp.field.category === "FAST" : null} />}
              {sp.lab && <Row k="Lab (LCP / TBT / CLS)" v={`${sp.lab.lcp ? (sp.lab.lcp / 1000).toFixed(1) + "s" : "—"} / ${sp.lab.tbt ? Math.round(sp.lab.tbt) + "ms" : "—"} / ${sp.lab.cls?.toFixed(2) ?? "—"}`} ok={null} />}
            </div>
            {sp.opportunities.length > 0 && (
              <ul className="space-y-1 text-sm">
                {sp.opportunities.map((o) => (
                  <li key={o.id} className="flex justify-between gap-3 border-b border-border py-1.5 last:border-0">
                    <span className="text-foreground">{o.title}</span>
                    {o.savingsMs ? <span className="shrink-0 tabular-nums text-muted-foreground">~{(o.savingsMs / 1000).toFixed(1)}s</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Google's free PageSpeed service didn't answer in time. Run it again later or test at pagespeed.web.dev.</p>
        )}
      </Panel>

      <Panel title="Structured data found" sub={`${report.stats.withSchema} of ${report.stats.pagesScanned} pages have schema.org markup`}>
        {report.schemaInventory.length ? (
          <ul className="text-sm">
            {report.schemaInventory.map((t) => (
              <li key={t.type} className="flex justify-between border-b border-border py-1.5 last:border-0">
                <span className="font-medium text-foreground">{t.type}</span>
                <span className="tabular-nums text-muted-foreground">{t.pages} page{t.pages === 1 ? "" : "s"}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No structured data on any scanned page.</p>
        )}
      </Panel>

      {Object.keys(s.headers).length > 0 && (
        <Panel title="Homepage response headers" className="lg:col-span-2">
          <dl className="grid gap-x-6 text-sm sm:grid-cols-2">
            {Object.entries(s.headers).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[180px_minmax(0,1fr)] gap-2 border-b border-border py-1.5">
                <dt className="font-mono text-xs text-foreground">{k}</dt>
                <dd className="truncate font-mono text-xs text-muted-foreground" title={v}>{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}
    </div>
  );
}

// ── Overview ────────────────────────────────────────────────────────────────────────────────────
function Overview({ report, onCategory, onIssues }: { report: Report; onCategory: (c: CategoryId) => void; onIssues: () => void }) {
  const [allPasses, setAllPasses] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const top = report.issues.slice(0, 6);
  const sp = report.speed?.scores.performance;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {report.categories
          .filter((c) => c.score != null)
          .map((c) => (
            <button key={c.id} type="button" onClick={() => onCategory(c.id)} className="group min-w-0 border border-border bg-background p-4 text-left transition-colors hover:border-foreground/40">
              <p className="truncate text-xs font-medium text-muted-foreground">{c.label}</p>
              <p className={cn("mt-1 font-display text-2xl font-semibold tabular-nums", tone(c.score))}>{c.score}</p>
              <div className="mt-2 h-1 bg-secondary">
                <div className={cn("h-1", bar(c.score!))} style={{ width: `${c.score}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground group-hover:text-foreground">{c.issues ? `${c.issues} issue${c.issues === 1 ? "" : "s"} →` : "No issues"}</p>
            </button>
          ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Pages scanned" value={report.stats.pagesScanned} hint={`${report.discovered.toLocaleString()} discovered`} />
        <Stat label="Avg. words per page" value={report.stats.avgWords.toLocaleString()} />
        <Stat label="Pages with schema" value={`${report.stats.withSchema}/${report.stats.pagesScanned}`} />
        <Stat label="Images missing alt" value={report.stats.imagesMissingAlt} hint={`of ${report.stats.totalImages} images`} />
        <Stat label="Broken pages" value={report.stats.brokenPages} />
        <Stat label="Mobile speed" value={sp != null ? Math.round(sp * 100) : "—"} hint="PageSpeed performance" />
      </div>

      <Panel title="Fix these first" sub="The issues with the biggest impact, most important first." action={<button type="button" onClick={onIssues} className="text-sm font-semibold text-primary">All {report.issues.length} issues →</button>}>
        {top.length ? (
          <div className="space-y-2">
            {top.map((i) => (
              <IssueCard key={i.id} issue={i} open={open === i.id} onToggle={() => setOpen(open === i.id ? null : i.id)} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No issues found. Excellent work.</p>
        )}
      </Panel>

      {report.passes.length > 0 && (
        <Panel title="What's working" sub={`${report.passes.length} checks passed`}>
          <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {(allPasses ? report.passes : report.passes.slice(0, 12)).map((p) => (
              <li key={p.id} className="flex items-start gap-2 text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {p.title}
              </li>
            ))}
          </ul>
          {report.passes.length > 12 && (
            <button type="button" onClick={() => setAllPasses(!allPasses)} className="mt-3 text-xs font-semibold text-primary">
              {allPasses ? "Show fewer" : `Show all ${report.passes.length}`}
            </button>
          )}
        </Panel>
      )}
    </div>
  );
}

// ── Shell ───────────────────────────────────────────────────────────────────────────────────────
type Tab = "overview" | "issues" | "pages" | "search" | "technical";

export function ReportView({ report, onNew }: { report: Report; onNew?: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [copied, setCopied] = useState(false);
  const counts = SEV_ORDER.map((s) => [s, report.issues.filter((i) => i.severity === s).length] as const);
  const date = new Date(report.createdAt);
  const tabs: [Tab, string][] = [
    ["overview", "Overview"],
    ["issues", `Issues (${report.issues.length})`],
    ["pages", `Pages (${report.pages.length})`],
    ["search", report.keyword ? "Search & competitors" : "Content & keywords"],
    ["technical", "Technical"],
  ];

  return (
    <div className="space-y-6">
      <section className="border border-border bg-background p-5 sm:p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <ScoreRing score={report.score} grade={report.grade} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">SEO audit</p>
            <a href={report.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1.5 font-display text-2xl font-semibold text-foreground hover:text-primary sm:text-3xl">
              <span className="truncate">{report.domain}</span> <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
            </a>
            <p className="mt-1 text-sm text-muted-foreground">
              {date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} · {report.stats.pagesScanned} pages · {Math.round(report.durationMs / 1000)}s · ~{report.creditsUsed} Firecrawl credits
              {report.keyword ? ` · keyword "${report.keyword}"` : ""}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Scores what's on the website. Backlinks, reviews and Google Business Profile strength also drive rankings and aren't measured here.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {counts.map(([s, c]) => (
                <span key={s} className={cn("inline-flex items-center gap-1.5 border px-2 py-1 text-xs font-semibold", c ? SEVERITY[s].tone : "border-border text-muted-foreground")}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", c ? SEVERITY[s].dot : "bg-border")} /> {c} {SEVERITY[s].label.toLowerCase()}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:flex-col">
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(toMarkdown(report));
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy as Markdown"}
            </button>
            <button type="button" onClick={() => download(`seo-audit-${report.domain}-${report.createdAt.slice(0, 10)}.md`, toMarkdown(report), "text/markdown")} className="inline-flex h-9 items-center gap-2 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
              <Download className="h-4 w-4" /> Download report
            </button>
            {onNew && (
              <button type="button" onClick={onNew} className="inline-flex h-9 items-center gap-2 bg-foreground px-3 text-sm font-semibold text-background">
                New audit
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="-mx-1 flex gap-1 overflow-x-auto border-b border-border px-1" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              if (id === "issues") setCat("all");
            }}
            className={cn("-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold", tab === id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <Overview
          report={report}
          onIssues={() => (setCat("all"), setTab("issues"))}
          onCategory={(c) => {
            setCat(c);
            setTab("issues");
          }}
        />
      )}
      {tab === "issues" && <IssuesTab key={cat} report={report} initialCategory={cat} />}
      {tab === "pages" && <PagesTab report={report} />}
      {tab === "search" && <SearchTab report={report} />}
      {tab === "technical" && <TechnicalTab report={report} />}
    </div>
  );
}
