// Results of the free SEO audit (/seo-audit).
// Free: score, area scores, a written summary, the Google preview and the top three issues.
// Unlocked with name + email (a lead): the roadmap, every issue with page-by-page fixes, AI search
// readiness, speed, competitors, pages, what's working, and one-click no-obligation next steps.
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Bot, CalendarClock, Check, ChevronDown, ClipboardCheck, Copy, FileText, Gauge, LayoutList, Link2, ListChecks, Loader2, Lock, Map as MapIcon,
  Phone, Printer, RotateCcw, Search, ShieldCheck, Sparkles, Trophy, Users, Video, X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/seo-analyzer/analyze";
import { EFFORT_LABEL, effortOf, keyStats, roadmap, serpPreview, summarize } from "@/lib/seo-analyzer/insights";
import type { FollowUp } from "@/lib/seo-analyzer/public-api";
import type { Issue, Report, Severity } from "@/lib/seo-analyzer/types";
import { contactHref } from "@/lib/contact-intent";
import { cn } from "@/lib/utils";

export const FREE_ISSUES = 3;
const SEV: Record<Severity, { label: string; chip: string; dot: string }> = {
  critical: { label: "Critical", chip: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
  high: { label: "High", chip: "bg-orange-50 text-orange-700 ring-orange-200", dot: "bg-orange-500" },
  medium: { label: "Medium", chip: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  low: { label: "Low", chip: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
};
const ORDER: Severity[] = ["critical", "high", "medium", "low"];
const path = (u: string) => {
  try {
    const x = new URL(u);
    return x.pathname + x.search || "/";
  } catch {
    return u;
  }
};
const color = (s: number) => (s >= 90 ? "#059669" : s >= 70 ? "#d97706" : "#e11d48");
export const verdict = (s: number) =>
  s >= 90 ? "Excellent. Your site is in great technical shape." : s >= 80 ? "A strong foundation with a few fixes to make." : s >= 70 ? "Decent, but these issues are likely costing you rankings." : s >= 60 ? "Several problems are holding your site back in search." : "Serious issues are keeping your site from ranking.";

export function ScoreDial({ score, grade, size = 168, caption }: { score: number; grade: string; size?: number; caption?: string }) {
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={caption != null ? `${score} out of 100` : `SEO score ${score} out of 100, grade ${grade}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef0f3" strokeWidth={size > 120 ? 12 : 8} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color(score)} strokeWidth={size > 120 ? 12 : 8} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-semibold tabular-nums tracking-tight text-gray-900" style={{ fontSize: Math.round(size * 0.29) }}>
          {score}
        </span>
        <span className="mt-0.5 text-center font-semibold leading-tight text-gray-500" style={{ fontSize: size > 120 ? 14 : 10 }}>
          {caption ?? `Grade ${grade}`}
        </span>
      </div>
    </div>
  );
}

const Chip = ({ s }: { s: Severity }) => (
  <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", SEV[s].chip)}>
    <span className={cn("h-1.5 w-1.5 rounded-full", SEV[s].dot)} /> {SEV[s].label}
  </span>
);

function IssueItem({ issue, open, onToggle }: { issue: Issue; open: boolean; onToggle: () => void }) {
  const area = CATEGORIES.find((c) => c.id === issue.category)?.label;
  return (
    <li id={`issue-${issue.id}`} className={cn("scroll-mt-36 rounded-2xl border bg-white transition-shadow print:break-inside-avoid", open ? "border-gray-300 shadow-[0_20px_40px_-30px_rgba(17,24,39,0.45)]" : "border-gray-200")}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left sm:p-5">
        <span className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:gap-3">
          <span className="sm:mt-0.5">
            <Chip s={issue.severity} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-gray-900">{issue.title}</span>
            <span className="mt-0.5 block text-sm text-gray-500">
              {area}
              {issue.pages.length > 0 && ` · ${issue.pages.length}${issue.of ? ` of ${issue.of}` : ""} page${issue.pages.length === 1 && !issue.of ? "" : "s"}`}
              {" · "}
              {EFFORT_LABEL[effortOf(issue)]}
            </span>
          </span>
        </span>
        <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-gray-400 transition-transform print:hidden", open && "rotate-180")} />
      </button>
      <div className={cn("border-t border-gray-100 px-4 pb-5 pt-4 text-[15px] leading-relaxed sm:px-5", open ? "block" : "hidden print:block")}>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">Why it matters</p>
            <p className="mt-1.5 text-gray-700">{issue.why}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">How to fix it</p>
            <p className="mt-1.5 text-gray-900">{issue.fix}</p>
          </div>
        </div>
        {issue.detail?.length ? (
          <ul className="mt-4 space-y-1 border-l-2 border-gray-200 pl-3 text-sm text-gray-600">
            {issue.detail.slice(0, 8).map((d) => (
              <li key={d} className="break-words">{d}</li>
            ))}
          </ul>
        ) : null}
        {issue.pages.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">Pages to fix</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {issue.pages.slice(0, 12).map((u) => (
                <li key={u}>
                  <a href={u} target="_blank" rel="noreferrer nofollow" className="inline-flex min-h-9 max-w-full items-center gap-1 break-all rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200">
                    {path(u)} <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                </li>
              ))}
              {issue.pages.length > 12 && <li className="px-1 py-1 text-xs text-gray-500">+{issue.pages.length - 12} more</li>}
            </ul>
          </div>
        )}
      </div>
    </li>
  );
}

function Section({ id, icon: Icon, title, sub, children, className }: { id?: string; icon?: typeof Search; title: string; sub?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-36 rounded-3xl border border-gray-200 bg-white p-5 sm:p-8 print:break-inside-avoid print:rounded-none print:border-0 print:px-0", className)}>
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-700 ring-1 ring-gray-100">
            <Icon className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0">
          <h3 className="font-display text-xl font-semibold text-gray-900 sm:text-2xl">{title}</h3>
          {sub && <p className="mt-1 text-sm text-gray-500">{sub}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const Mark = ({ ok }: { ok: boolean | null }) =>
  ok == null ? <span className="text-xs text-gray-400">n/a</span> : ok ? <Check className="h-4 w-4 text-emerald-600" aria-label="Passed" /> : <X className="h-4 w-4 text-rose-500" aria-label="Failed" />;

// ── Previews (free) ─────────────────────────────────────────────────────────────────────────────
function Previews({ report }: { report: Report }) {
  const p = serpPreview(report);
  if (!p) return null;
  return (
    <Section id="preview" icon={Search} title="How you look in Google and when shared" sub="A preview of your homepage's search result and link card, built from your own tags.">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_10px_30px_-24px_rgba(17,24,39,0.5)]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-400">Google search result</p>
          <div className="mt-3 flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-xs font-bold uppercase text-gray-600">{report.domain[0]}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm text-gray-900">{report.domain}</span>
              <span className="block truncate text-xs text-gray-500">{p.crumb}</span>
            </span>
          </div>
          <p className="mt-2 text-xl leading-snug text-[#1a0dab]">{p.title ?? <span className="text-rose-600">No title tag: Google will make one up</span>}</p>
          <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">{p.description ?? <span className="italic text-rose-600">No meta description: Google will pull random text from the page.</span>}</p>
          <ul className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 text-xs">
            <li className="flex items-center gap-2 text-gray-600">
              <Mark ok={!!p.title && !p.titleCut} /> {p.title ? (p.titleCut ? "Title is cut off in results; shorten it to about 60 characters." : "Title fits in search results.") : "Add a title tag."}
            </li>
            <li className="flex items-center gap-2 text-gray-600">
              <Mark ok={!p.descMissing} /> {p.descMissing ? "Add a meta description that sells the click." : "Has a meta description."}
            </li>
          </ul>
        </div>
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_10px_30px_-24px_rgba(17,24,39,0.5)]">
          <p className="px-5 pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-gray-400">Link preview (LinkedIn, iMessage, Slack)</p>
          <div className="mt-3 aspect-[1.91/1] bg-gray-100">
            {p.ogImage ? (
              <img src={p.ogImage} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-sm text-rose-600">
                <X className="h-5 w-5" /> No share image set
              </div>
            )}
          </div>
          <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
            <p className="text-xs uppercase text-gray-500">{report.domain}</p>
            <p className="truncate font-semibold text-gray-900">{p.ogTitle ?? "No title"}</p>
            <p className="line-clamp-1 text-sm text-gray-500">{p.ogDescription ?? ""}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}

// ── Lead gate ───────────────────────────────────────────────────────────────────────────────────
function LeadGate({ report, onUnlock }: { report: Report; onUnlock: (lead: { name: string; email: string; phone: string; company: string }) => Promise<void> }) {
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const more = Math.max(0, report.issues.length - FREE_ISSUES);
  const rm = roadmap(report);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("bot-field")) return;
    setState("sending");
    try {
      await onUnlock({ name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), phone: String(f.get("phone") ?? ""), company: String(f.get("company") ?? "") });
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  };
  const input = "h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-[15px] text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-gray-900";
  return (
    <div id="unlock" className="relative scroll-mt-28 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_40px_80px_-48px_rgba(17,24,39,0.5)] print:hidden">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-600" />
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:p-10">
        <div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Lock className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold leading-tight text-gray-900 sm:text-3xl">Unlock your full report, free</h3>
          <p className="mt-3 text-gray-600">No call, no credit card, no obligation. Your full report includes:</p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-gray-800">
            {[
              `Your fix-it roadmap: ${rm.now.length} fix${rm.now.length === 1 ? "" : "es"} for this week, ${rm.next.length} for this month`,
              more ? `${more} more issue${more === 1 ? "" : "s"}, each with a step-by-step fix and the exact pages` : "Step-by-step fixes and the exact pages to change",
              "Your AI search readiness: can ChatGPT and Perplexity read your site?",
              report.competitors.length ? "How you compare with the sites that rank for your keyword" : "Mobile speed and Core Web Vitals",
              `Everything already working (${report.passes.length} checks passed), plus a PDF to share`,
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <form onSubmit={submit} className="space-y-3 self-center">
          <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">Name</span>
              <input name="name" required autoComplete="name" className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">Work email</span>
              <input name="email" type="email" required autoComplete="email" className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">
                Phone <span className="font-normal text-gray-400">(optional)</span>
              </span>
              <input name="phone" type="tel" autoComplete="tel" className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">
                Company <span className="font-normal text-gray-400">(optional)</span>
              </span>
              <input name="company" autoComplete="organization" className={input} />
            </label>
          </div>
          <button type="submit" disabled={state === "sending"} className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 py-3.5 text-base font-semibold text-white shadow-[0_14px_30px_-14px_rgb(var(--brand-600)/0.7)] transition-colors hover:bg-brand-700 disabled:opacity-70">
            {state === "sending" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}
            {state === "sending" ? "Unlocking…" : "Show my full report"}
          </button>
          {state === "error" && <p className="text-sm text-rose-600">{error || "Something went wrong. Please try again."}</p>}
          <p className="flex items-start gap-2 text-xs leading-relaxed text-gray-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            Your report appears instantly. Hunain from our team may follow up once with ideas for your site. No spam, and we never share your details.
          </p>
        </form>
      </div>
    </div>
  );
}

// ── Next steps (no obligation) ──────────────────────────────────────────────────────────────────
const STEPS: { kind: FollowUp; icon: typeof Video; title: string; body: string; cta: string; done: string }[] = [
  { kind: "video", icon: Video, title: "Get a free video walkthrough", body: "A senior strategist records a 10-minute screen-share of your site, walking through these results and what we'd fix first.", cta: "Send me the video", done: "Requested. Your video arrives within 2 business days." },
  { kind: "quote", icon: ClipboardCheck, title: "Get a fixed price to fix it all", body: "A written, fixed-price quote to fix every issue in this report. Use it to decide, or hand it to your own developer.", cta: "Send me a quote", done: "Requested. Your quote arrives within 1 business day." },
  { kind: "recheck", icon: CalendarClock, title: "Free re-check in 30 days", body: "We'll re-run your audit in a month and send you what improved and what still needs work. Nothing to buy.", cta: "Remind me in 30 days", done: "You're set. We'll re-run your audit in 30 days." },
];

function NextSteps({ report, requested, onFollowUp, shareUrl }: { report: Report; requested: FollowUp[]; onFollowUp?: (k: FollowUp) => Promise<void>; shareUrl?: string | null }) {
  const [busy, setBusy] = useState<FollowUp | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  return (
    <section id="next" className="scroll-mt-28 rounded-3xl border border-gray-200 bg-gradient-to-b from-white to-gray-50/80 p-5 sm:p-8 print:hidden">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">Free next steps</p>
      <h3 className="mt-2 font-display text-2xl font-semibold text-gray-900 sm:text-3xl">Want a hand? Pick any of these. All free, none binding.</h3>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {STEPS.map((s) => {
          const done = requested.includes(s.kind);
          return (
            <div key={s.kind} className={cn("flex flex-col rounded-2xl border bg-white p-5", done ? "border-emerald-200" : "border-gray-200")}>
              <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", done ? "bg-emerald-50 text-emerald-600" : "bg-brand-50 text-brand-600")}>
                <s.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-lg font-semibold text-gray-900">{s.title}</p>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-gray-600">{s.body}</p>
              {done ? (
                <p className="mt-4 flex items-start gap-2 text-sm font-medium text-emerald-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" /> {s.done}
                </p>
              ) : onFollowUp ? (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={async () => {
                    setBusy(s.kind);
                    setErr(null);
                    try {
                      await onFollowUp(s.kind);
                    } catch (e) {
                      setErr((e as Error).message);
                    } finally {
                      setBusy(null);
                    }
                  }}
                  className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
                >
                  {busy === s.kind ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {s.cta}
                </button>
              ) : (
                <Link to={contactHref({ service: "seo-analytics", from: "/seo-audit" })} className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white hover:bg-gray-800">
                  {s.cta}
                </Link>
              )}
            </div>
          );
        })}
      </div>
      {err && <p className="mt-3 text-sm text-rose-600">{err}</p>}
      <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600">Working with a developer or a partner? Share the report or save it as a PDF.</p>
        <div className="flex flex-wrap gap-2">
          {shareUrl && (
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-gray-400"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Link2 className="h-4 w-4" />} {copied ? "Link copied" : "Copy share link"}
            </button>
          )}
          <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-gray-400">
            <Printer className="h-4 w-4" /> Save as PDF
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-400">
        Score {report.score}/100 · {report.issues.length} issues · checked {new Date(report.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
      </p>
    </section>
  );
}

// ── Full report sections ────────────────────────────────────────────────────────────────────────
function RoadmapView({ report, onOpen }: { report: Report; onOpen: (id: string) => void }) {
  const rm = roadmap(report);
  const [expanded, setExpanded] = useState<string[]>([]);
  const LIMIT = 6;
  const cols: { key: keyof typeof rm; title: string; sub: string }[] = [
    { key: "now", title: "This week", sub: "Highest impact for the effort" },
    { key: "next", title: "This month", sub: "Important, a little more work" },
    { key: "later", title: "When you can", sub: "Polish and long-term gains" },
  ];
  return (
    <Section id="roadmap" icon={MapIcon} title="Your fix-it roadmap" sub="Every issue, ordered by impact and effort. Tap one for the step-by-step fix.">
      <div className="grid gap-4 lg:grid-cols-3">
        {cols.map((c, ci) => (
          <div key={c.key} className="rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-lg font-semibold text-gray-900">
                <span className="mr-2 tabular-nums text-brand-600">0{ci + 1}</span>
                {c.title}
              </p>
              <span className="text-sm font-semibold tabular-nums text-gray-500">{rm[c.key].length}</span>
            </div>
            <p className="text-xs text-gray-500">{c.sub}</p>
            {rm[c.key].length ? (
              <ul className="mt-3 space-y-1.5">
                {(expanded.includes(c.key) ? rm[c.key] : rm[c.key].slice(0, LIMIT)).map((i) => (
                  <li key={i.id}>
                    <button type="button" onClick={() => onOpen(i.id)} className="flex w-full items-start gap-2.5 rounded-xl bg-white px-3 py-2.5 text-left text-sm text-gray-800 ring-1 ring-gray-100 transition-shadow hover:shadow-[0_8px_20px_-14px_rgba(17,24,39,0.45)]">
                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", SEV[i.severity].dot)} />
                      <span className="min-w-0 flex-1">{i.title}</span>
                    </button>
                  </li>
                ))}
                {rm[c.key].length > LIMIT && !expanded.includes(c.key) && (
                  <li>
                    <button type="button" onClick={() => setExpanded([...expanded, c.key])} className="flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-semibold text-brand-600 hover:bg-white print:hidden">
                      Show {rm[c.key].length - LIMIT} more
                    </button>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl bg-white px-3 py-2.5 text-sm text-gray-500 ring-1 ring-gray-100">Nothing here. Nice.</p>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

function AreaBreakdown({ report }: { report: Report }) {
  const passes = (id: string) => report.passes.filter((p) => p.category === id).length;
  return (
    <Section id="areas" icon={LayoutList} title="Score by area" sub="How each part of your SEO scores, weakest first, with the checks behind it.">
      <ul className="divide-y divide-gray-100">
        {report.categories
          .filter((c) => c.score != null)
          .sort((a, b) => a.score! - b.score!)
          .map((c) => (
            <li key={c.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3.5 sm:grid-cols-[200px_1fr_170px]">
              <span className="font-medium text-gray-900">{c.label}</span>
              <span className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-gray-100 sm:col-span-1 sm:row-start-auto">
                <span className="block h-full rounded-full" style={{ width: `${c.score}%`, background: color(c.score!) }} />
              </span>
              <span className="text-right text-sm text-gray-500">
                <span className="mr-2 font-display text-lg font-semibold tabular-nums" style={{ color: color(c.score!) }}>
                  {c.score}
                </span>
                {c.issues} to fix · {passes(c.id)} passed
              </span>
            </li>
          ))}
      </ul>
    </Section>
  );
}

function AiReadiness({ report }: { report: Report }) {
  const js = report.stats.jsDependence;
  const jsOk = !js || js.rendered <= 150 || js.raw >= js.rendered * 0.35;
  const bots = report.site.robots.bots;
  const rows: [string, boolean | null, string][] = [
    ["Content readable without JavaScript", jsOk, js ? `${js.raw.toLocaleString()} words in the raw HTML vs ${js.rendered.toLocaleString()} after JavaScript` : "Couldn't compare"],
    ["Structured data on your pages", report.stats.withSchema > 0, `${report.stats.withSchema} of ${report.stats.pagesScanned} pages marked up`],
    ["llms.txt guide for AI tools", report.site.llms ? true : null, report.site.llms ? "Present" : "Optional, but a quick win"],
    ["Business identity in schema", !report.issues.some((i) => i.id === "schema-sameas" || i.id === "schema-org" || i.id === "schema-none"), "Helps AI connect your site to your brand"],
  ];
  return (
    <Section id="ai" icon={Bot} title="AI search readiness" sub="Whether ChatGPT, Perplexity, Copilot and Google's AI Overviews can read and cite your site.">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {rows.map(([k, ok, d]) => (
            <div key={k} className="flex items-start gap-3 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100">
              <span className="mt-0.5">
                <Mark ok={ok} />
              </span>
              <span>
                <span className="block font-medium text-gray-900">{k}</span>
                <span className="text-sm text-gray-500">{d}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-2xl ring-1 ring-gray-100">
          <p className="bg-gray-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Crawler access in robots.txt</p>
          <ul className="divide-y divide-gray-100">
            {bots.map((b) => (
              <li key={b.bot} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="font-medium text-gray-900">{b.bot}</span>
                  <span className="block truncate text-xs text-gray-500">{b.purpose}</span>
                </span>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", b.allowed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>{b.allowed ? "Allowed" : "Blocked"}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function Speed({ report }: { report: Report }) {
  const sp = report.speed;
  const pct = (x?: number) => (x == null ? 0 : Math.round(x * 100));
  const vital = (label: string, v: string | null, good: boolean | null, target: string) => (
    <div className="rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={cn("mt-1 font-display text-2xl font-semibold tabular-nums", good == null ? "text-gray-400" : good ? "text-emerald-600" : "text-amber-600")}>{v ?? "n/a"}</p>
      <p className="text-xs text-gray-400">Target {target}</p>
    </div>
  );
  return (
    <Section id="speed" icon={Gauge} title="Mobile speed" sub={sp ? `Google PageSpeed Insights (mobile) for your homepage${sp.field ? ", including real Chrome user data" : ""}.` : "Google's speed test didn't respond this time."}>
      {sp ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ["Performance", sp.scores.performance],
                ["SEO", sp.scores.seo],
                ["Accessibility", sp.scores.accessibility],
                ["Best practices", sp.scores.bestPractices],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 ring-1 ring-gray-100">
                <ScoreDial score={pct(v)} grade="" caption="" size={96} />
                <span className="text-xs font-medium text-gray-600">{k}</span>
              </div>
            ))}
          </div>
          {(() => {
            const lcp = sp.field?.lcp ?? sp.lab?.lcp;
            const cls = sp.field?.cls ?? sp.lab?.cls;
            const inp = sp.field?.inp;
            return (
              <div className="grid gap-3 sm:grid-cols-3">
                {vital("Largest Contentful Paint", lcp ? `${(lcp / 1000).toFixed(1)}s` : null, lcp ? lcp <= 2500 : null, "≤ 2.5s")}
                {vital("Interaction delay (INP)", inp ? `${inp}ms` : null, inp ? inp <= 200 : null, "≤ 200ms")}
                {vital("Layout shift (CLS)", cls != null ? cls.toFixed(2) : null, cls != null ? cls <= 0.1 : null, "≤ 0.1")}
              </div>
            );
          })()}
          {sp.opportunities.length > 0 && (
            <ul className="divide-y divide-gray-100 rounded-2xl ring-1 ring-gray-100">
              {sp.opportunities.slice(0, 4).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <span className="text-gray-800">{o.title}</span>
                  {o.savingsMs ? <span className="shrink-0 font-semibold tabular-nums text-amber-700">save ~{(o.savingsMs / 1000).toFixed(1)}s</span> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="text-gray-600">You can run Google's test yourself at pagespeed.web.dev. We'll include speed in your walkthrough if you request one.</p>
      )}
    </Section>
  );
}

function Competition({ report }: { report: Report }) {
  if (!report.serp) return null;
  const best = report.pages.find((p) => p.url === report.keywordRows[0]?.url);
  const kw = report.keywordRows[0];
  const comps = report.competitors.filter((c) => !c.error);
  return (
    <Section id="competition" icon={Users} title={`Who ranks for "${report.keyword}"`} sub="A snapshot of current results. Positions vary by location and person.">
      <p className={cn("mb-4 rounded-2xl px-4 py-3 font-semibold", report.serp.ownPosition ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700")}>
        {report.serp.ownPosition ? `${report.domain} is at position ${report.serp.ownPosition}.` : `${report.domain} isn't in the top ${report.serp.results.length} results yet.`}
      </p>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ol className="min-w-0 space-y-2">
          {report.serp.results.slice(0, 10).map((r) => (
            <li key={r.url} className="flex gap-3 rounded-xl bg-gray-50 px-4 py-3">
              <span className="w-5 shrink-0 font-display font-semibold tabular-nums text-gray-400">{r.position}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-gray-900">{r.title || r.url}</span>
                <span className="block truncate text-xs text-emerald-700">{r.url}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="min-w-0 space-y-4">
          {kw && best && (
            <div className="overflow-hidden rounded-2xl ring-1 ring-gray-100">
              <p className="bg-gray-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Your best page for it: {path(best.url)}</p>
              <ul className="grid grid-cols-2 gap-px bg-gray-100 sm:grid-cols-3">
                {(
                  [
                    ["In the title", kw.inTitle],
                    ["In the H1", kw.inH1],
                    ["In the URL", kw.inUrl || path(best.url) === "/"],
                    ["In the intro", kw.inIntro],
                    ["In the description", kw.inDescription],
                  ] as const
                ).map(([k, ok]) => (
                  <li key={k} className="flex items-center gap-2 bg-white px-4 py-2.5 text-sm text-gray-800">
                    <Mark ok={ok} /> {k}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {comps.length > 0 && (
            <div className="overflow-x-auto rounded-2xl ring-1 ring-gray-100">
              <table className="w-full min-w-[420px] text-sm">
                <thead className="bg-gray-50 text-left text-xs text-gray-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Page</th>
                    <th className="px-3 py-2.5 font-semibold">Words</th>
                    <th className="px-3 py-2.5 font-semibold">Headings</th>
                    <th className="px-3 py-2.5 font-semibold">Schema</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {best && (
                    <tr className="bg-brand-50/50">
                      <td className="px-4 py-2.5 font-semibold text-gray-900">You</td>
                      <td className="px-3 py-2.5 tabular-nums">{best.words.toLocaleString()}</td>
                      <td className="px-3 py-2.5 tabular-nums">{best.headings.length}</td>
                      <td className="px-3 py-2.5">{best.schema.length ? "Yes" : "No"}</td>
                    </tr>
                  )}
                  {comps.map((c) => (
                    <tr key={c.url}>
                      <td className="px-4 py-2.5 text-gray-800">
                        #{c.position} {c.domain}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">{c.words.toLocaleString()}</td>
                      <td className="px-3 py-2.5 tabular-nums">{c.headings}</td>
                      <td className="px-3 py-2.5">{c.schema.length ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

function Pages({ report }: { report: Report }) {
  const [all, setAll] = useState(false);
  const rows = [...report.pages].sort((a, b) => b.issues.length - a.issues.length);
  return (
    <Section id="pages" icon={FileText} title="Page by page" sub="Every page we checked, most issues first.">
      <div className="overflow-x-auto rounded-2xl ring-1 ring-gray-100">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Page</th>
              <th className="px-3 py-2.5 font-semibold">Status</th>
              <th className="px-3 py-2.5 text-right font-semibold">Words</th>
              <th className="px-3 py-2.5 font-semibold">Title</th>
              <th className="px-3 py-2.5 text-right font-semibold">Issues</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(all ? rows : rows.slice(0, 8)).map((p) => (
              <tr key={p.url}>
                <td className="max-w-[260px] truncate px-4 py-2.5 font-medium text-gray-900">{path(p.url)}</td>
                <td className={cn("px-3 py-2.5 font-semibold tabular-nums", p.status >= 400 || !p.status ? "text-rose-600" : "text-emerald-600")}>{p.status || "—"}</td>
                <td className={cn("px-3 py-2.5 text-right tabular-nums", p.words < 300 ? "text-amber-600" : "text-gray-800")}>{p.words.toLocaleString()}</td>
                <td className="max-w-[220px] truncate px-3 py-2.5 text-gray-600">{p.title ?? <span className="text-rose-600">missing</span>}</td>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-gray-900">{p.issues.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 8 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand-600 print:hidden">
          {all ? "Show fewer" : `Show all ${rows.length} pages`}
        </button>
      )}
    </Section>
  );
}

const NAV = [
  { id: "summary", label: "Summary", icon: Sparkles },
  { id: "roadmap", label: "Roadmap", icon: MapIcon },
  { id: "preview", label: "Google preview", icon: Search },
  { id: "areas", label: "Score by area", icon: LayoutList },
  { id: "issues", label: "All issues", icon: ListChecks },
  { id: "ai", label: "AI readiness", icon: Bot },
  { id: "speed", label: "Speed", icon: Gauge },
  { id: "competition", label: "Competitors", icon: Users },
  { id: "pages", label: "Pages", icon: FileText },
  { id: "working", label: "What's working", icon: Trophy },
  { id: "next", label: "Next steps", icon: ArrowRight },
];

export function PublicReport({
  report,
  unlocked,
  onUnlock,
  onRestart,
  onFollowUp,
  requested = [],
  shareUrl,
}: {
  report: Report;
  unlocked: boolean;
  onUnlock: (lead: { name: string; email: string; phone: string; company: string }) => Promise<void>;
  onRestart: () => void;
  onFollowUp?: (k: FollowUp) => Promise<void>;
  requested?: FollowUp[];
  shareUrl?: string | null;
}) {
  const [open, setOpen] = useState<string | null>(report.issues[0]?.id ?? null);
  const [sev, setSev] = useState<Severity | "all">("all");
  const [active, setActive] = useState("summary");
  const [allPasses, setAllPasses] = useState(false);
  const counts = ORDER.map((s) => [s, report.issues.filter((i) => i.severity === s).length] as const);
  const summary = useMemo(() => summarize(report), [report]);
  const stats = useMemo(() => keyStats(report), [report]);
  const cta = contactHref({ service: "seo-analytics", from: "/seo-audit" });
  const nav = NAV.filter((n) => (n.id === "competition" ? !!report.serp : n.id === "working" ? report.passes.length > 0 : true));
  const shown = unlocked ? report.issues.filter((i) => sev === "all" || i.severity === sev) : report.issues.slice(0, FREE_ISSUES);
  const locked = unlocked ? [] : report.issues.slice(FREE_ISSUES, FREE_ISSUES + 4);

  useEffect(() => {
    if (!unlocked || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-30% 0px -60% 0px" });
    nav.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, report]);

  // Keep the active chip in view on phones
  useEffect(() => {
    if (!unlocked || window.innerWidth >= 1024) return;
    const chip = document.querySelector<HTMLElement>(`nav[aria-label="Report sections"].sticky a[href="#${active}"]`);
    const bar = chip?.closest("ul");
    if (chip && bar) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active, unlocked]);

  const openIssue = (id: string) => {
    setSev("all");
    setOpen(id);
    setTimeout(() => document.getElementById(`issue-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const hero = (
    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_40px_80px_-50px_rgba(17,24,39,0.45)] print:shadow-none">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-12 lg:p-10">
        <div className="flex justify-center">
          <ScoreDial score={report.score} grade={report.grade} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">SEO audit report</p>
          <h2 className="mt-2 break-words font-display text-3xl font-semibold leading-tight text-gray-900 sm:text-4xl">{report.domain}</h2>
          <p className="mt-2 text-lg text-gray-700">{verdict(report.score)}</p>
          <p className="mt-1 text-sm text-gray-500">
            {report.stats.pagesScanned} pages checked{report.keyword ? ` for "${report.keyword}"` : ""} · {new Date(report.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {counts.map(([s, c]) => (
              <span key={s} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1", c ? SEV[s].chip : "bg-gray-50 text-gray-400 ring-gray-200")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", c ? SEV[s].dot : "bg-gray-300")} /> {c} {SEV[s].label.toLowerCase()}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            {!unlocked && report.issues.length > FREE_ISSUES && (
              <a href="#unlock" className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
                <Lock className="h-4 w-4" /> Unlock the full report
              </a>
            )}
            <button type="button" onClick={onRestart} className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-800 hover:border-gray-400">
              <RotateCcw className="h-4 w-4" /> Audit another site
            </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px border-t border-gray-100 bg-gray-100 sm:grid-cols-5">
        {report.categories
          .filter((c) => c.score != null)
          .map((c) => (
            <div key={c.id} className="bg-white p-4 sm:p-5">
              <p className="truncate text-xs font-medium text-gray-500">{c.label}</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums" style={{ color: color(c.score!) }}>
                {c.score}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full" style={{ width: `${c.score}%`, background: color(c.score!) }} />
              </div>
            </div>
          ))}
      </div>
    </div>
  );

  const summaryCard = (
    <Section id="summary" icon={Sparkles} title="The short version" sub="Written from your results.">
      <div className="space-y-3 text-[17px] leading-relaxed text-gray-800">
        {summary.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100">
            <dt className="text-xs text-gray-500">{s.label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-gray-900">{s.value}</dd>
            <dd className="text-xs text-gray-400">{s.sub}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-gray-400">This audit scores what's on the website. Backlinks, reviews and your Google Business Profile also affect rankings and aren't measured here.</p>
    </Section>
  );

  const issuesCard = (
    <Section id="issues" icon={ListChecks} title={unlocked ? `All ${report.issues.length} issues` : "Your top issues"} sub={unlocked ? "Most important first. Tap any issue for why it matters, how to fix it and which pages are affected." : "The problems with the biggest impact on your rankings."}>
      {unlocked && report.issues.length > 0 && (
        <div className="-mt-1 mb-4 flex flex-wrap gap-1.5 print:hidden">
          {(["all", ...ORDER] as const).map((s) => {
            const n = s === "all" ? report.issues.length : report.issues.filter((i) => i.severity === s).length;
            if (s !== "all" && !n) return null;
            return (
              <button key={s} type="button" onClick={() => setSev(s)} className={cn("h-10 rounded-full px-4 text-sm font-semibold transition-colors", sev === s ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200")}>
                {s === "all" ? "All" : SEV[s].label} <span className="tabular-nums opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
      )}
      {report.issues.length ? (
        <ul className="space-y-2.5">
          {shown.map((i) => (
            <IssueItem key={i.id} issue={i} open={open === i.id} onToggle={() => setOpen(open === i.id ? null : i.id)} />
          ))}
        </ul>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-5 text-emerald-800">
          <Trophy className="h-6 w-6 shrink-0" />
          <p>
            <span className="font-semibold">No issues found.</span> Your site passed every check we run. From here, rankings come from reviews, links and content, which is exactly what our SEO team works on.
          </p>
        </div>
      )}
      {locked.length > 0 && (
        <div className="relative mt-2.5 print:hidden">
          <ul aria-hidden className="select-none space-y-2.5 blur-[5px]">
            {locked.map((i) => (
              <li key={i.id} className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5">
                <span className={cn("h-6 w-16 rounded-full ring-1", SEV[i.severity].chip)} />
                <span className="h-4 flex-1 rounded bg-gray-200" />
              </li>
            ))}
          </ul>
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white/20 via-white/70 to-white">
            <a href="#unlock" className="inline-flex h-11 items-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white shadow-lg">
              <Lock className="h-4 w-4" /> {report.issues.length - FREE_ISSUES} more issue{report.issues.length - FREE_ISSUES === 1 ? "" : "s"} in your full report
            </a>
          </div>
        </div>
      )}
    </Section>
  );

  const ctaBand = (
    <div className="relative overflow-hidden rounded-3xl bg-gray-950 px-6 py-10 text-white sm:px-10 sm:py-12 print:hidden">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-500" />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <h3 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">{report.issues.length ? "Rather have us fix it?" : "Ready to turn a healthy site into more customers?"}</h3>
          <p className="mt-3 max-w-xl text-white/70">Our Houston team fixes everything in this report, then builds the reviews, links and content that move rankings. A free 20-minute call gets you a fixed-price plan, with no pressure to buy.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Link to={cta} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 font-semibold text-white transition-colors hover:bg-brand-600">
            Book a free strategy call <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="tel:+12819017016" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 font-semibold text-white transition-colors hover:bg-white/10">
            <Phone className="h-4 w-4" /> (281) 901-7016
          </a>
        </div>
      </div>
    </div>
  );

  if (!unlocked) {
    return (
      <div className="space-y-6">
        {hero}
        {summaryCard}
        {issuesCard}
        <LeadGate report={report} onUnlock={onUnlock} />
        <Previews report={report} />
        {ctaBand}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {hero}
      {/* Phones & tablets: sticky section chips (on desktop the menu is the left column) */}
      <nav aria-label="Report sections" className="sticky top-[72px] z-20 -mx-4 border-b border-gray-200 bg-gray-50/95 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden print:hidden">
        <ul className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {nav.map((n) => (
            <li key={n.id} className="shrink-0">
              <a href={`#${n.id}`} className={cn("inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors", active === n.id ? "bg-gray-900 text-white" : "bg-white text-gray-600 ring-1 ring-gray-200")}>
                <n.icon className="h-3.5 w-3.5" /> {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8">
        <nav aria-label="Report sections" className="hidden lg:block print:hidden">
          <ul className="sticky top-24 space-y-0.5">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors", active === n.id ? "bg-white text-gray-900 shadow-sm ring-1 ring-gray-200" : "text-gray-500 hover:text-gray-900")}>
                  <n.icon className={cn("h-4 w-4", active === n.id ? "text-brand-600" : "text-gray-400")} /> {n.label}
                </a>
              </li>
            ))}
            <li className="pt-3">
              <button type="button" onClick={() => window.print()} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-900">
                <Printer className="h-4 w-4 text-gray-400" /> Save as PDF
              </button>
            </li>
            {shareUrl && (
              <li>
                <button type="button" onClick={() => void navigator.clipboard?.writeText(shareUrl)} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-900">
                  <Copy className="h-4 w-4 text-gray-400" /> Copy share link
                </button>
              </li>
            )}
          </ul>
        </nav>
        <div className="min-w-0 space-y-6">
          {summaryCard}
          <RoadmapView report={report} onOpen={openIssue} />
          <Previews report={report} />
          <AreaBreakdown report={report} />
          {issuesCard}
          <AiReadiness report={report} />
          <Speed report={report} />
          <Competition report={report} />
          <Pages report={report} />
          {report.passes.length > 0 && (
            <Section id="working" icon={Trophy} title="What's already working" sub={`${report.passes.length} checks passed`}>
              <ul className="grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
                {(allPasses ? report.passes : report.passes.slice(0, 12)).map((p) => (
                  <li key={p.id} className="flex items-start gap-2 text-gray-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {p.title}
                  </li>
                ))}
              </ul>
              {report.passes.length > 12 && !allPasses && (
                <button type="button" onClick={() => setAllPasses(true)} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand-600 print:hidden">
                  Show all {report.passes.length} passed checks
                </button>
              )}
            </Section>
          )}
          <NextSteps report={report} requested={requested} onFollowUp={onFollowUp} shareUrl={shareUrl} />
          {ctaBand}
        </div>
      </div>
    </div>
  );
}
