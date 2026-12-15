// /seo-audit: the free SEO audit tool. Any visitor audits a website (Firecrawl rendering + Google
// PageSpeed + 70+ checks, analyzed in their browser), sees the score, summary and top issues free, and
// unlocks the full report with their name and email, which arrives as a lead (Netlify email +
// /admin/leads). After unlocking: one-click, no-obligation follow-ups and a shareable report link.
// When an audit can't run (daily limit, a site that blocks crawlers) visitors can request a manual one.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Bot, Check, CheckCircle2, ChevronDown, Clock, FileSearch, Gauge, Globe, Image as ImageIcon, Link2, Loader2, LockOpen, Map as MapIcon, MapPin, Plus, Radar,
  Search, Send, ShieldCheck, Share2, Sparkles, Users, type LucideIcon,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { PublicReport, ScoreDial } from "@/components/seo-audit/PublicReport";
import { siteConfig } from "@/lib/seo-config";
import { faqSchema, webPageSchema } from "@/lib/site-schema";
import { submitLead } from "@/lib/leads";
import { postNetlifyForm } from "@/lib/contact-options";
import { trackEvent } from "@/lib/analytics";
import { contactHref } from "@/lib/contact-intent";
import { runAudit } from "@/lib/seo-analyzer/runner";
import { beginAudit, failAudit, finishAudit, publicConfig, publicTransport, requestFollowUp, unlockAudit, viewAudit, type FollowUp, type PublicConfig } from "@/lib/seo-analyzer/public-api";
import type { AuditStep, Report } from "@/lib/seo-analyzer/types";
import { cn } from "@/lib/utils";

const PATH = "/seo-audit";
const URL_ = `${siteConfig.url}${PATH}`;
const TITLE = "Free SEO Audit Tool: Check Your Website's SEO Score";
const DESCRIPTION = "Run a free SEO audit of any website in about a minute. We check 70+ ranking factors, AI search readiness and mobile speed, then show you exactly what to fix.";
const SESSION = "cc-seo-audit";

const CHECKS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: FileSearch, title: "Crawling & indexing", body: "robots.txt, XML sitemap, canonical tags, noindex, redirects, broken pages and soft 404s." },
  { icon: Search, title: "On-page SEO", body: "Titles, meta descriptions, headings and duplicates, plus how well a page targets your keyword." },
  { icon: Sparkles, title: "Content quality", body: "Thin pages, duplicate content, readability, and how your content depth compares with competitors." },
  { icon: Link2, title: "Internal linking", body: "Orphaned pages, dead ends, broken links and vague anchor text." },
  { icon: Share2, title: "Structured data", body: "Organization, LocalBusiness, Article and breadcrumb schema that powers rich results." },
  { icon: Gauge, title: "Speed & mobile", body: "Google PageSpeed scores, Core Web Vitals, render-blocking scripts and mobile setup." },
  { icon: Bot, title: "AI search readiness", body: "Whether ChatGPT, Perplexity and Copilot can crawl you, and whether your content needs JavaScript to appear." },
  { icon: ImageIcon, title: "Images", body: "Missing alt text, layout shift from images without dimensions, and outdated formats." },
  { icon: ShieldCheck, title: "Trust, security & local", body: "HTTPS, mixed content, security headers, About and Contact pages, click-to-call and author bylines." },
  { icon: Globe, title: "Social sharing", body: "Open Graph and X cards that control how your links look when people share them." },
];

const INSIDE: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Sparkles, title: "A plain-English summary", body: "What's working, what's hurting you most and how much can improve this week, written from your results." },
  { icon: MapIcon, title: "A fix-it roadmap", body: "Every issue sorted into this week, this month and later, by impact and effort, with the exact pages to change." },
  { icon: Search, title: "Your Google preview", body: "How your homepage looks in search results and when someone shares your link, and how to make people click." },
  { icon: Users, title: "You vs. who ranks", body: "Add a keyword to see the top results and how your best page compares with theirs." },
];

