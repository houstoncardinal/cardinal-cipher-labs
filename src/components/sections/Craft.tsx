import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { animate, AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Bell, Check, Globe, LayoutDashboard, Lock, MousePointerClick, Plus, Search, Send } from "lucide-react";
import { Container, Eyebrow } from "@/components/site/primitives";
import { RevealText } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import { AUTOMATIONS, eventFor, FEATURES, INTEGRATIONS, kpiFor, PORTALS, type FeatureId, type Portal } from "./system-demo-data";

const EASE = [0.16, 1, 0.3, 1] as const;
const TICK_MS = 3200;
const FEED_SIZE = 4;
const AGO = ["just now", "2 min ago", "7 min ago", "18 min ago"];
type View = "overview" | FeatureId;

/**
 * "How we think": an interactive, animated example of a website connected to a custom dashboard.
 * Visitors pick a portal type, switch features on and off (the dashboard rebuilds around only what
 * they chose) and click through its screens. Website requests arrive in the live feed.
 * The first render is deterministic so the pre-rendered HTML hydrates cleanly; motion starts on view.
 */
export function Craft() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { amount: 0.3 });
  const [portalId, setPortalId] = useState(PORTALS[0].id);
  const portal = PORTALS.find((p) => p.id === portalId)!;
  const [features, setFeatures] = useState<FeatureId[]>(portal.defaults);
  const [view, setView] = useState<View>("overview");
  const [tick, setTick] = useState(FEED_SIZE - 1);
  const [touched, setTouched] = useState(false); // after the first interaction, new content animates in

  const choosePortal = (p: Portal) => {
    setTouched(true);
    setPortalId(p.id);
    setFeatures(p.defaults);
    setView("overview");
  };
  const toggle = (id: FeatureId) => {
    setTouched(true);
    if (features.includes(id)) {
      if (features.length === 1) return; // a system needs at least one feature
      if (view === id) setView("overview");
      setFeatures(features.filter((x) => x !== id));
    } else {
      setFeatures(FEATURES.map((x) => x.id).filter((x) => x === id || features.includes(x)));
    }
  };
  const open = (v: View) => {
    setTouched(true);
    setView(v);
  };

  // Live feed: the website request plus one event per enabled feature, cycling while on screen
  const events = useMemo(
    () => [{ text: portal.arrival, web: true, view: "overview" as View }, ...features.map((f) => ({ text: eventFor(f, portal), web: false, view: f as View }))],
    [portal, features],
  );
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setTick((n) => n + 1), TICK_MS);
    return () => clearInterval(t);
  }, [inView, reduce]);
  const feed = Array.from({ length: Math.min(FEED_SIZE, events.length) }, (_, k) => {
    const n = tick - k;
    return { key: `${portal.id}-${n}`, ago: AGO[k], ...events[((n % events.length) + events.length) % events.length] };
  });
  const arriving = feed[0]?.web && tick >= FEED_SIZE; // a website request just landed (not on first paint)

  return (
    <section ref={ref} id="craft" aria-labelledby="craft-title" className="relative overflow-hidden border-t border-border bg-background py-14 lg:py-20">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgb(var(--brand-500)/0.09),transparent_65%)]" />
      <Container className="relative">
        {/* Heading */}
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Eyebrow className="mb-4">How we think</Eyebrow>
            <h2 id="craft-title" className="font-display text-3xl leading-[1.06] text-foreground md:text-[2.75rem]">
              <RevealText text="Not just websites." />{" "}
              <span className="text-primary">
                <RevealText text="Websites wired into" delay={0.1} />
              </span>{" "}
              <RevealText text="the systems that run your business." delay={0.15} />
            </h2>
          </div>
          <div>
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
              Every site we build can connect to a custom dashboard or portal made for your business, with only the features you actually need: client, contractor, patient and customer portals, or any integration you can describe.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-foreground">
              <MousePointerClick className="h-4 w-4 text-primary" /> Try it: pick a portal, switch features on and off, click around.
            </p>
          </div>
        </div>

        {/* Studio */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          {/* Controls */}
          <div className="min-w-0 space-y-6">
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">1 · Choose a portal</p>
              <div role="tablist" aria-label="Portal type" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                {PORTALS.map((p) => {
                  const on = p.id === portal.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => choosePortal(p)}
                      className={cn(
                        "group relative flex shrink-0 items-center gap-3 border px-3 py-2.5 text-left transition-colors lg:w-full",
                        on ? "border-foreground bg-foreground text-background" : "border-border bg-background text-foreground hover:border-foreground/40",
                      )}
                    >
                      <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center", on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>
                        <p.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block whitespace-nowrap text-sm font-semibold">{p.tab}</span>
                        <span className={cn("hidden text-xs lg:block", on ? "text-background/70" : "text-muted-foreground")}>{p.audience}</span>
                      </span>
                    </button>
                  );
                })}
                <Link
                  to="/contact"
                  className="flex shrink-0 items-center gap-3 border border-dashed border-border px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary lg:w-full"
                >
                  <span className="flex h-8 w-8 items-center justify-center bg-secondary">
                    <Plus className="h-4 w-4" />
                  </span>
                  Any portal you need
                </Link>
              </div>
            </div>

            <WebsiteCard portal={portal} sending={!!arriving && !reduce} tick={tick} />
          </div>

          {/* Dashboard */}
          <div className="min-w-0">
            <div className="mb-4">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">2 · Switch on only the features you need</p>
              <div className="flex flex-wrap gap-1.5">
                {FEATURES.map((f) => {
                  const on = features.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(f.id)}
                      className={cn(
                        "flex items-center gap-2 border px-2.5 py-1.5 text-xs font-medium transition-all",
                        on ? "border-primary/40 bg-primary/[0.06] text-foreground" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                      )}
                    >
                      <span className={cn("relative h-4 w-7 shrink-0 rounded-full transition-colors", on ? "bg-primary" : "bg-border")}>
                        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-white shadow", on ? "right-0.5" : "left-0.5")} />
                      </span>
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="overflow-hidden border border-border bg-background shadow-[0_50px_100px_-60px_rgba(15,23,42,0.55)]">
              {/* Window chrome */}
              <div className="flex items-center gap-3 border-b border-border bg-secondary/70 px-4 py-2.5">
                <span className="flex gap-1.5" aria-hidden>
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                </span>
                <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 truncate text-[11px] text-muted-foreground">
                  <Lock className="h-3 w-3 shrink-0" /> {portal.domain}
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
                  </span>
                  Live demo
                </span>
              </div>

              <div className="grid md:h-[560px] md:grid-cols-[190px_minmax(0,1fr)]">
                {/* Sidebar */}
                <aside className="hidden flex-col border-r border-border bg-secondary/40 md:flex">
                  <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
                    <span className="flex h-8 w-8 items-center justify-center bg-ink font-display text-sm font-semibold text-ink-foreground">{portal.org[0]}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-foreground">{portal.org}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">{portal.app}</span>
                    </span>
                  </div>
                  <LayoutGroup id="system-nav">
                    <nav aria-label="Example dashboard navigation" className="flex-1 space-y-0.5 overflow-y-auto p-2">
                      <NavItem label="Overview" icon={LayoutDashboard} on={view === "overview"} onClick={() => open("overview")} />
                      <AnimatePresence initial={false}>
                        {FEATURES.filter((f) => features.includes(f.id)).map((f) => (
                          <motion.div key={f.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                            <NavItem label={f.id === "projects" ? `${portal.workWord}s` : f.label} icon={f.icon} on={view === f.id} onClick={() => open(f.id)} />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </nav>
                  </LayoutGroup>
                  <div className="flex items-center gap-2 border-t border-border px-4 py-3 text-[11px] text-muted-foreground">
                    <span className="h-6 w-6 rounded-full bg-gradient-to-br from-brand-300 to-brand-600" /> Signed in
                  </div>
                </aside>

                {/* Main */}
                <div className="relative flex min-w-0 flex-col">
                  <div className="flex items-center gap-3 border-b border-border px-4 py-3 md:px-5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{portal.greeting}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{portal.app} · {portal.org}</p>
                    </div>
                    <span className="hidden items-center gap-2 border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground sm:flex" aria-hidden>
                      <Search className="h-3.5 w-3.5" /> Search
                    </span>
                    <span className="relative flex h-8 w-8 items-center justify-center border border-border" aria-hidden>
                      <Bell className="h-4 w-4 text-foreground" />
                      <motion.span key={tick} initial={touched || tick >= FEED_SIZE ? { scale: 1.6 } : false} animate={{ scale: 1 }} className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                        {Math.min(9, 2 + Math.max(0, tick - (FEED_SIZE - 1)))}
                      </motion.span>
                    </span>
                  </div>

                  {/* Phones: module tabs instead of the sidebar */}
                  <div className="flex gap-1.5 overflow-x-auto border-b border-border px-4 py-2 md:hidden">
                    {(["overview", ...features] as View[]).map((v) => (
                      <button key={v} type="button" onClick={() => open(v)} className={cn("shrink-0 px-2.5 py-1 text-xs font-semibold", view === v ? "bg-foreground text-background" : "bg-secondary text-muted-foreground")}>
                        {v === "overview" ? "Overview" : v === "projects" ? `${portal.workWord}s` : FEATURES.find((f) => f.id === v)!.label}
                      </button>
                    ))}
                  </div>

                  {/* Toast: a request arrives from the website */}
                  <AnimatePresence>
                    {arriving && (
                      <motion.div
                        key={tick}
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="absolute bottom-3 right-3 z-20 flex max-w-[17rem] items-start gap-2.5 border border-border bg-background p-3 shadow-[0_20px_40px_-20px_rgba(15,23,42,0.5)] md:bottom-5 md:right-5"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                          <Globe className="h-3.5 w-3.5" />
                        </span>
                        <span>
                          <span className="block text-xs font-semibold text-foreground">{portal.arrival}</span>
                          <span className="block text-[11px] text-muted-foreground">Added to your dashboard instantly</span>
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="relative min-h-[420px] flex-1 overflow-hidden p-4 md:min-h-0 md:p-5">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`${portal.id}-${view}`}
                        initial={touched ? { opacity: 0, y: 10 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="h-full"
                      >
                        {view === "overview" ? (
                          <Overview portal={portal} features={features} feed={feed} animateIn={touched} onOpen={open} />
                        ) : (
                          <FeatureScreen id={view} portal={portal} animateIn={touched} />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{portal.tab}:</span> {portal.pitch} Example data, shown for illustration.
            </p>
          </div>
        </div>

        {/* Next step */}
        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-8">
          <Link to="/contact" className="group/cta inline-flex h-11 items-center gap-2 bg-ink px-5 text-sm font-semibold text-ink-foreground transition-colors hover:bg-primary">
            Map your system with us <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-0.5" />
          </Link>
          <Link to="/services/mobile-apps" className="text-sm font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline">
            Custom dashboards & portals
          </Link>
          <Link to="/portfolio" className="text-sm font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline">
            See systems we've built
          </Link>
          <span className="text-xs text-muted-foreground lg:ml-auto">Free consultation · Response within 24 hours</span>
        </div>
      </Container>
    </section>
  );
}

function NavItem({ label, icon: Icon, on, onClick }: { label: string; icon: typeof LayoutDashboard; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn("relative flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium transition-colors", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
      {on && <motion.span layoutId="system-nav-active" className="absolute inset-0 border border-border bg-background shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
      {on && <motion.span layoutId="system-nav-bar" className="absolute inset-y-1.5 left-0 w-0.5 bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
      <Icon className={cn("relative h-3.5 w-3.5", on && "text-primary")} />
      <span className="relative truncate">{label}</span>
    </button>
  );
}

/** Animates a number from its previous value when it changes (first render shows the final value). */
function Counter({ value }: { value: string }) {
  const m = value.match(/^([^0-9]*)([\d,]+)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
  const [shown, setShown] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    if (Number.isNaN(target) || prev.current === target) return;
    const controls = animate(prev.current, target, { duration: 0.8, ease: EASE, onUpdate: (v) => setShown(Math.round(v)) });
    prev.current = target;
    return () => controls.stop();
  }, [target]);
  if (!m) return <>{value}</>;
  return (
    <>
      {m[1]}
      {shown.toLocaleString("en-US")}
      {m[3]}
    </>
  );
}

function Overview({
  portal,
  features,
  feed,
  animateIn,
  onOpen,
}: {
  portal: Portal;
  features: FeatureId[];
  feed: { key: string; ago: string; text: string; web: boolean; view: View }[];
  animateIn: boolean;
  onOpen: (v: View) => void;
}) {
  const kpis = features.slice(0, 4);
  const max = Math.max(...portal.chart.values);
  return (
    <div className="flex h-full flex-col gap-4">
      <motion.div layout className={cn("grid gap-3", kpis.length >= 4 ? "grid-cols-2 xl:grid-cols-4" : kpis.length === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
        <AnimatePresence initial={false}>
          {kpis.map((f) => {
            const k = kpiFor(f, portal);
            const Icon = FEATURES.find((x) => x.id === f)!.icon;
            return (
              <motion.button
                layout
                key={f}
                type="button"
                onClick={() => onOpen(f)}
                initial={animateIn ? { opacity: 0, scale: 0.95 } : false}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="group border border-border bg-background p-3 text-left transition-colors hover:border-primary/50"
              >
                <span className="flex items-center justify-between text-[11px] text-muted-foreground">
                  {k.label} <Icon className="h-3.5 w-3.5 transition-colors group-hover:text-primary" />
                </span>
                <span className="mt-1.5 block font-display text-xl font-semibold tabular-nums text-foreground md:text-2xl">
                  <Counter value={k.value} />
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </motion.div>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[1.35fr_1fr]">
        {/* Chart */}
        <div className="flex min-h-[180px] flex-col border border-border p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-foreground">{portal.chart.label}</p>
            <p className="text-[11px] text-muted-foreground">Last 12 weeks</p>
          </div>
          <div className="mt-4 flex flex-1 items-end gap-1.5" aria-hidden>
            {portal.chart.values.map((v, i) => (
              <motion.span
                key={`${portal.id}-${i}`}
                initial={animateIn ? { scaleY: 0 } : false}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.6, delay: i * 0.03, ease: EASE }}
                style={{ height: `${(v / max) * 100}%` }}
                className={cn("min-h-[6px] flex-1 origin-bottom", i === portal.chart.values.length - 1 ? "bg-primary" : "bg-foreground/15")}
              />
            ))}
          </div>
        </div>

        {/* Live activity */}
        <div className="flex min-h-[180px] flex-col border border-border p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-foreground">Live activity</p>
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" /> Live
            </span>
          </div>
          <ul className="mt-3 space-y-1">
            <AnimatePresence initial={false}>
              {feed.map((e) => (
                <motion.li
                  key={e.key}
                  layout
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  <button type="button" onClick={() => onOpen(e.view)} className="flex w-full items-start gap-2.5 px-1 py-1.5 text-left hover:bg-secondary">
                    <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", e.web ? "bg-primary" : "bg-foreground/30")} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs text-foreground">{e.text}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {e.ago}
                        {e.web && <span className="ml-1.5 font-semibold text-primary">· from your website</span>}
                      </span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </div>
  );
}

const STATUS_TONE: Record<string, string> = {
  Paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Signed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Connected: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Due: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Awaiting: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  New: "bg-primary/10 text-primary",
  Uploaded: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
};

function Row({ title, sub, status, delay, animateIn, children }: { title: string; sub?: string; status?: string; delay: number; animateIn: boolean; children?: ReactNode }) {
  return (
    <motion.li
      initial={animateIn ? { opacity: 0, x: -10 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay, ease: EASE }}
      className="border border-border p-3"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{title}</p>
          {sub && <p className="truncate text-[11px] text-muted-foreground">{sub}</p>}
        </div>
        {status && <span className={cn("shrink-0 px-2 py-0.5 text-[10px] font-semibold", STATUS_TONE[status.split(" ")[0]] ?? "bg-secondary text-foreground")}>{status}</span>}
      </div>
      {children}
    </motion.li>
  );
}

function FeatureScreen({ id, portal, animateIn }: { id: FeatureId; portal: Portal; animateIn: boolean }) {
  const f = FEATURES.find((x) => x.id === id)!;
  const title = id === "projects" ? `${portal.workWord}s` : f.label;
  const d = (i: number) => 0.05 + i * 0.07;
  let body: ReactNode;
  switch (id) {
    case "projects":
      body = portal.work.map((w, i) => (
        <Row key={w} title={w} sub={portal.people[i]} status={portal.progress[i] === 100 ? "Complete" : `${portal.progress[i]}%`} delay={d(i)} animateIn={animateIn}>
          <div className="mt-2.5 h-1.5 bg-secondary">
            <motion.div initial={animateIn ? { width: 0 } : false} animate={{ width: `${portal.progress[i]}%` }} transition={{ duration: 0.8, delay: d(i) + 0.1, ease: EASE }} className="h-full bg-primary" />
          </div>
        </Row>
      ));
      break;
    case "scheduling":
      body = portal.slots.map((s, i) => {
        const [what, when] = s.split(" · ");
        return <Row key={s} title={what} sub={when ? `${when} · ${portal.people[i]}` : portal.people[i]} status={i === 0 ? "New" : "Confirmed"} delay={d(i)} animateIn={animateIn} />;
      });
      break;
    case "documents":
      body = portal.docs.map((doc, i) => <Row key={doc} title={doc} sub={portal.people[i]} status={["Signed", "Awaiting signature", "Uploaded"][i]} delay={d(i)} animateIn={animateIn} />);
      break;
    case "payments":
      body = portal.people.map((p, i) => <Row key={p} title={`Invoice #${1042 + i} · ${portal.amounts[i]}`} sub={p} status={["Paid", "Due Friday", "Paid"][i]} delay={d(i)} animateIn={animateIn} />);
      break;
    case "messaging":
      body = portal.messages.map((m, i) => <Row key={m} title={portal.people[i]} sub={m} status={i === 0 ? "New" : undefined} delay={d(i)} animateIn={animateIn} />);
      break;
    case "reports":
      body = (
        <motion.li initial={animateIn ? { opacity: 0 } : false} animate={{ opacity: 1 }} className="border border-border p-4">
          <p className="text-xs font-semibold text-foreground">{portal.chart.label}</p>
          <svg viewBox="0 0 220 80" className="mt-3 h-36 w-full" aria-hidden preserveAspectRatio="none">
            <motion.path
              d={`M0 ${80 - (portal.chart.values[0] / Math.max(...portal.chart.values)) * 70} ${portal.chart.values.map((v, i) => `L${(i / (portal.chart.values.length - 1)) * 220} ${80 - (v / Math.max(...portal.chart.values)) * 70}`).join(" ")}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-primary"
              initial={animateIn ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: EASE }}
            />
          </svg>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[["This quarter", "+18%"], ["Avg. per week", String(Math.round(portal.chart.values.reduce((a, b) => a + b) / portal.chart.values.length))], ["Best week", String(Math.max(...portal.chart.values))]].map(([l, v]) => (
              <div key={l} className="bg-secondary p-2">
                <p className="font-display text-lg font-semibold text-foreground">{v}</p>
                <p className="text-[10px] text-muted-foreground">{l}</p>
              </div>
            ))}
          </div>
        </motion.li>
      );
      break;
    case "automations":
      body = AUTOMATIONS.map((a, i) => (
        <Row key={a} title={a.split(" → ")[1].replace(/^./, (c) => c.toUpperCase())} sub={`When: ${a.split(" → ")[0].toLowerCase()}`} status="On" delay={d(i)} animateIn={animateIn} />
      ));
      break;
    case "integrations":
      body = (
        <motion.li initial={animateIn ? { opacity: 0 } : false} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {INTEGRATIONS.map((name, i) => (
            <motion.div
              key={name}
              initial={animateIn ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.04, ease: EASE }}
              className="border border-border p-3"
            >
              <p className="text-xs font-semibold text-foreground">{name}</p>
              <p className={cn("mt-1 flex items-center gap-1 text-[10px]", i < 6 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
                {i < 6 ? (
                  <>
                    <Check className="h-3 w-3" /> Connected
                  </>
                ) : (
                  <>
                    <Plus className="h-3 w-3" /> Connect
                  </>
                )}
              </p>
            </motion.div>
          ))}
        </motion.li>
      );
      break;
  }
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <f.icon className="h-4 w-4 text-primary" /> {title}
        </p>
        <span className="text-[11px] text-muted-foreground">{portal.org}</span>
      </div>
      <ul className="space-y-2">{body}</ul>
    </div>
  );
}

/** The website the system is attached to: its form "sends" each time a request arrives. */
function WebsiteCard({ portal, sending, tick }: { portal: Portal; sending: boolean; tick: number }) {
  return (
    <div className="relative hidden border border-border bg-background lg:block">
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2 text-[10px] text-muted-foreground">
        <Globe className="h-3 w-3" /> Your website
      </div>
      <div className="space-y-1.5 p-3">
        <div className="h-2 w-3/4 bg-secondary" />
        <div className="h-2 w-1/2 bg-secondary" />
        <div className="mt-2 h-6 border border-border" />
        <motion.div
          key={sending ? `s-${tick}` : "idle"}
          initial={sending ? { scale: 0.96 } : false}
          animate={{ scale: 1 }}
          className={cn("flex h-7 items-center justify-center gap-1.5 text-[11px] font-semibold transition-colors", sending ? "bg-emerald-600 text-white" : "bg-ink text-ink-foreground")}
        >
          {sending ? (
            <>
              <Check className="h-3 w-3" /> Sent to your dashboard
            </>
          ) : (
            <>
              <Send className="h-3 w-3" /> {portal.arrival.replace(/^New (.*) from the website$/, "Send $1")}
            </>
          )}
        </motion.div>
      </div>
      {/* The request travelling into the dashboard */}
      <span aria-hidden className="absolute -right-8 top-1/2 h-px w-8 bg-border" />
      {sending && (
        <motion.span
          key={tick}
          aria-hidden
          initial={{ x: 0, opacity: 1 }}
          animate={{ x: 34, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeIn" }}
          className="absolute -right-1 top-1/2 -mt-1 h-2 w-2 rounded-full bg-primary shadow-[0_0_12px_rgba(204,36,58,0.7)]"
        />
      )}
    </div>
  );
}
