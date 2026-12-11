// Shared foundation for the bespoke industry pages: the theme contract, the page shell (fonts,
// palette, SEO) and the section system every industry page uses: facts, problems (each linked to
// the capability that solves it), an interactive capability explorer with live previews, research,
// work, pricing, FAQ, related services and the closing call to action.
//
// Design rules: each industry spends its boldness in the hero and the capability previews; the
// sections here stay quiet and structural (hairline grids, a strict 12-column layout, no decorative
// motion). Motion is reserved for things a visitor does: picking a problem, a capability, a FAQ.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type FC, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Check, Minus, Phone, Plus } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { siteConfig } from "@/lib/seo-config";
import { getService } from "@/lib/services-catalog";
import { industries } from "@/lib/industries";
import { contactHref, rememberService } from "@/lib/contact-intent";
import { houstonLinks, type LandingPage } from "@/lib/landing-pages";
import { startPageFor } from "@/lib/start-pages";
import { buildSchemas, crumbs } from "@/components/services/ClassicLandingLayouts";
import { cn } from "@/lib/utils";

export const EASE = [0.16, 1, 0.3, 1] as const;
export const rise = (i = 0, y = 24) =>
  ({
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.9, ease: EASE, delay: i * 0.06 },
  }) as const;

export type SectionProps = { page: LandingPage; cta: string };
export type PreviewProps = { i: number; page: LandingPage };

export type IndustryTheme = {
  key: string;
  fontHref: string;
  /** --i-bg, --i-fg, --i-muted, --i-accent, --i-accent-fg, --i-surface, --i-line, --i-soft, --i-display, --i-body, --i-r, --i-btn … */
  vars: Record<string, string>;
  dark?: boolean;
  Hero: FC<SectionProps>;
  /** Live preview of capability `i` (one per feature), shown in the capability explorer */
  Preview: FC<PreviewProps>;
  /** Frame around the preview stage ("browser" draws a browser window with this URL) */
  stage?: { url: string; variant?: "browser" | "bare" };
  /** Which capability (feature index) solves each problem */
  fixes: number[];
  /** Kept for older themes; no longer displayed */
  problemLabel?: (i: number) => string;
  Signature?: FC<SectionProps>;
  labels: {
    problems: { kicker: string; title: string; intro: string };
    capabilities: { kicker: string; title: string; intro: string };
    research: string;
    work: string;
    pricing: { kicker: string; title: string };
    faq: string;
    cta: { title: string; body: string };
  };
  /** Kept for older themes; no longer displayed */
  CtaArt?: FC;
};

// ── Explorer state (problems link into the capability explorer) ─────────────────────────────────
const ExplorerCtx = createContext<{ active: number; select: (i: number, from?: "problem" | "user") => void; go: (i: number) => void; touched: boolean }>({ active: 0, select: () => undefined, go: () => undefined, touched: false });
export const useExplorer = () => useContext(ExplorerCtx);