const FAQS = [
  { question: "Is this SEO audit really free?", answer: "Yes. Your score, a score for each of the 10 areas, a written summary and your top issues appear immediately with no sign-up. The full report, with every issue, a fix-it roadmap, the exact pages to fix and a printable PDF, is also free: just enter your name and email. There's no obligation to buy anything." },
  { question: "What does the audit check?", answer: "More than 70 factors across crawling and indexing, on-page SEO, content quality, internal linking, structured data, speed and mobile, AI search readiness, images, trust and security, and social sharing. If you add a keyword, it also shows who ranks for it and how your best page compares with theirs." },
  { question: "How is this different from other free SEO checkers?", answer: "Most free checkers read one page's raw HTML. This audit renders several pages in a real browser, the way Google does, then checks the site as a whole: duplicate titles, orphaned pages and broken internal links. It also checks AI search readiness (whether ChatGPT, Perplexity and Copilot can read your site), prioritizes every fix by impact and effort, and explains each one in plain English." },
  { question: "How long does it take?", answer: "Usually 30 to 90 seconds, depending on how fast your website responds. Keep the page open while it runs." },
  { question: "Will the audit affect my website?", answer: "No. It reads your public pages the way a visitor would, loading a handful of pages once. Nothing on your website changes." },
  { question: "Does a high score mean I'll rank #1?", answer: "No tool can promise that. This audit scores what's on your website. Rankings also depend on backlinks, reviews, your Google Business Profile and how strong your competitors are. A high score means your site isn't holding you back." },
  { question: "Can you fix the issues for me?", answer: "Yes. That's what we do every day for businesses in Houston and across the U.S. From your report you can request a fixed-price quote, a free video walkthrough or a free 30-day re-check with one click, none of which commits you to anything. Ongoing SEO plans start at $1,500 a month, month-to-month." },
  { question: "What happens to my information?", answer: "We keep your audit results so we can show you your report, and your name and email only if you unlock it. We don't sell or share your details, and we may follow up once about your results. See our privacy policy for details." },
];

const LABELS = {
  probe: "Checking your site's technical setup",
  map: "Finding your pages",
  scrape: "Reading your pages like Google does",
  speed: "Testing mobile speed with Google",
  analyze: "Scoring 70+ ranking factors",
};
const WEIGHT: Record<AuditStep["id"], number> = { probe: 10, map: 10, search: 8, scrape: 52, speed: 10, analyze: 10 };

type Lead = { name: string; email: string };
type Saved = { audit: { id: string; token: string }; report: Report; unlocked: boolean; lead?: Lead; requested?: FollowUp[]; shared?: boolean };

function progressOf(steps: AuditStep[]) {
  let total = 0;
  let done = 0;
  for (const s of steps) {
    if (s.state === "skipped") continue;
    total += WEIGHT[s.id];
    if (s.state === "done" || s.state === "error") done += WEIGHT[s.id];
    else if (s.state === "running") done += WEIGHT[s.id] * (s.id === "scrape" ? (s.progress ?? 0) * 0.9 : 0.35);
  }
  return total ? Math.min(99, Math.round((done / total) * 100)) : 2;
}

