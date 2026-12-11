// AI & automation: a living system. Deep space black, violet-to-cyan light, a geometric sans. The
// hero pairs a Three.js neural sphere with a working assistant: pick a question and it answers
// clearly, with a citation. Previews show positioning, walkthroughs, trust, demos and AI search.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUp, Bot, Calendar, Check, Database, Eye, Globe, Lock, MessageSquare, Shield, Sparkles, UserCheck, Workflow } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, chip, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Scene3D } from "../Scene3D";
import { Btn, Click, Cursor, Field, Line, Tick } from "../mock";

const loadNeural = () => import("../three/neural");
const PRODUCT = "Lumen";

const QA = [
  { q: `What does ${PRODUCT} do?`, a: `${PRODUCT} reads incoming support tickets, drafts accurate replies from your help center, and sends them after a person approves anything sensitive.`, src: "lumen.ai/product" },
  { q: "Is my data used for training?", a: "No. Customer data stays in your workspace and isn't used to train shared models. You can export or delete it at any time.", src: "lumen.ai/trust" },
  { q: "Can I see it working?", a: "Yes. The interactive tour walks through a real ticket in two minutes, or you can book a live demo with a specialist.", src: "lumen.ai/tour" },
];

function Assistant() {
  const [k, setK] = useState(0);
  const [shown, setShown] = useState(QA[0].a);
  useEffect(() => {
    const full = QA[k].a;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(full);
    let n = 0;
    setShown("");
    const t = setInterval(() => {
      n += 3;
      setShown(full.slice(0, n));
      if (n >= full.length) clearInterval(t);
    }, 18);
    return () => clearInterval(t);
  }, [k]);
  return (
    <div className="max-w-xl overflow-hidden rounded-2xl border border-[#ebe6f7] bg-white/90 shadow-[0_40px_80px_-40px_rgba(76,29,149,0.35)] backdrop-blur-md">
      <div className="flex items-center gap-2 border-b border-[#ebe6f7] px-4 py-2.5 text-[11.5px] text-[#6f6a8c]">
        <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" /> Ask {PRODUCT} · demo
      </div>
      <div className="min-h-[124px] space-y-3 p-4">
        <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#f1edfb] px-3.5 py-2 text-[13px]">{QA[k].q}</div>
        <div className="flex gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#22d3ee] text-white">
            <Bot className="h-3.5 w-3.5" />
          </span>
          <div className="text-[13px] leading-relaxed text-[#2b2547]">
            {shown}
            {shown.length < QA[k].a.length && <span className="ix-caret ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[#c4b5fd]" />}
            {shown.length >= QA[k].a.length && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex w-fit items-center gap-1.5 rounded-full border border-[#ebe6f7] px-2.5 py-0.5 text-[11px] text-[#5f5a7a]">
                <Globe className="h-3 w-3" /> {QA[k].src}
              </motion.span>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-[#ebe6f7] p-3">
        {QA.map((x, n) => (
          <button key={x.q} type="button" onClick={() => setK(n)} className={cn("rounded-full border px-3 py-1.5 text-[12px] transition-colors", n === k ? "border-[#7c3aed] bg-[#7c3aed]/10 text-[#120f2b]" : "border-[#ebe6f7] text-[#5f5a7a] hover:text-[#120f2b]")}>
            {x.q}
          </button>
        ))}
        <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#22d3ee] text-white">
          <ArrowUp className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 lg:pb-44 lg:pt-40">
      <Container className="relative grid items-center gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="relative z-10">
          <HeroCopy
            {...props}
            bullets={false}
            h1Class="text-[2.5rem] leading-[1.0] sm:text-[3.6rem] xl:text-[4.25rem]"
            accentClass="bg-gradient-to-r from-[#7c3aed] via-[#0891b2] to-[#7c3aed] bg-clip-text text-transparent ix-shimmer"
            eyebrowClass={cn(chip, "[font-family:var(--i-mono)] text-[11.5px]")}
          />
        </div>
        <div className="relative">
          <Scene3D load={loadNeural} fallback={<div className="absolute inset-[15%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(139,92,246,0.55),rgba(34,211,238,0.15)_55%,transparent_70%)]" />} className="pointer-events-none mx-auto aspect-square w-full max-w-[660px] lg:-mr-16" />
          <div aria-hidden className="absolute right-[6%] top-[8%] hidden rounded-xl border border-[#ebe6f7] bg-white/90 shadow-lg px-3.5 py-2.5 backdrop-blur sm:block">
            <p className="i-mono text-[10px] uppercase tracking-[0.2em] text-[#6f6a8c]">Human in the loop</p>
            <p className="mt-1 flex items-center gap-2 text-[12.5px]">
              <UserCheck className="h-4 w-4 text-[#0891b2]" /> Sensitive replies approved
            </p>
          </div>
          <div className="relative z-10 -mt-24 sm:-mt-32 lg:absolute lg:-bottom-16 lg:-left-6 lg:mt-0 lg:w-[92%]">
            <Assistant />
          </div>
        </div>
      </Container>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-white text-[#120f2b] [--m-r:10px] [--i-accent:#8b5cf6]";
  if (i === 0)
    return (
      <div className={cn(wrap, "flex flex-col justify-center gap-6 px-14")}>
        <div className="rounded-2xl border border-[#ebe6f7] bg-[#faf9fe] p-6">
          <p className="i-mono text-[10.5px] uppercase tracking-[0.2em] text-[#db2777]">Before</p>
          <p className="relative mt-3 w-fit text-[22px] leading-snug text-[#6f6a8c]">
            The AI-native, agentic platform that leverages LLMs to supercharge synergistic workflows
            <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.7, duration: 0.8 }} className="absolute left-0 top-1/2 h-[2px] w-full origin-left bg-[#db2777]" />
          </p>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.7 }} className="rounded-2xl border border-[#8b5cf6]/40 bg-gradient-to-br from-[#8b5cf6]/15 to-[#22d3ee]/5 p-6 shadow-[0_30px_70px_-30px_rgba(139,92,246,0.7)]">
          <p className="i-mono text-[10.5px] uppercase tracking-[0.2em] text-[#0891b2]">After</p>
          <p className="i-display mt-3 text-[30px] leading-tight">{PRODUCT} answers support tickets for you, and asks before it sends anything sensitive.</p>
          <p className="mt-4 flex gap-6 text-[12px] text-[#5f5a7a]">
            <span>
              <b className="text-[#120f2b]">Who:</b> support teams
            </span>
            <span>
              <b className="text-[#120f2b]">Job:</b> resolve tickets
            </span>
            <span>
              <b className="text-[#120f2b]">Outcome:</b> faster replies
            </span>
          </p>
        </motion.div>
      </div>
    );
  if (i === 1)
    return (
      <div className={cn(wrap, "p-7")}>
        <div className="grid h-full grid-cols-[200px_1fr] overflow-hidden rounded-2xl border border-[#ebe6f7]">
          <div className="space-y-2 border-r border-[#ebe6f7] bg-[#faf9fe] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f6a8c]">Inbox</p>
            {["Refund not received", "Can't log in", "Change my plan", "Invoice question"].map((t, k) => (
              <div key={t} className={cn("rounded-lg p-2.5 text-[12px]", k === 0 ? "bg-[#8b5cf6]/20" : "text-[#6f6a8c]")}>
                {t}
                <Line w="80%" className="mt-1.5 text-[#120f2b]" />
              </div>
            ))}
          </div>
          <div className="relative p-6">
            <p className="text-[14px] font-semibold">Refund not received</p>
            <div className="mt-3 space-y-1.5 text-[#120f2b]">
              <Line w="90%" />
              <Line w="72%" />
            </div>
            <div className="mt-5 rounded-xl border border-[#8b5cf6]/40 bg-[#8b5cf6]/10 p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold text-[#7c3aed]">
                <Sparkles className="h-3.5 w-3.5" /> Suggested reply · from help article “Refund timelines”
              </p>
              <div className="mt-3 space-y-1.5 text-[#120f2b]">
                <Line w="96%" />
                <Line w="88%" />
                <Line w="60%" />
              </div>
              <div className="mt-4 flex gap-2">
                <Btn className="h-8 px-4 text-[11px]">Approve & send</Btn>
                <Btn solid={false} className="h-8 border-[#e2dcf3] px-4 text-[11px]">
                  Edit
                </Btn>
              </div>
            </div>
            <span className="absolute left-[28%] top-[58%] flex h-6 w-6 items-center justify-center rounded-full text-[#0891b2]">
              <span className="ix-pulse relative h-3 w-3 rounded-full bg-[#06b6d4]" />
            </span>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="absolute left-[33%] top-[47%] w-[230px] rounded-xl bg-[#120f2b] p-3.5 text-white shadow-2xl">
              <p className="i-mono text-[10px] text-[#8b5cf6]">Step 2 of 4</p>
              <p className="mt-1 text-[12.5px] font-semibold">Every reply cites the help article it came from.</p>
              <p className="mt-2 flex items-center justify-end gap-1 text-[11px] font-semibold">
                Next <ArrowRight className="h-3 w-3" />
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className={cn(wrap, "p-8")}>
        <p className="i-display text-[26px]">How {PRODUCT} handles your data</p>
        <div className="relative mt-8 flex items-center justify-between">
          {[
            [Database, "Your workspace"],
            [Lock, "Encrypted"],
            [Bot, "Model"],
            [UserCheck, "Human review"],
            [MessageSquare, "Reply sent"],
          ].map(([I, t], k) => {
            const Icon = I as typeof Lock;
            return (
              <div key={t as string} className="relative z-10 flex w-[120px] flex-col items-center text-center">
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: k * 0.15 }} className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e2dcf3] bg-gradient-to-br from-[#8b5cf6]/30 to-[#22d3ee]/10">
                  <Icon className="h-6 w-6 text-[#7c3aed]" />
                </motion.span>
                <p className="mt-3 text-[12px]">{t as string}</p>
              </div>
            );
          })}
          <svg className="absolute left-[60px] right-[60px] top-7 h-px w-[calc(100%-120px)]" preserveAspectRatio="none" viewBox="0 0 100 1">
            <path className="ix-flow" d="M0 0.5 H100" stroke="#67e8f9" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3">
          {[
            [Shield, "Not used to train shared models"],
            [Eye, "Every automated reply is logged"],
            [UserCheck, "People approve sensitive actions"],
            [Workflow, "Export or delete data anytime"],
          ].map(([I, t]) => {
            const Icon = I as typeof Lock;
            return (
              <div key={t as string} className="flex items-center gap-3 rounded-xl border border-[#ebe6f7] bg-[#faf9fe] px-4 py-3.5 text-[13px]">
                <Icon className="h-4 w-4 text-[#0891b2]" /> {t as string}
              </div>
            );
          })}
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "grid grid-cols-3 gap-4 p-8")}>
        {[0, 1, 2].map((s) => (
          <motion.div key={s} initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ delay: s * 0.9 }} className={cn("rounded-2xl border p-5", s === 2 ? "border-[#22c55e]/40 bg-[#22c55e]/10" : "border-[#ebe6f7] bg-[#faf9fe]")}>
            <p className="i-mono text-[10px] uppercase tracking-[0.18em] text-[#6f6a8c]">Step {s + 1}</p>
            {s === 0 && (
              <div className="mt-3 space-y-3">
                <p className="text-[15px] font-semibold">Book a demo</p>
                <div className="space-y-3 [&_label>span:last-child]:border-[#e2dcf3] [&_label>span:last-child]:bg-[#f5f2ff]">
                  <Field label="Work email" value="sam@company.com" />
                  <Field label="Team size" value="25–100" />
                </div>
                <Btn className="w-full">Continue</Btn>
              </div>
            )}
            {s === 1 && (
              <div className="mt-3">
                <p className="text-[15px] font-semibold">Pick a time</p>
                <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#6f6a8c]">
                  <Calendar className="h-3.5 w-3.5" /> Routed to your region's specialist
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {["Tue 10:00", "Tue 2:30", "Wed 11:00", "Thu 9:30"].map((t, k) => (
                    <span key={t} className={cn("rounded-lg border py-2 text-center text-[12px]", k === 2 ? "border-[#8b5cf6] bg-[#8b5cf6]/20" : "border-[#ebe6f7]")}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {s === 2 && (
              <div className="mt-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#22c55e] text-white">
                  <Check className="h-6 w-6" strokeWidth={3} />
                </span>
                <p className="mt-4 text-[16px] font-semibold">You're booked</p>
                <p className="mt-1 text-[12px] text-[#5f5a7a]">Wednesday at 11:00 · invite sent</p>
                <div className="mt-4 space-y-1.5 text-[#120f2b]">
                  <Line w="90%" />
                  <Line w="70%" />
                </div>
              </div>
            )}
          </motion.div>
        ))}
        <Cursor path={[[25, 78], [62, 60]]} />
        <Click at={[63, 62]} delay={2.3} />
      </div>
    );
  if (i === 4)
    return (
      <div className={cn(wrap, "p-8")}>
        <p className="i-display text-[26px]">A page for every problem buyers search</p>
        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            ["AI for support teams", "Resolve tier-1 tickets automatically"],
            ["AI for e-commerce", "Answer order questions 24/7"],
            ["AI for SaaS onboarding", "Guide new users in-app"],
            ["Reduce ticket backlog", "Clear the queue without hiring"],
            ["Help center automation", "Turn articles into answers"],
            [`${PRODUCT} vs. chatbots`, "What's actually different"],
          ].map(([t, d], k) => (
            <div key={t} className={cn("rounded-2xl border p-5", k === 0 ? "border-[#8b5cf6] bg-[#8b5cf6]/10" : "border-[#ebe6f7] bg-[#faf9fe]")}>
              <p className="text-[14px] font-semibold">{t}</p>
              <p className="mt-1 text-[12px] text-[#6f6a8c]">{d}</p>
              <p className="i-mono mt-4 text-[10.5px] text-[#0891b2]">/use-cases/{t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}</p>
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div className={cn(wrap, "grid grid-cols-[1.15fr_1fr] gap-6 p-8")}>
      <div className="rounded-2xl border border-[#ebe6f7] bg-[#faf9fe] p-6">
        <p className="flex items-center gap-2 text-[12px] text-[#6f6a8c]">
          <Sparkles className="h-4 w-4 text-[#7c3aed]" /> AI assistant
        </p>
        <p className="mt-4 ml-auto w-fit rounded-2xl rounded-br-md bg-[#f1edfb] px-3.5 py-2 text-[13px]">What's a good tool for automating support replies?</p>
        <div className="mt-4 text-[13px] leading-relaxed text-[#2b2547]">
          <p>
            Options include help-desk add-ons and dedicated tools like <b className="text-[#120f2b]">{PRODUCT}</b>, which drafts replies from your help center and requires approval for sensitive actions.
            <sup className="ml-0.5 rounded bg-[#8b5cf6]/30 px-1 text-[10px]">1</sup>
          </p>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#8b5cf6]/40 bg-[#8b5cf6]/10 p-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1edfb] text-[11px] font-bold">1</span>
          <div>
            <p className="text-[12.5px] font-semibold">How {PRODUCT} works</p>
            <p className="text-[11px] text-[#6f6a8c]">lumen.ai/product</p>
          </div>
        </div>
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f6a8c]">What makes it citable</p>
        <div className="mt-3 space-y-2.5">
          {["Plain, factual product descriptions", "Organization & product structured data", "Clear pages for each use case", "Consistent facts across the web"].map((t) => (
            <p key={t} className="flex items-center gap-3 text-[13px]">
              <Tick className="h-5 w-5" /> {t}
            </p>
          ))}
        </div>
        <pre className="i-mono mt-5 rounded-xl border border-[#ebe6f7] bg-[#f6f5fb] p-4 text-[11px] leading-[1.7] text-[#3e3860]">
          <span className="text-[#7c3aed]">"@type"</span>: <span className="text-[#15803d]">"SoftwareApplication"</span>,{"\n"}
          <span className="text-[#7c3aed]">"name"</span>: <span className="text-[#15803d]">"{PRODUCT}"</span>,{"\n"}
          <span className="text-[#7c3aed]">"applicationCategory"</span>: <span className="text-[#15803d]">"BusinessApplication"</span>
        </pre>
      </div>
    </div>
  );
}

export const ai: IndustryTheme = {
  key: "ai",
  fontHref: "https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
  vars: {
    "--i-bg": "#ffffff",
    "--i-fg": "#120f2b",
    "--i-muted": "#5c5778",
    "--i-accent": "#7c3aed",
    "--i-accent2": "#06b6d4",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#ebe8f4",
    "--i-soft": "#f7f6fc",
    "--i-display": "'Sora', system-ui, sans-serif",
    "--i-display-weight": "600",
    "--i-display-track": "-0.04em",
    "--i-body": "'Sora', system-ui, sans-serif",
    "--i-mono": "'JetBrains Mono', ui-monospace, monospace",
    "--i-r": "20px",
    "--i-btn": "999px",
    "--i-grain": "0.03",
  },
  Hero,
  Preview,
  stage: { url: "lumen.ai" },
  fixes: [1, 0, 2, 3],
  problemLabel: (i) => ["Trust gap", "Clarity gap", "Data questions", "Conversion gap"][i] ?? "",
  labels: {
    problems: { kicker: "Failure modes", title: "Why buyers hesitate on AI company websites", intro: "Skepticism, unclear positioning, data questions and weak demo flows. Select one to see the capability that fixes it." },
    capabilities: { kicker: "The workflow", title: "Websites that show the system working", intro: "Clear positioning, honest walkthroughs, trust pages and AI-search visibility, built so buyers understand your product and believe it." },
    research: "What the research says",
    work: "Work with AI and automation teams",
    pricing: { kicker: "Pricing", title: "Clear starting prices" },
    faq: "Questions AI companies ask",
    cta: { title: "Make your AI easy to understand and trust.", body: "Book a free consultation. We'll review your positioning and site, then send a written plan and fixed price." },
  },
  CtaArt: () => (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_0%,rgba(139,92,246,0.45),transparent_55%),radial-gradient(ellipse_at_100%_100%,rgba(34,211,238,0.25),transparent_50%)]" />
      <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(rgba(196,181,253,0.35) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
    </>
  ),
};