// ── Shell ───────────────────────────────────────────────────────────────────────────────────────
export function IndustryShell({ page, theme }: { page: LandingPage; theme: IndustryTheme }) {
  useEffect(() => rememberService(page.primaryService), [page.primaryService]);
  const cta = contactHref({ service: page.primaryService, from: page.path });
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const select = useCallback((i: number, from: "problem" | "user" = "user") => {
    setActive(i);
    setTouched(true);
    if (from === "problem") document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  const ctx = useMemo(() => ({ active, select, go: setActive, touched }), [active, select, touched]);
  const { Hero, Signature } = theme;
  const props = { page, cta };

  return (
    <>
      <SEOHead title={page.seo.title} description={page.seo.description} keywords={page.seo.keywords} schemas={buildSchemas(page)} url={`${siteConfig.url}${page.path}`} />
      <Helmet>
        <link rel="stylesheet" href={theme.fontHref} />
      </Helmet>
      <ExplorerCtx.Provider value={ctx}>
        <div className={cn("ix relative min-h-screen bg-[var(--i-bg)] text-[color:var(--i-fg)]", `ix-${theme.key}`)} style={theme.vars as CSSProperties}>
          <Header />
          <main className="ix-body">
            <Hero {...props} />
            <Facts page={page} />
            <Problems page={page} theme={theme} />
            <Capabilities page={page} theme={theme} />
            {Signature && <Signature {...props} />}
            <LongForm page={page} />
            <Considerations page={page} />
            <Research page={page} title={theme.labels.research} />
            <Pricing page={page} cta={cta} labels={theme.labels.pricing} />
            <Faq page={page} title={theme.labels.faq} cta={cta} />
            {page.kind === "houston" && <Areas page={page} />}
            <Explore page={page} />
            <Cta cta={cta} title={theme.labels.cta.title} body={theme.labels.cta.body} />
          </main>
          <Footer showCta={false} />
        </div>
      </ExplorerCtx.Provider>
    </>
  );
}

// ── Primitives ──────────────────────────────────────────────────────────────────────────────────
export function Crumbs({ page, className }: { page: LandingPage; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap items-center gap-x-2 text-[13px] text-[color:var(--i-muted)]", className)}>
      {crumbs(page).map((c, i, all) =>
        i < all.length - 1 ? (
          <span key={c.path} className="flex items-center gap-2">
            <Link to={c.path} className="transition-colors hover:text-[color:var(--i-fg)]">
              {c.name}
            </Link>
            <span className="opacity-40">/</span>
          </span>
        ) : (
          <span key={c.path} aria-current="page" className="text-[color:var(--i-fg)]">
            {c.name}
          </span>
        ),
      )}
    </nav>
  );
}

/** The page H1: a quiet descriptive line (the eyebrow) followed by the headline, set in one voice. */
export function H1({ page, className }: { page: LandingPage; className?: string; accentClass?: string; eyebrowClass?: string }) {
  return (
    <h1 className={className}>
      <span className="ix-eyebrow mb-6 block">{page.eyebrow}</span>
      <span className="sr-only">: </span>
      <span className="block [text-wrap:balance]">{page.headline}</span>
    </h1>
  );
}

/** Small pill (kept for themes that build their own labels). */
export const chip = "inline-flex w-fit items-center gap-2 rounded-full border border-[color:var(--i-line)] bg-[var(--i-surface)] px-3 py-1 text-[12px] font-medium text-[color:var(--i-fg)] [font-family:var(--i-body)]";

export function Kicker({ children, className }: { children: ReactNode; className?: string; index?: string }) {
  return <p className={cn("text-[14px] font-medium text-[color:var(--i-accent)]", className)}>{children}</p>;
}

export function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("i-display text-[2rem] leading-[1.08] [text-wrap:balance] md:text-[2.6rem] lg:text-[3rem]", className)}>{children}</h2>;
}