function Running({ url, steps }: { url: string; steps: AuditStep[] }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const t = setInterval(() => setElapsed(Math.round((Date.now() - t0) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);
  const pct = progressOf(steps);
  const list = steps.length ? steps.filter((s) => s.state !== "skipped") : [{ id: "probe", label: "Starting your audit", state: "running" } as AuditStep];
  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_40px_80px_-50px_rgba(17,24,39,0.45)]" aria-live="polite">
      <div className="flex items-center gap-5 border-b border-gray-100 p-5 sm:p-6">
        <div className="relative h-16 w-16 shrink-0">
          <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
            <circle cx="32" cy="32" r="27" fill="none" stroke="#eef0f3" strokeWidth="6" />
            <circle cx="32" cy="32" r="27" fill="none" stroke="rgb(var(--brand-600))" strokeWidth="6" strokeLinecap="round" strokeDasharray={169.6} strokeDashoffset={169.6 * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .7s ease" }} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-base font-semibold tabular-nums text-gray-900">{pct}%</span>
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold text-gray-900">Auditing {url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
          <p className="text-sm text-gray-500">
            {elapsed}s elapsed · usually 30–90 seconds. Keep this page open.
          </p>
        </div>
      </div>
      <ol className="space-y-3.5 p-5 sm:p-6">
        {list.map((s) => (
          <li key={s.id} className="flex items-start gap-3">
            <span className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full", s.state === "done" ? "bg-emerald-500 text-white" : s.state === "running" ? "bg-brand-50 text-brand-600" : s.state === "error" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-400")}>
              {s.state === "done" ? <Check className="h-3.5 w-3.5" /> : s.state === "running" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clock className="h-3 w-3" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn("text-[15px]", s.state === "pending" ? "text-gray-400" : "font-medium text-gray-900")}>{s.label}</p>
              {s.note && s.state !== "pending" && <p className="text-xs text-gray-500">{s.state === "error" ? "Skipped: we'll score without it" : s.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** When the tool can't run: capture the request instead of showing a dead end. */
function ManualAudit({ url, reason, onBack }: { url: string; reason: string; onBack: () => void }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("bot-field")) return;
    setState("sending");
    try {
      await submitLead({
        "form-name": "seo-audit",
        name: String(f.get("name") ?? ""),
        email: String(f.get("email") ?? ""),
        phone: String(f.get("phone") ?? ""),
        service: "SEO",
        needs: "Manual SEO audit requested",
        source_page: PATH,
        message: `Manual SEO audit requested for ${String(f.get("website") ?? url)}\nWhy the tool couldn't run it: ${reason}`,
      });
      trackEvent("generate_lead", { form_name: "seo-audit-manual", service: "SEO", source_page: PATH });
      setState("sent");
    } catch {
      setState("error");
    }
  };
  const input = "h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-[15px] text-gray-900 outline-none focus:border-gray-900";
  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-gray-200 bg-white p-6 shadow-[0_40px_80px_-50px_rgba(17,24,39,0.45)] sm:p-7">
      {state === "sent" ? (
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <p className="font-display text-lg font-semibold text-gray-900">Got it. A person will audit your site.</p>
            <p className="mt-1 text-gray-600">Expect your audit by email within one business day. Free, with no obligation.</p>
          </div>
        </div>
      ) : (
        <>
          <p className="font-display text-lg font-semibold text-gray-900">We'll run this one by hand, free</p>
          <p className="mt-1 text-sm text-gray-600">{reason}</p>
          <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
            <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">Website</span>
              <input name="website" defaultValue={url} required className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">Name</span>
              <input name="name" required autoComplete="name" className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-800">Email</span>
              <input name="email" type="email" required autoComplete="email" className={input} />
            </label>
            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center">
              <button type="submit" disabled={state === "sending"} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-70">
                {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send me a manual audit
              </button>
              <button type="button" onClick={onBack} className="inline-flex h-12 items-center justify-center px-4 text-sm font-semibold text-gray-600 hover:text-gray-900">
                Try a different website
              </button>
            </div>
            {state === "error" && <p className="text-sm text-rose-600 sm:col-span-2">That didn't go through. Call us at (281) 901-7016 instead.</p>}
          </form>
        </>
      )}
    </div>
  );
}

export default function SeoAuditTool() {
  const [cfg, setCfg] = useState<PublicConfig | null>(null);
  const [url, setUrl] = useState("");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [showKeyword, setShowKeyword] = useState(false);
  const [phase, setPhase] = useState<"idle" | "running" | "done" | "manual">("idle");
  const [steps, setSteps] = useState<AuditStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const results = useRef<HTMLDivElement>(null);
  const autoRun = useRef(false);
  const hp = useRef<HTMLInputElement>(null);

  const persist = (s: Saved | null) => {
    setSaved(s);
    try {
      if (s && !s.shared) sessionStorage.setItem(SESSION, JSON.stringify(s));
      else if (!s) sessionStorage.removeItem(SESSION);
    } catch {
      /* storage full or blocked: the report still shows */
    }
  };
  const scrollToResults = () => setTimeout(() => results.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);

  useEffect(() => {
    publicConfig().then(setCfg, () => setCfg({ enabled: false, maxPages: 10, allowKeyword: false }));
    const q = new URLSearchParams(window.location.search);
    if (q.get("url")) setUrl(q.get("url")!);
    if (q.get("keyword")) {
      setKeyword(q.get("keyword")!);
      setShowKeyword(true);
    }
    if (q.get("location")) setLocation(q.get("location")!);
    // Launched from another page (e.g. the SEO service page): start right away
    if (q.get("run") === "1" && q.get("url")) {
      autoRun.current = true;
      return;
    }
    // Shared report link
    const id = q.get("report");
    const key = q.get("key");
    if (id && key) {
      viewAudit({ id, token: key })
        .then((r) => {
          setSaved({ audit: { id, token: key }, report: r.report, unlocked: r.unlocked, shared: true });
          setPhase("done");
          trackEvent("seo_audit_shared_view", { score: r.report.score });
          scrollToResults();
        })
        .catch((e) => setError((e as Error).message));
      return;
    }
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION) ?? "null") as Saved | null;
      if (s?.report) {
        setSaved(s);
        setPhase("done");
      }
    } catch {
      /* ignore */
    }
  }, []);

  async function run(e?: FormEvent) {
    e?.preventDefault();
    if (!url.trim() || phase === "running") return;
    setError(null);
    persist(null);
    setPhase("running");
    setSteps([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
    trackEvent("seo_audit_start", { has_keyword: !!keyword.trim() });
    let audit: { id: string; token: string } | null = null;
    try {
      const begun = await beginAudit({ url, keyword: showKeyword ? keyword : "", location: showKeyword ? location : "", company_site: hp.current?.value ?? "" });
      audit = { id: begun.id, token: begun.token };
      let report = begun.cached;
      if (!report) {
        report = await runAudit({ url, keyword: begun.keyword ?? undefined, location, maxPages: begun.maxPages }, setSteps, publicTransport(audit, !!begun.keyword), {
          labels: { ...LABELS, search: `Looking up who ranks for "${begun.keyword}"` },
        });
        await finishAudit(audit, report).catch(() => undefined);
      }
      persist({ audit, report, unlocked: false, requested: [] });
      setPhase("done");
      trackEvent("seo_audit_complete", { score: report.score, issues: report.issues.length });
      scrollToResults();
    } catch (err) {
      if (audit) void failAudit(audit);
      const status = (err as { status?: number }).status ?? 0;
      setError((err as Error).message);
      // Limits, blocked or unreadable sites: offer a manual audit instead of a dead end
      setPhase([429, 503, 422, 502, 504].includes(status) ? "manual" : "idle");
    }
  }

  // Auto-run once the config has loaded (and the URL from the link is in state)
  useEffect(() => {
    if (!autoRun.current || !cfg || !url) return;
    autoRun.current = false;
    window.history.replaceState(null, "", PATH);
    if (cfg.enabled) void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg, url]);

  async function unlock(lead: { name: string; email: string; phone: string; company: string }) {
    if (!saved) return;
    const r = saved.report;
    const top = r.issues.slice(0, 5).map((i) => `- [${i.severity}] ${i.title}`).join("\n");
    await submitLead({
      "form-name": "seo-audit",
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      service: "SEO",
      needs: saved.shared ? "Free SEO audit (opened from a shared link)" : "Free SEO audit",
      source_page: PATH,
      message: `Free SEO audit of ${r.url}\nScore ${r.score}/100 (${r.grade}) · ${r.issues.length} issues (${r.issues.filter((i) => i.severity === "critical").length} critical, ${r.issues.filter((i) => i.severity === "high").length} high)${r.keyword ? `\nKeyword: "${r.keyword}"${r.serp ? ` · ${r.serp.ownPosition ? `ranks #${r.serp.ownPosition}` : "not in the top 10"}` : ""}` : ""}\n\nTop issues:\n${top || "- none"}\n\nFull report: ${siteConfig.url}/admin/seo-analyzer?audit=${saved.audit.id}`,
    });
    if (!saved.shared) await unlockAudit(saved.audit, lead).catch(() => undefined);
    trackEvent("generate_lead", { form_name: "seo-audit", service: "SEO", score: r.score, source_page: PATH });
    persist({ ...saved, unlocked: true, lead: { name: lead.name, email: lead.email }, requested: saved.requested ?? [] });
  }

  async function followUp(kind: FollowUp) {
    if (!saved?.lead) return;
    const r = saved.report;
    const label = { video: "Free video walkthrough", quote: "Fixed-price quote to fix the issues", recheck: "Free 30-day re-check" }[kind];
    await requestFollowUp(saved.audit, kind);
    await postNetlifyForm({
      "form-name": "seo-audit-request",
      name: saved.lead.name,
      email: saved.lead.email,
      request: label,
      website: r.url,
      score: String(r.score),
      message: `${saved.lead.name} (${saved.lead.email}) requested: ${label}\nSite: ${r.url} · score ${r.score}/100 · ${r.issues.length} issues\nReport: ${siteConfig.url}/admin/seo-analyzer?audit=${saved.audit.id}`,
    }).catch(() => undefined);
    trackEvent("seo_audit_follow_up", { kind, score: r.score });
    persist({ ...saved, requested: [...(saved.requested ?? []), kind] });
  }

  const restart = () => {
    persist(null);
    setPhase("idle");
    setSteps([]);
    setError(null);
    if (window.location.search) window.history.replaceState(null, "", PATH);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => document.getElementById("audit-url")?.focus(), 400);
  };

  const disabled = cfg ? !cfg.enabled : false;
  const field = "h-14 w-full rounded-2xl border border-gray-200 bg-white px-5 text-base text-gray-900 shadow-sm outline-none transition-colors placeholder:text-gray-400 focus:border-gray-900";
  const shareUrl = saved && saved.unlocked && !saved.shared ? `${siteConfig.url}${PATH}?report=${saved.audit.id}&key=${encodeURIComponent(saved.audit.token)}` : null;

  const schemas = [
    webPageSchema({ url: URL_, name: TITLE, description: DESCRIPTION }),
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${URL_}#app`,
      name: "Free SEO Audit Tool",
      url: URL_,
      description: DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (web browser)",
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      provider: { "@id": `${siteConfig.url}#organization` },
    },
    faqSchema(URL_, FAQS),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Free SEO audit", item: URL_ },
      ],
    },
  ];

  return (
    <>
      <SEOHead title={TITLE} description={DESCRIPTION} url={URL_} schemas={schemas} keywords={["free SEO audit", "SEO audit tool", "website SEO checker", "SEO score", "free website audit", "SEO analyzer", "check my website SEO", "AI search readiness", "free SEO audit Houston"]} />
      <div className="min-h-screen bg-white">
        <div className="print:hidden">
          <Header />
        </div>
        <main id="main">
          {/* ── Hero + tool ─────────────────────────────────────────────── */}
          <section className="relative overflow-hidden border-b border-gray-100 pb-14 pt-24 lg:pb-20 lg:pt-28 print:hidden">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -right-48 -top-48 h-[620px] w-[620px] rounded-full bg-brand-50/80 blur-3xl" />
              <div
                className="absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_65%)]"
                style={{ backgroundImage: "linear-gradient(rgb(var(--brand-200) / 0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--brand-200) / 0.5) 1px, transparent 1px)", backgroundSize: "56px 56px" }}
              />
            </div>
            <Container className="relative grid items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
              <div className="min-w-0">
                <nav aria-label="Breadcrumb" className="mb-5 text-sm text-gray-500">
                  <Link to="/" className="-my-2 inline-block py-2 hover:text-gray-900">Home</Link>
                  <span className="mx-1.5">/</span>
                  <span className="text-gray-900" aria-current="page">Free SEO audit</span>
                </nav>
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 py-1.5 pl-1.5 pr-4">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Radar className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm font-semibold text-gray-900">Free SEO audit tool</span>
                </span>
                <h1 className="mt-6 font-display text-4xl leading-[1.06] text-gray-900 sm:text-5xl xl:text-6xl">
                  See exactly what's holding your website back <span className="text-brand-600">on Google</span>
                </h1>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">
                  Get your SEO score in about a minute. We render your pages like Google does and check 70+ ranking factors, including whether AI search like ChatGPT can read your site, then show you what to fix first.
                </p>

                {phase === "running" ? (
                  <Running url={url} steps={steps} />
                ) : phase === "manual" ? (
                  <ManualAudit url={url} reason={error ?? "We couldn't run this audit automatically."} onBack={restart} />
                ) : (
                  <form onSubmit={run} className="mt-8 max-w-2xl">
                    <input ref={hp} type="text" name="company_site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                    <div className="flex flex-col gap-3 rounded-[1.25rem] border border-gray-200 bg-white p-2 shadow-[0_30px_60px_-40px_rgba(17,24,39,0.45)] sm:flex-row">
                      <label htmlFor="audit-url" className="sr-only">Website address</label>
                      <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
                        <Globe className="h-5 w-5 shrink-0 text-gray-400" />
                        <input id="audit-url" value={url} onChange={(e) => setUrl(e.target.value)} required inputMode="url" autoComplete="url" placeholder="yourwebsite.com" disabled={disabled} className="h-12 w-full min-w-0 bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-400 sm:h-14" />
                      </div>
                      <button type="submit" disabled={disabled} className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 text-base font-semibold text-white shadow-[0_14px_30px_-14px_rgb(var(--brand-600)/0.7)] transition-colors hover:bg-brand-700 disabled:opacity-60 sm:h-14">
                        Run free audit <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                    {(cfg?.allowKeyword ?? true) &&
                      (showKeyword ? (
                        <div className="mt-3 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
                          <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-gray-700">Keyword you want to rank for</span>
                            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. plumber houston" className={cn(field, "h-12 rounded-xl text-[15px]")} />
                          </label>
                          <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-gray-700">
                              Location <span className="font-normal text-gray-400">(optional)</span>
                            </span>
                            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Houston, Texas" className={cn(field, "h-12 rounded-xl text-[15px]")} />
                          </label>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setShowKeyword(true)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
                          <Plus className="h-4 w-4" /> Add a keyword to see who outranks you
                        </button>
                      ))}
                    {error && <p className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
                    {disabled && (
                      <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        The free audit tool is taking a short break.{" "}
                        <button type="button" onClick={() => (setError("The automatic tool is paused right now, so a person on our team will run your audit."), setPhase("manual"))} className="font-semibold underline">
                          Request a free manual audit
                        </button>{" "}
                        or call (281) 901-7016.
                      </p>
                    )}
                    <dl className="mt-6 grid max-w-xl grid-cols-4 divide-x divide-gray-200 rounded-2xl border border-gray-200 bg-white/70 py-3 text-center">
                      {[
                        ["70+", "checks"],
                        ["10", "areas"],
                        ["~60s", "to results"],
                        ["$0", "no sign-up"],
                      ].map(([v, l]) => (
                        <div key={l} className="px-2">
                          <dt className="sr-only">{l}</dt>
                          <dd className="font-display text-xl font-semibold tabular-nums text-gray-900 sm:text-2xl">{v}</dd>
                          <dd className="text-xs text-gray-500">{l}</dd>
                        </div>
                      ))}
                    </dl>
                  </form>
                )}
              </div>

              {/* Sample report */}
              <div aria-hidden className="relative hidden lg:block">
                <div className="rotate-1 rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_50px_100px_-50px_rgba(17,24,39,0.5)]">
                  <div className="flex items-center gap-5">
                    <ScoreDial score={74} grade="C" size={120} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">Example report</p>
                      <p className="mt-1 font-display text-xl font-semibold text-gray-900">yourbusiness.com</p>
                      <p className="mt-1 text-sm text-gray-500">Decent, but these issues are likely costing you rankings.</p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    {[
                      ["This week", 5],
                      ["This month", 7],
                      ["Later", 9],
                    ].map(([k, v]) => (
                      <div key={k as string} className="rounded-xl bg-gray-50 px-2 py-2.5 ring-1 ring-gray-100">
                        <p className="font-display text-xl font-semibold tabular-nums text-gray-900">{v}</p>
                        <p className="text-[11px] text-gray-500">{k}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 space-y-2">
                    {["Content only appears after JavaScript runs", "Several pages share the same title", "Pages have no meta description"].map((t, i) => (
                      <div key={t} className="flex items-center gap-2.5 rounded-xl bg-gray-50 px-3 py-2.5 text-sm text-gray-800">
                        <span className={cn("h-2 w-2 shrink-0 rounded-full", i === 0 ? "bg-orange-500" : "bg-amber-500")} /> {t}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-gray-100 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-400">Google preview</p>
                    <p className="mt-1 truncate text-[15px] text-[#1a0dab]">Your Business | Services in Houston, TX</p>
                    <p className="line-clamp-1 text-xs text-[#4d5156]">Add a meta description that sells the click…</p>
                  </div>
                </div>
                <div className="absolute -bottom-5 -left-6 flex items-center gap-2 rounded-full border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 shadow-lg">
                  <LockOpen className="h-4 w-4 text-emerald-600" /> Full report free
                </div>
              </div>
            </Container>
          </section>

          {/* ── Results ─────────────────────────────────────────────────── */}
          {phase === "done" && saved && (
            <section ref={results} className="scroll-mt-20 bg-gray-50/70 py-12 lg:py-16 print:bg-white print:py-0">
              <Container className="max-w-6xl">
                {saved.shared && (
                  <p className="mb-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-gray-600 ring-1 ring-gray-200 print:hidden">
                    <Share2 className="h-4 w-4 text-brand-600" /> Someone shared this report with you. <button type="button" onClick={restart} className="font-semibold text-brand-600 hover:underline">Audit your own site free</button>
                  </p>
                )}
                <PublicReport report={saved.report} unlocked={saved.unlocked} onUnlock={unlock} onRestart={restart} onFollowUp={saved.lead ? followUp : undefined} requested={saved.requested ?? []} shareUrl={shareUrl} />
              </Container>
            </section>
          )}

          {/* ── What's inside ───────────────────────────────────────────── */}
          <section className="py-16 lg:py-24 print:hidden">
            <Container>
              <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">What's in your report</p>
                  <h2 className="mt-3 font-display text-3xl leading-[1.12] text-gray-900 md:text-4xl">Not a list of errors. A plan.</h2>
                  <p className="mt-4 text-lg text-gray-600">Every audit is written for the person who has to act on it, whether that's you or your developer.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {INSIDE.map((c) => (
                    <div key={c.title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(17,24,39,0.5)]">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <c.icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 font-display text-lg font-semibold text-gray-900">{c.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-gray-600">{c.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Container>
          </section>

          {/* ── What it checks ──────────────────────────────────────────── */}
          <section className="border-t border-gray-100 bg-gray-50/70 py-16 lg:py-24 print:hidden">
            <Container>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">What the audit checks</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.12] text-gray-900 md:text-4xl lg:text-[2.75rem]">70+ checks across the 10 areas that decide rankings</h2>
                <p className="mt-4 text-lg text-gray-600">The same checklist our team uses when we take on a new SEO client, automated and explained in plain English.</p>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {CHECKS.map((c) => (
                  <div key={c.title} className="rounded-2xl border border-gray-100 bg-white p-5 transition-colors hover:border-brand-200">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <c.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-semibold text-gray-900">{c.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{c.body}</p>
                  </div>
                ))}
              </div>
            </Container>
          </section>

          {/* ── How it works ────────────────────────────────────────────── */}
          <section className="border-y border-gray-100 py-16 lg:py-24 print:hidden">
            <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">How it works</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.12] text-gray-900 md:text-4xl">An audit that sees your site the way Google does</h2>
                <p className="mt-4 text-lg text-gray-600">Most free checkers read one page of raw code. This one renders your pages in a real browser and checks the site as a whole.</p>
              </div>
              <ol className="space-y-4">
                {[
                  ["Discover", "We find your pages from your sitemap and links, and check robots.txt, redirects, HTTPS and how your server responds."],
                  ["Render and read", "Each page is loaded in a real browser, then compared with its raw HTML to see what Google, ChatGPT and other crawlers can actually read. Google PageSpeed measures mobile speed."],
                  ["Score and plan", "70+ checks produce a score for each area and a roadmap of fixes ordered by impact and effort, with why each one matters and exactly which pages to change."],
                ].map(([t, b], i) => (
                  <li key={t} className="flex gap-5 rounded-2xl border border-gray-100 bg-white p-6">
                    <span className="font-display text-2xl font-semibold tabular-nums text-brand-600">0{i + 1}</span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-gray-900">{t}</h3>
                      <p className="mt-1.5 leading-relaxed text-gray-600">{b}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* ── FAQ ─────────────────────────────────────────────────────── */}
          <section className="py-16 lg:py-24 print:hidden">
            <Container className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">FAQ</p>
                <h2 className="mt-3 font-display text-3xl leading-[1.12] text-gray-900 md:text-4xl">Free SEO audit questions, answered</h2>
                <p className="mt-4 text-gray-600">
                  Prefer a person? <Link to={contactHref({ service: "seo-analytics", from: PATH })} className="font-semibold text-brand-600 hover:underline">Talk to our SEO team</Link> or see our <Link to="/houston-seo-company" className="font-semibold text-brand-600 hover:underline">Houston SEO services</Link>.
                </p>
              </div>
              <div className="space-y-2">
                {FAQS.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.question} className={cn("overflow-hidden rounded-2xl border bg-white", open ? "border-gray-200 shadow-[0_20px_40px_-30px_rgba(17,24,39,0.4)]" : "border-gray-100")}>
                      <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)} className="flex w-full items-start gap-4 p-5 text-left md:p-6">
                        <span className="flex-1 font-semibold text-gray-900 md:text-lg">{f.question}</span>
                        <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-gray-400 transition-transform", open && "rotate-180")} />
                      </button>
                      {/* Answers stay in the HTML when collapsed so search engines read every one */}
                      <div className={cn("px-5 pb-6 text-[15px] leading-relaxed text-gray-600 md:px-6", !open && "hidden")}>{f.answer}</div>
                    </div>
                  );
                })}
              </div>
            </Container>
          </section>

          {/* ── Final CTA ───────────────────────────────────────────────── */}
          <section className="pb-16 lg:pb-24 print:hidden">
            <Container>
              <div className="relative overflow-hidden rounded-3xl bg-gray-950 px-6 py-12 text-center sm:px-12 lg:py-16">
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-500" />
                <h2 className="mx-auto max-w-3xl font-display text-3xl leading-tight text-white md:text-4xl lg:text-5xl">Find out what's holding your site back</h2>
                <p className="mx-auto mt-4 max-w-2xl text-white/60">Free, about a minute, and every issue comes with a plain-English fix.</p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <button type="button" onClick={() => (window.scrollTo({ top: 0, behavior: "smooth" }), setTimeout(() => document.getElementById("audit-url")?.focus(), 450))} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-7 font-semibold text-white transition-colors hover:bg-brand-600">
                    Run my free audit <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link to={contactHref({ service: "seo-analytics", from: PATH })} className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-7 font-semibold text-white transition-colors hover:bg-white/10">
                    <MapPin className="h-4 w-4" /> Talk to our Houston team
                  </Link>
                </div>
              </div>
            </Container>
          </section>
        </main>
        <div className="print:hidden">
          <Footer showCta={false} />
        </div>
      </div>
    </>
  );
}