/** Section heading: the title on the left, its introduction beside it on wide screens. */
export function SectionHead({ title, intro, center, className }: { index?: string; kicker?: string; title: ReactNode; intro?: string; center?: boolean; className?: string }) {
  if (center)
    return (
      <div className={cn("mx-auto max-w-3xl text-center", className)}>
        <H2>{title}</H2>
        {intro && <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-[color:var(--i-muted)] [text-wrap:pretty]">{intro}</p>}
      </div>
    );
  return (
    <div className={cn("grid gap-5 lg:grid-cols-12 lg:gap-10", className)}>
      <H2 className={cn(intro ? "lg:col-span-7" : "lg:col-span-9")}>{title}</H2>
      {intro && <p className="max-w-xl text-[17px] leading-relaxed text-[color:var(--i-muted)] [text-wrap:pretty] lg:col-span-5 lg:pt-2">{intro}</p>}
    </div>
  );
}

export function Button({ to, children, variant = "solid", className }: { to: string; children: ReactNode; variant?: "solid" | "ghost"; className?: string }) {
  const base = "inline-flex h-12 items-center justify-center gap-2 rounded-[var(--i-btn)] px-6 text-[15px] font-semibold transition-[background-color,border-color,filter] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--i-accent)]";
  const styles = variant === "solid" ? "bg-[var(--i-accent)] text-[color:var(--i-accent-fg)] shadow-[0_1px_2px_rgba(16,24,40,0.12)] hover:brightness-[1.08]" : "border border-[color:var(--i-line)] bg-[var(--i-surface)] hover:border-[color:color-mix(in_srgb,var(--i-fg)_35%,transparent)]";
  if (to.startsWith("tel:"))
    return (
      <a href={to} className={cn(base, styles, className)}>
        {children}
      </a>
    );
  return (
    <Link to={to} className={cn(base, styles, className)}>
      {children}
    </Link>
  );
}

export const PhoneButton = ({ className }: { className?: string }) => (
  <Button to="tel:+12819017016" variant="ghost" className={className}>
    <Phone className="h-4 w-4 opacity-60" /> (281) 901-7016
  </Button>
);

export function HeroCopy({
  page,
  cta,
  h1Class,
  center,
  summaryClass,
}: SectionProps & { h1Class?: string; accentClass?: string; eyebrowClass?: string; center?: boolean; summaryClass?: string; bullets?: boolean }) {
  return (
    <div className={cn(center && "mx-auto text-center")}>
      <Crumbs page={page} className={cn("mb-10", center && "justify-center")} />
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
        <H1 page={page} className={cn("i-display", h1Class)} />
      </motion.div>
      <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.08 }} className={cn("mt-7 max-w-xl text-[17px] leading-relaxed text-[color:var(--i-muted)] [text-wrap:pretty] lg:text-[18px]", center && "mx-auto max-w-2xl", summaryClass)}>
        {page.summary}
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.16 }} className={cn("mt-10 flex flex-col gap-3 sm:flex-row", center && "justify-center")}>
        <Button to={cta}>Get a free consultation</Button>
        <PhoneButton />
      </motion.div>
    </div>
  );
}

/** Kept for themes that still reference it; the enterprise system doesn't paint hero backgrounds. */
export function HeroGlow(_: { grid?: boolean }) {
  return null;
}

/** Browser window frame for previews and hero mockups. */
export function Browser({ url, children, className, dark }: { url: string; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-[12px] border shadow-[0_1px_2px_rgba(16,24,40,0.06),0_24px_48px_-24px_rgba(16,24,40,0.22)]", dark ? "border-white/10 bg-[#0c0e14]" : "border-black/[0.09] bg-white", className)}>
      <div className={cn("flex items-center gap-2 border-b px-3.5 py-2.5", dark ? "border-white/10 bg-white/[0.03]" : "border-black/[0.06] bg-[#f8f8f9]")}>
        <span className="h-2.5 w-2.5 rounded-full bg-black/[0.12]" />
        <span className="h-2.5 w-2.5 rounded-full bg-black/[0.12]" />
        <span className="h-2.5 w-2.5 rounded-full bg-black/[0.12]" />
        <span className={cn("mx-auto flex items-center gap-1.5 rounded-md px-3 py-1 text-[10.5px]", dark ? "bg-white/[0.06] text-white/55" : "bg-black/[0.04] text-black/50")}>
          <svg viewBox="0 0 10 12" className="h-2.5 w-2.5" aria-hidden>
            <path d="M2 5V3.5a3 3 0 0 1 6 0V5M1.5 5h7v6h-7z" fill="none" stroke="currentColor" />
          </svg>
          {url}
        </span>
        <span className="w-10" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

/** Phone frame. */
export function PhoneFrame({ children, className, dark }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={cn("relative rounded-[38px] border-[7px] p-0 shadow-[0_30px_60px_-30px_rgba(16,24,40,0.45)]", dark ? "border-[#1b1d24] bg-[#0b0c10]" : "border-[#1d1d1f] bg-white", className)}>
      <div className="absolute left-1/2 top-2 z-10 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-[#1d1d1f]" />
      <div className="overflow-hidden rounded-[31px]">{children}</div>
    </div>
  );
}

/** A figure such as "$3,500" or "53%". (Kept as a component so themes can style it.) */
export function CountUp({ value, className }: { value: string; className?: string }) {
  return <span className={className}>{value}</span>;
}

/** Renders children at a fixed design size and scales them to the available width. */
export function Scaled({ w, h, children, className }: { w: number; h: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.7);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className={cn("relative w-full", className)} style={{ aspectRatio: `${w} / ${h}` }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: w, height: h, transform: `scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

const SECTION = "relative py-24 lg:py-32";
const RULE = "border-[color:var(--i-line)]";

// ── Facts ───────────────────────────────────────────────────────────────────────────────────────
function Facts({ page }: { page: LandingPage }) {
  if (!page.facts?.length) return null;
  return (
    <section aria-label="At a glance" className={cn("border-y bg-[var(--i-surface)]", RULE)}>
      <Container>
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {page.facts.map((f, i) => (
            <div key={f.label} className={cn("flex flex-col-reverse justify-end gap-2 py-8 lg:py-10", i % 2 === 1 && "border-l pl-6", i >= 2 && "border-t lg:border-t-0", i === 2 && "lg:border-l lg:pl-8", i > 0 && "lg:pl-8", RULE)}>
              <dt className="text-[14px] leading-snug text-[color:var(--i-muted)]">{f.label}</dt>
              <dd className="i-display text-[1.75rem] leading-none tabular-nums lg:text-[2.25rem]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

// ── Problems (each links to the capability that fixes it) ───────────────────────────────────────
function Problems({ page, theme }: { page: LandingPage; theme: IndustryTheme }) {
  const { select } = useExplorer();
  const L = theme.labels.problems;
  return (
    <section className={SECTION}>
      <Container>
        <SectionHead title={L.title} intro={L.intro} />
        <ul className={cn("mt-14 grid border-t md:grid-cols-2", RULE)}>
          {page.challenges.map((c, i) => {
            const fix = page.features[theme.fixes[i] ?? i];
            return (
              <li key={c} className={cn("border-b", i % 2 === 0 && "md:border-r", RULE)}>
                <button type="button" onClick={() => select(theme.fixes[i] ?? i, "problem")} className={cn("group flex h-full w-full flex-col justify-between gap-8 py-9 text-left lg:py-11", i % 2 === 0 ? "md:pr-10" : "md:pl-10")}>
                  <span className="i-display block max-w-[30ch] text-[1.3rem] leading-snug [text-wrap:balance] lg:text-[1.5rem]">{c}</span>
                  <span className="text-[14px] text-[color:var(--i-muted)]">
                    How we fix it: <span className="font-semibold text-[color:var(--i-fg)] underline decoration-[color:var(--i-line)] decoration-2 underline-offset-4 transition-colors group-hover:decoration-[color:var(--i-accent)]">{fix?.title}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

// ── Capability explorer ─────────────────────────────────────────────────────────────────────────
const DWELL = 7000;

function Capabilities({ page, theme }: { page: LandingPage; theme: IndustryTheme }) {
  const { active, select, go, touched } = useExplorer();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-30% 0px -30% 0px" });
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const auto = inView && !touched && !hover && !reduce;
  const n = page.features.length;
  const { Preview } = theme;
  const L = theme.labels.capabilities;

  // Auto-advance through the capabilities while the section is on screen, until someone picks one
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => go((active + 1) % n), DWELL);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, active, n]);

  const stage = (
    <div className="rounded-[calc(var(--i-r)+6px)] p-3 sm:p-6 lg:p-8 [background:color-mix(in_srgb,var(--i-accent)_7%,var(--i-surface))]">
      <Scaled w={800} h={550}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0">
            {theme.stage?.variant === "bare" ? (
              <Preview i={active} page={page} />
            ) : (
              <Browser url={theme.stage?.url ?? "yourcompany.com"} className="h-full">
                <div className="h-[513px] overflow-hidden">
                  <Preview i={active} page={page} />
                </div>
              </Browser>
            )}
          </motion.div>
        </AnimatePresence>
      </Scaled>
    </div>
  );

  return (
    <section id="capabilities" className={cn(SECTION, "scroll-mt-20 border-y bg-[var(--i-soft)]", RULE)}>
      <Container>
        <SectionHead title={L.title} intro={L.intro} />
        <div ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:hidden">{stage}</div>
          <div role="tablist" aria-label="Capabilities" className={cn("border-t lg:col-span-4", RULE)}>
            {page.features.map((f, i) => {
              const on = active === i;
              return (
                <button key={f.title} type="button" role="tab" aria-selected={on} onClick={() => select(i, "user")} className={cn("relative block w-full border-b py-5 pl-6 pr-2 text-left", RULE)}>
                  <span aria-hidden className="absolute bottom-[-1px] left-0 top-[-1px] w-[2px] bg-[var(--i-line)]">
                    {on && <motion.span key={`${i}-${auto}`} initial={{ scaleY: auto ? 0 : 1 }} animate={{ scaleY: 1 }} transition={{ duration: auto ? DWELL / 1000 : 0, ease: "linear" }} className="block h-full w-full origin-top bg-[var(--i-accent)]" />}
                  </span>
                  <span className={cn("flex items-center gap-3 text-[16px] font-semibold transition-colors", on ? "text-[color:var(--i-fg)]" : "text-[color:var(--i-muted)] hover:text-[color:var(--i-fg)]")}>
                    <f.icon className={cn("h-4 w-4 shrink-0", on ? "text-[color:var(--i-accent)]" : "opacity-60")} />
                    {f.title}
                  </span>
                  {/* Descriptions stay in the HTML for search engines; only the active one is open */}
                  <span className={cn("grid transition-[grid-template-rows] duration-300", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <span className="overflow-hidden">
                      <span className="block pl-7 pt-2 text-[15px] leading-relaxed text-[color:var(--i-muted)]">{f.description}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="hidden lg:col-span-8 lg:block">
            <div className="sticky top-28">{stage}</div>
          </div>
        </div>
      </Container>
    </section>
  );
}

// ── Long-form + considerations ──────────────────────────────────────────────────────────────────
function LongForm({ page }: { page: LandingPage }) {
  if (!page.sections?.length) return null;
  return (
    <>
      {page.sections.map((s) => (
        <section key={s.id} id={s.id} className={cn(SECTION, "scroll-mt-24")}>
          <Container>
            <SectionHead title={s.title} intro={s.intro} />
            <ul className={cn("mt-14 grid border-t md:grid-cols-3", RULE)}>
              {s.items.map((it, i) => (
                <li key={it.title} className={cn("flex flex-col py-8 md:py-10", i > 0 && "border-t md:border-l md:border-t-0 md:pl-8", i < s.items.length - 1 && "md:pr-8", RULE)}>
                  <h3 className="i-display text-[1.3rem] leading-snug">{it.title}</h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[color:var(--i-muted)]">{it.body}</p>
                  {it.href && (
                    <Link to={it.href} className="mt-6 w-fit text-[14px] font-semibold text-[color:var(--i-accent)] underline-offset-4 hover:underline">
                      {it.linkLabel ?? "Learn more"}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ))}
    </>
  );
}

function Considerations({ page }: { page: LandingPage }) {
  if (!page.considerations?.length) return null;
  return (
    <section className={cn(SECTION, "border-t", RULE)}>
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <H2>The details that matter</H2>
          <ul className="mt-10 space-y-3.5">
            {page.atAGlance.map((a) => (
              <li key={a} className="flex gap-3 text-[15px] leading-relaxed text-[color:var(--i-muted)]">
                <Check className="mt-1 h-4 w-4 shrink-0 text-[color:var(--i-accent)]" strokeWidth={2.4} />
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7">
          {page.considerations.map((c) => (
            <div key={c.title} className={cn("border-t py-7", RULE)}>
              <h3 className="text-[17px] font-semibold leading-snug">{c.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[color:var(--i-muted)]">{c.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

// ── Research ────────────────────────────────────────────────────────────────────────────────────
function Research({ page, title }: { page: LandingPage; title: string }) {
  if (!page.research?.length) return null;
  const cols = page.research.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2";
  return (
    <section className={cn(SECTION, "border-y bg-[var(--i-soft)]", RULE)}>
      <Container>
        <SectionHead title={title} />
        <div className={cn("mt-14 grid border-t", cols, RULE)}>
          {page.research.map((r, i) => (
            <figure key={r.label} className={cn("flex flex-col py-10", i > 0 && "border-t md:border-l md:border-t-0 md:pl-10", "md:pr-10", RULE)}>
              <p className="i-display text-[3.25rem] leading-none tabular-nums lg:text-[4rem]">{r.value}</p>
              <p className="mt-6 max-w-md flex-1 text-[17px] leading-relaxed [text-wrap:pretty]">{r.label}</p>
              <figcaption className="mt-6 text-[13px] text-[color:var(--i-muted)]">
                Source:{" "}
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[color:var(--i-fg)]">
                    {r.source}
                  </a>
                ) : (
                  r.source
                )}
                , {r.year}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

// ── Pricing ─────────────────────────────────────────────────────────────────────────────────────
function Pricing({ page, cta, labels }: { page: LandingPage; cta: string; labels: { kicker: string; title: string } }) {
  const start = startPageFor(page.primaryService);
  const cols = page.investment.length >= 3 ? "lg:grid-cols-3" : page.investment.length === 2 ? "lg:grid-cols-2" : "";
  return (
    <section id="pricing" className={cn(SECTION, "scroll-mt-24 border-t", RULE)}>
      <Container>
        <SectionHead title={labels.title} intro="Every project is scoped after a free consultation, and you approve a written, fixed price before any work begins." />
        <div className={cn("mt-14 grid overflow-hidden rounded-[var(--i-r)] border bg-[var(--i-surface)]", cols, RULE)}>
          {page.investment.map((inv, i) => (
            <div key={inv.label} className={cn("relative flex flex-col p-8 lg:p-10", i > 0 && "border-t lg:border-l lg:border-t-0", RULE)}>
              {i === 0 && <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-[var(--i-accent)]" />}
              <p className="text-[15px] font-semibold">{inv.label}</p>
              {i === 0 && <p className="mt-1 text-[13px] text-[color:var(--i-accent)]">Where most projects start</p>}
              <p className={cn("i-display text-[2.5rem] leading-none tabular-nums", i === 0 ? "mt-7" : "mt-[3.05rem]")}>{inv.value}</p>
              <p className="mt-5 flex-1 text-[15px] leading-relaxed text-[color:var(--i-muted)]">{inv.note}</p>
              <ul className={cn("mt-8 space-y-2.5 border-t pt-6 text-[14px]", RULE)}>
                {["Free consultation", "Written scope and fixed price"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[color:var(--i-accent)]" strokeWidth={2.4} /> {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button to={cta}>Get your free quote</Button>
          <Button to="/website-cost-calculator" variant="ghost">
            Estimate your website cost
          </Button>
          {start && (
            <Link to={start.path} className="text-[14px] font-semibold text-[color:var(--i-accent)] underline-offset-4 hover:underline sm:ml-4">
              How getting started works
            </Link>
          )}
        </div>
      </Container>
    </section>
  );
}

// ── FAQ ─────────────────────────────────────────────────────────────────────────────────────────
function Faq({ page, title, cta }: { page: LandingPage; title: string; cta: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className={cn(SECTION, "border-y bg-[var(--i-soft)]", RULE)}>
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <H2>{title}</H2>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[color:var(--i-muted)]">
            Don't see your question? Call{" "}
            <a href="tel:+12819017016" className="font-semibold text-[color:var(--i-fg)] underline-offset-4 hover:underline">
              (281) 901-7016
            </a>{" "}
            or{" "}
            <Link to={cta} className="font-semibold text-[color:var(--i-fg)] underline-offset-4 hover:underline">
              send us a message
            </Link>
            . We reply within one business day.
          </p>
        </div>
        <div className={cn("border-t lg:col-span-8", RULE)}>
          {page.faqs.map((f, i) => {
            const on = open === i;
            return (
              <div key={f.question} className={cn("border-b", RULE)}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : i)} className="flex w-full items-start gap-6 py-6 text-left">
                  <span className="flex-1 text-[17px] font-semibold leading-snug lg:text-[18px]">{f.question}</span>
                  {on ? <Minus className="mt-1 h-5 w-5 shrink-0 text-[color:var(--i-accent)]" /> : <Plus className="mt-1 h-5 w-5 shrink-0 opacity-50" />}
                </button>
                {/* Answers stay in the HTML when collapsed so search engines read every one */}
                <motion.div initial={false} animate={on ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden" aria-hidden={!on}>
                  <p className="max-w-2xl pb-7 pr-10 text-[15.5px] leading-relaxed text-[color:var(--i-muted)]">{f.answer}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function Areas({ page }: { page: LandingPage }) {
  return (
    <section className="relative py-20 lg:py-24">
      <Container className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 className="i-display text-[1.75rem] leading-tight lg:text-[2rem]">Houston and beyond</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[color:var(--i-muted)]">
            Headquartered at {siteConfig.contact.address.streetAddress}. We meet clients across greater Houston and work with businesses nationwide.
          </p>
        </div>
        {page.neighborhoods ? (
          <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-[15px] sm:grid-cols-3 lg:col-span-8 lg:grid-cols-4 lg:pt-2">
            {page.neighborhoods.map((n) => (
              <li key={n} className={cn("border-b pb-3", RULE)}>
                {n}
              </li>
            ))}
          </ul>
        ) : (
          <Link to="/houston-web-design" className="text-[17px] font-semibold text-[color:var(--i-accent)] underline-offset-4 hover:underline lg:col-span-8 lg:pt-2">
            Houston web design: where we work and how we meet clients
          </Link>
        )}
      </Container>
    </section>
  );
}

function Explore({ page }: { page: LandingPage }) {
  const related = page.related.map(getService);
  const siblings = page.kind === "houston" ? houstonLinks.filter((l) => l.href !== page.path) : industries.filter((i) => i.href !== page.path).map((i) => ({ label: i.name, href: i.href }));
  return (
    <section className={cn("relative border-t py-24 lg:py-28", RULE)}>
      <Container>
        <H2 className="lg:text-[2.4rem]">Related services</H2>
        <div className={cn("mt-12 grid border-t md:grid-cols-3", RULE)}>
          {related.map((s, i) => (
            <Link key={s.slug} to={s.path} className={cn("group flex flex-col py-8 md:py-10", i > 0 && "border-t md:border-l md:border-t-0 md:pl-8", "md:pr-8", RULE)}>
              <s.icon className="h-5 w-5 text-[color:var(--i-accent)]" />
              <h3 className="mt-6 text-[18px] font-semibold underline-offset-4 group-hover:underline">{s.name}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[color:var(--i-muted)]">{s.summary}</p>
              <p className="mt-5 text-[14px] font-semibold">{s.startingAt === "Custom" ? "Custom quote" : `From ${s.startingAt}`}</p>
            </Link>
          ))}
        </div>
        <div className={cn("mt-4 flex flex-col gap-4 border-t pt-8 lg:flex-row lg:gap-10", RULE)}>
          <p className="shrink-0 text-[14px] font-semibold">{page.kind === "houston" ? "More Houston web design" : "Other industries we serve"}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2.5">
            {siblings.map((l) => (
              <Link key={l.href} to={l.href} className="text-[14px] text-[color:var(--i-muted)] underline-offset-4 transition-colors hover:text-[color:var(--i-fg)] hover:underline">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Cta({ cta, title, body }: { cta: string; title: string; body: string }) {
  return (
    <section className={cn("border-t bg-[var(--i-soft)] py-24 lg:py-32", RULE)}>
      <Container className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <h2 className="i-display text-[2.4rem] leading-[1.04] [text-wrap:balance] md:text-[3.2rem] lg:text-[3.8rem]">{title}</h2>
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-md text-[17px] leading-relaxed text-[color:var(--i-muted)]">{body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to={cta}>Get a free consultation</Button>
            <PhoneButton />
          </div>
          <p className="mt-6 text-[13px] text-[color:var(--i-muted)]">
            {siteConfig.contact.address.streetAddress}, Houston, TX. Monday to Friday, 9 AM to 6 PM Central.
          </p>
        </div>
      </Container>
    </section>
  );
}
