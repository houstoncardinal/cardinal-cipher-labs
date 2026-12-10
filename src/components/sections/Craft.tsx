import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Globe,
  Home,
  LayoutDashboard,
  ListChecks,
  Lock,
  MessageSquare,
  MousePointerClick,
  Plus,
  Search,
  Smartphone,
  User,
  Workflow,
  Zap,
} from "lucide-react";
import { Container, Eyebrow } from "@/components/site/primitives";
import { RevealText } from "@/components/site/motion";
import { contactHref } from "@/lib/contact-intent";
import { cn } from "@/lib/utils";
import {
  actionText,
  FEATURES,
  followUp,
  INTEGRATIONS,
  KPI,
  PORTALS,
  toNumber,
  type FeatureId,
  type Portal,
} from "./system-demo-data";

const EASE = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_MS = 4600;
const FEED_MAX = 5;
const AGO = ["now", "1m", "4m", "9m", "16m"];

type Source = "website" | "app" | "automation";
type Activity = { id: number; who: string; text: string; source: Source };
type View = "overview" | FeatureId;

const featureMeta = (id: FeatureId) => FEATURES.find((f) => f.id === id)!;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const userFeatures = (features: FeatureId[]) =>
  features.filter((f) => f !== "automations");
const listOf = (features: FeatureId[]) =>
  features
    .map((f) => featureMeta(f).label.toLowerCase())
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");

function seedFeed(p: Portal, features: FeatureId[]): Activity[] {
  const f = userFeatures(features);
  const seed: Activity[] = [
    {
      id: 3,
      who: p.others[0],
      text: `sent a ${p.arrival.toLowerCase()}`,
      source: "website",
    },
  ];
  if (f[0])
    seed.push({
      id: 2,
      who: p.others[1],
      text: actionText(f[0], p, 1),
      source: "app",
    });
  if (f[1])
    seed.push({
      id: 1,
      who: p.others[2],
      text: actionText(f[1], p, 2),
      source: "app",
    });
  return seed;
}

/**
 * "How we think": a showcase of a website wired into a custom system. Visitors pick a portal type
 * and the features they need, then act in the customer's app (pay, book, sign, message, approve)
 * and watch the owner's dashboard update. Phones get one view at a time with a simple switch.
 * The first render is deterministic so the pre-rendered HTML hydrates cleanly.
 */
export function Craft() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { amount: 0.25 });

  const [portalId, setPortalId] = useState(PORTALS[0].id);
  const portal = PORTALS.find((p) => p.id === portalId)!;
  const [features, setFeatures] = useState<FeatureId[]>(portal.defaults);
  const [feed, setFeed] = useState<Activity[]>(() =>
    seedFeed(portal, portal.defaults),
  );
  const [bumps, setBumps] = useState<Partial<Record<FeatureId, number>>>({});
  const [lastBump, setLastBump] = useState<{
    f: FeatureId;
    label: string;
    id: number;
  } | null>(null);
  const [view, setView] = useState<View>("overview");
  const [mobileView, setMobileView] = useState<"app" | "dashboard">("app");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sync, setSync] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const seq = useRef(100);
  const tick = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) =>
    timers.current.push(window.setTimeout(fn, ms));

  const push = (a: Omit<Activity, "id">) =>
    setFeed((f) => [{ ...a, id: ++seq.current }, ...f].slice(0, FEED_MAX));
  const bump = (f: FeatureId, by: number, label: string) => {
    setBumps((b) => ({ ...b, [f]: (b[f] ?? 0) + by }));
    setLastBump({ f, label, id: ++seq.current });
  };

  const choosePortal = (p: Portal) => {
    if (p.id === portal.id) return;
    setTouched(true);
    setPortalId(p.id);
    setFeatures(p.defaults);
    setFeed(seedFeed(p, p.defaults));
    setBumps({});
    setLastBump(null);
    setView("overview");
    setSync(null);
  };
  const toggle = (id: FeatureId) => {
    setTouched(true);
    if (features.includes(id)) {
      if (features.length === 1) return; // a system needs at least one feature
      if (view === id) setView("overview");
      setFeatures(features.filter((x) => x !== id));
    } else {
      setFeatures(
        FEATURES.map((x) => x.id).filter(
          (x) => x === id || features.includes(x),
        ),
      );
    }
  };

  /** The customer completed an action in their app: the owner's dashboard reacts. */
  const onAppAction = (f: FeatureId, choice: number) => {
    setTouched(true);
    push({
      who: portal.user.name,
      text: actionText(f, portal, choice),
      source: "app",
    });
    const by = f === "payments" ? toNumber(portal.amounts[1]) : 1;
    bump(f, by, f === "payments" ? `+${portal.amounts[1]}` : "+1");
    const id = ++seq.current;
    setSync(id);
    later(() => setSync((s) => (s === id ? null : s)), 5000);
    if (features.includes("automations")) {
      later(() => {
        push({
          who: "Automation",
          text: followUp(f, portal),
          source: "automation",
        });
        bump("automations", 1, "+1 hr");
      }, 1300);
    }
  };

  // While on screen: website requests and customer activity keep arriving
  useEffect(() => {
    if (!inView || reduce || sheetOpen) return;
    const t = setInterval(() => {
      const n = ++tick.current;
      const f = userFeatures(features);
      if (n % 2 === 1 || !f.length) {
        push({
          who: portal.others[n % 3],
          text: `sent a ${portal.arrival.toLowerCase()}`,
          source: "website",
        });
      } else {
        const feat = f[(n / 2) % f.length];
        const amount = portal.amounts[n % 3];
        push({
          who: portal.others[(n + 1) % 3],
          text:
            feat === "payments"
              ? `paid ${amount}`
              : actionText(feat, portal, n % 3),
          source: "app",
        });
        bump(
          feat,
          feat === "payments" ? toNumber(amount) : 1,
          feat === "payments" ? `+${amount}` : "+1",
        );
      }
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, sheetOpen, portal, features]);

  const quoteHref = contactHref({
    service: "web-development",
    plan: `Custom Platform: ${portal.tab} with ${listOf(features)}`,
    from: "/#craft",
  });
  const appLabel = `${portal.userNoun[0].toUpperCase()}${portal.userNoun.slice(1)} app`;

  return (
    <section
      ref={ref}
      id="craft"
      aria-labelledby="craft-title"
      className="relative isolate overflow-hidden bg-background py-16 text-gray-900 sm:py-20 lg:py-28"
    >
      {/* Atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 opacity-[0.45] [background-image:linear-gradient(hsl(var(--border))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border))_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_50%_35%,#000_20%,transparent_70%)]" />
        <div
          className="absolute left-1/2 top-[42%] h-[40rem] w-[60rem] max-w-[200%] -translate-x-1/2 rounded-full opacity-[0.14] blur-3xl transition-[background] duration-700"
          style={{
            background: `radial-gradient(closest-side, ${portal.accent}, transparent)`,
          }}
        />
        <div className="absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(204,36,58,0.09),transparent_65%)]" />
      </div>

      <Container className="relative">
        {/* Heading */}
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Eyebrow className="mb-4">
              How we think
            </Eyebrow>
            <h2
              id="craft-title"
              className="font-display text-[2rem] leading-[1.05] tracking-tight sm:text-4xl lg:text-[3.25rem]"
            >
              <RevealText text="Not just websites." />{" "}
              <span className="text-primary">
                <RevealText text="Websites wired into" delay={0.1} />
              </span>{" "}
              <RevealText
                text="the systems that run your business."
                delay={0.15}
              />
            </h2>
          </div>
          <div>
            <p className="text-base leading-relaxed text-gray-600 sm:text-lg">
              Your website wins the customer. A custom portal handles everything
              after: booking, payments, paperwork and updates. Your customers
              get a smoother experience, and you see it all in one dashboard.
            </p>
            <ul className="mt-5 grid gap-2 text-sm font-medium text-gray-700 sm:grid-cols-3 sm:gap-3 lg:grid-cols-1 xl:grid-cols-3">
              {[
                "Built around how you work",
                "Only the features you need",
                "Works on every device",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50">
                    <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 1 · Who it's for */}
        <div className="mt-10 lg:mt-14">
          <StepLabel n={1}>Choose who it's for</StepLabel>
          <div
            role="tablist"
            aria-label="Portal type"
            className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5 [&::-webkit-scrollbar]:hidden"
          >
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
                    "group relative flex min-h-[52px] shrink-0 snap-start items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-300",
                    on
                      ? "border-transparent bg-white text-gray-900"
                      : "border-gray-200 bg-white/80 text-gray-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:border-gray-300 hover:text-gray-900 hover:shadow-[0_12px_24px_-18px_rgba(15,23,42,0.35)]",
                  )}
                  style={
                    on
                      ? {
                          boxShadow: `0 0 0 2px ${p.accent}, 0 18px 40px -22px ${p.accent}`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors"
                    style={
                      on
                        ? { background: p.accent, color: "#fff" }
                        : { background: `${p.accent}14`, color: p.accent }
                    }
                  >
                    <p.icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-sm font-semibold">
                      {p.tab}
                    </span>
                    <span
                      className={cn(
                        "hidden truncate text-xs sm:block",
                        on ? "text-gray-500" : "text-gray-400",
                      )}
                    >
                      {p.audience}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-6 lg:mt-8">
          {/* 2 · Features (above the stage on desktop, below it on phones) */}
          <div className="order-3 lg:order-1">
            <StepLabel n={2}>Add only the features you need</StepLabel>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {FEATURES.map((f) => {
                const on = features.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(f.id)}
                    className={cn(
                      "flex min-h-[44px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[13px] font-medium transition-all duration-300 sm:gap-2.5 sm:px-3 sm:text-sm",
                      on
                        ? "text-gray-900"
                        : "border-gray-200 bg-white/80 text-gray-500 hover:border-gray-300 hover:text-gray-800",
                    )}
                    style={
                      on
                        ? {
                            background: `${portal.accent}0d`,
                            borderColor: `${portal.accent}59`,
                          }
                        : undefined
                    }
                  >
                    <f.icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        on ? "" : "text-gray-400",
                      )}
                      style={on ? { color: portal.accent } : undefined}
                    />
                    <span className="min-w-0 flex-1 leading-tight">
                      {f.label}
                    </span>
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all",
                        on ? "text-white" : "border border-gray-300",
                      )}
                      style={on ? { background: portal.accent } : undefined}
                    >
                      {on ? (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      ) : (
                        <Plus className="h-3 w-3 text-gray-400" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stage */}
          <div className="order-2 min-w-0">
            {/* Phones & tablets: one view at a time */}
            <div className="mb-5 flex flex-col items-center gap-3 lg:hidden">
              <LayoutGroup id="craft-switch">
                <div
                  role="tablist"
                  aria-label="View"
                  className="flex w-full max-w-sm rounded-full border border-gray-200 bg-gray-100 p-1"
                >
                  {(
                    [
                      ["app", appLabel, Smartphone],
                      ["dashboard", "Your dashboard", LayoutDashboard],
                    ] as const
                  ).map(([v, label, Icon]) => (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      aria-selected={mobileView === v}
                      onClick={() => setMobileView(v)}
                      className={cn(
                        "relative flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors",
                        mobileView === v ? "text-gray-900" : "text-gray-500",
                      )}
                    >
                      {mobileView === v && (
                        <motion.span
                          layoutId="craft-switch-pill"
                          className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.18)]"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                        />
                      )}
                      <Icon className="relative h-4 w-4" />
                      <span className="relative">{label}</span>
                    </button>
                  ))}
                </div>
              </LayoutGroup>
              <p className="flex items-center gap-1.5 text-xs text-gray-500">
                <MousePointerClick className="h-3.5 w-3.5 text-primary" />
                {mobileView === "app"
                  ? "Tap an action, then check your dashboard."
                  : "Live: updates as customers act."}
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_292px] lg:gap-8">
              {/* Owner dashboard */}
              <div
                className={cn(
                  "min-w-0",
                  mobileView === "dashboard" ? "block" : "hidden",
                  "lg:block",
                )}
              >
                <StageLabel icon={LayoutDashboard} className="hidden lg:flex">
                  Your dashboard{" "}
                  <span className="font-normal text-gray-400">· {portal.org}</span>
                </StageLabel>
                <Dashboard
                  portal={portal}
                  features={features}
                  feed={feed}
                  bumps={bumps}
                  lastBump={lastBump}
                  view={view}
                  onView={(v) => {
                    setTouched(true);
                    setView(v);
                  }}
                  animateIn={touched}
                />
              </div>

              {/* Customer app */}
              <div
                className={cn(
                  "relative",
                  mobileView === "app" ? "block" : "hidden",
                  "lg:block",
                )}
              >
                <StageLabel icon={Smartphone} className="hidden lg:flex">
                  Your {portal.userNoun}'s app
                </StageLabel>
                {/* Sync: the action travels to the dashboard */}
                <div
                  aria-hidden
                  className="absolute -left-8 top-1/2 hidden h-px w-8 bg-gray-300 lg:block"
                />
                <AnimatePresence>
                  {sync && (
                    <motion.span
                      key={sync}
                      aria-hidden
                      initial={{ x: 0, opacity: 1 }}
                      animate={{ x: -34, opacity: 0 }}
                      transition={{ duration: 0.9, ease: "easeIn" }}
                      className="absolute -left-2 top-1/2 -mt-1 hidden h-2 w-2 rounded-full bg-primary shadow-[0_0_12px_rgba(204,36,58,0.6)] lg:block"
                    />
                  )}
                </AnimatePresence>
                <Phone
                  portal={portal}
                  features={features}
                  onAction={onAppAction}
                  onSheet={setSheetOpen}
                  hint={!touched}
                />
                {/* Phones: confirm the sync and offer to look */}
                <AnimatePresence>
                  {sync && mobileView === "app" && (
                    <motion.button
                      key={sync}
                      type="button"
                      onClick={() => setMobileView("dashboard")}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="mx-auto mt-4 flex min-h-[44px] items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-medium text-gray-900 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.4)] lg:hidden"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      Synced to your dashboard
                      <span className="font-semibold text-primary">
                        See it
                      </span>
                      <ChevronRight className="-ml-1 h-4 w-4 text-primary" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Conversion */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5 shadow-[0_30px_60px_-40px_rgba(15,23,42,0.35)] sm:p-6 lg:mt-12 lg:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Your system
              </p>
              <p className="mt-2 font-display text-xl leading-snug sm:text-2xl">
                {portal.tab} with {listOf(features)}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Fixed-price quote in writing · Free consultation · Reply within
                24 hours
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={quoteHref}
                className="group inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-5 text-[15px] font-semibold sm:px-6 sm:text-base text-white shadow-[0_18px_40px_-18px_rgba(204,36,58,0.6)] transition-all hover:-translate-y-0.5 hover:bg-brand-500"
              >
                Get a quote for this system{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/portfolio"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                See systems we've built <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:gap-4">
            <p className="shrink-0 text-xs font-medium text-gray-500">
              Connects with the tools you already use
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {INTEGRATIONS.map((i) => (
                <li
                  key={i}
                  className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-600"
                >
                  {i}
                </li>
              ))}
              <li className="rounded-full border border-dashed border-gray-300 px-2.5 py-1 text-xs text-gray-400">
                + any API
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

function StepLabel({ n, children }: { n: number; children: ReactNode }) {
  return (
    <p className="mb-3 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] text-white">
        {n}
      </span>
      {children}
    </p>
  );
}

function StageLabel({
  icon: Icon,
  className,
  children,
}: {
  icon: typeof Globe;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "mb-3 items-center gap-2 text-xs font-semibold text-gray-700",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 text-primary" /> {children}
    </p>
  );
}

/** Counts from the previous value when it changes; the first render shows the final value. */
function Counter({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current === value) return;
    const c = animate(prev.current, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (v) => setShown(Math.round(v)),
    });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return <>{format(shown)}</>;
}

function Avatar({
  name,
  source,
  accent,
}: {
  name: string;
  source: Source;
  accent: string;
}) {
  if (source === "automation")
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
        <Workflow className="h-4 w-4" />
      </span>
    );
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
      style={{ background: source === "website" ? "#0f172a" : accent }}
    >
      {initials(name)}
    </span>
  );
}

const SOURCE_TAG: Record<
  Source,
  { label: string; className: string; icon: typeof Globe }
> = {
  website: {
    label: "Website",
    className: "bg-rose-50 text-rose-700",
    icon: Globe,
  },
  app: { label: "App", className: "bg-sky-50 text-sky-700", icon: Smartphone },
  automation: {
    label: "Auto",
    className: "bg-violet-50 text-violet-700",
    icon: Zap,
  },
};

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values
    .map(
      (v, i) =>
        `${((i / (values.length - 1)) * 64).toFixed(1)},${(20 - ((v - min) / (max - min || 1)) * 18).toFixed(1)}`,
    )
    .join(" ");
  return (
    <svg
      viewBox="0 0 64 22"
      preserveAspectRatio="none"
      className="h-5 w-full"
      aria-hidden
    >
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Dashboard({
  portal,
  features,
  feed,
  bumps,
  lastBump,
  view,
  onView,
  animateIn,
}: {
  portal: Portal;
  features: FeatureId[];
  feed: Activity[];
  bumps: Partial<Record<FeatureId, number>>;
  lastBump: { f: FeatureId; label: string; id: number } | null;
  view: View;
  onView: (v: View) => void;
  animateIn: boolean;
}) {
  const kpis = features.slice(0, 4);
  const admin = `admin.${portal.domain.split(".").slice(1).join(".")}`;
  const unread = Math.min(9, 3 + Math.max(0, feed.length - 3));
  return (
    <div className="ink-island overflow-hidden rounded-2xl bg-white text-gray-900 shadow-[0_50px_100px_-40px_rgba(15,23,42,0.4)] ring-1 ring-gray-200">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex min-w-0 items-center gap-1.5 truncate rounded-md bg-white px-3 py-1 text-[11px] text-gray-500 ring-1 ring-gray-200">
          <Lock className="h-3 w-3 shrink-0" /> {admin}
        </span>
        <span className="hidden w-10 sm:block" />
      </div>

      <div className="grid lg:h-[560px] lg:grid-cols-[188px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="hidden flex-col border-r border-gray-100 bg-gray-50/70 lg:flex">
          <div className="flex items-center gap-2.5 px-4 py-4">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
              style={{ background: portal.accent }}
            >
              {portal.org[0]}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold">
                {portal.org}
              </span>
              <span className="block text-[11px] text-gray-500">Admin</span>
            </span>
          </div>
          <LayoutGroup id="craft-nav">
            <nav
              aria-label="Example dashboard navigation"
              className="flex-1 space-y-0.5 overflow-y-auto px-2"
            >
              <NavItem
                label="Overview"
                icon={LayoutDashboard}
                on={view === "overview"}
                accent={portal.accent}
                onClick={() => onView("overview")}
              />
              <AnimatePresence initial={false}>
                {features.map((f) => {
                  const m = featureMeta(f);
                  return (
                    <motion.div
                      key={f}
                      layout
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.25, ease: EASE }}
                    >
                      <NavItem
                        label={m.label}
                        icon={m.icon}
                        on={view === f}
                        accent={portal.accent}
                        onClick={() => onView(f)}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </nav>
          </LayoutGroup>
          {features.includes("automations") && (
            <div className="m-3 rounded-lg border border-violet-100 bg-violet-50 px-3 py-2 text-[11px] text-violet-700">
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 motion-safe:animate-pulse" />{" "}
                3 automations running
              </span>
            </div>
          )}
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {view === "overview" ? "Good morning" : featureMeta(view).label}
              </p>
              <p className="truncate text-[11px] text-gray-500">
                {view === "overview"
                  ? "Here's what's happening today"
                  : `${portal.org} · live`}
              </p>
            </div>
            <span
              className="hidden items-center gap-2 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[11px] text-gray-400 sm:flex"
              aria-hidden
            >
              <Search className="h-3.5 w-3.5" /> Search
            </span>
            <span
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200"
              aria-hidden
            >
              <Bell className="h-4 w-4 text-gray-700" />
              <motion.span
                key={unread}
                initial={animateIn ? { scale: 1.5 } : false}
                animate={{ scale: 1 }}
                className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                style={{ background: portal.accent }}
              >
                {unread}
              </motion.span>
            </span>
            <span
              className="hidden h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-[10px] font-semibold text-white sm:flex"
              aria-hidden
            >
              You
            </span>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden p-4 sm:p-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${portal.id}-${view}`}
                initial={animateIn ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex h-full flex-col gap-4"
              >
                {view === "overview" ? (
                  <>
                    <motion.div
                      layout
                      className={cn(
                        "grid min-w-0 grid-cols-2 gap-3",
                        kpis.length >= 4 && "xl:grid-cols-4",
                        kpis.length === 3 && "sm:grid-cols-3",
                      )}
                    >
                      <AnimatePresence initial={false}>
                        {kpis.map((f, i) => {
                          const k = KPI[f];
                          const m = featureMeta(f);
                          const spark = portal.chart.values.map(
                            (v, j) => v + ((j * (i + 2)) % 5),
                          );
                          return (
                            <motion.button
                              layout
                              key={f}
                              type="button"
                              onClick={() => onView(f)}
                              initial={
                                animateIn ? { opacity: 0, scale: 0.96 } : false
                              }
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.96 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              className="group relative rounded-xl border border-gray-100 bg-white p-3 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:border-gray-200 hover:shadow-[0_12px_24px_-16px_rgba(15,23,42,0.35)] sm:p-3.5"
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span
                                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                                  style={{
                                    background: `${portal.accent}14`,
                                    color: portal.accent,
                                  }}
                                >
                                  <m.icon className="h-3.5 w-3.5" />
                                </span>
                                <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                  {k.delta}
                                </span>
                              </span>
                              <span className="mt-2.5 block truncate text-[11px] text-gray-500">
                                {k.label}
                              </span>
                              <span className="mt-0.5 block truncate font-display text-lg font-semibold tabular-nums tracking-tight sm:text-xl">
                                <Counter
                                  value={portal.kpi[f] + (bumps[f] ?? 0)}
                                  format={k.format}
                                />
                              </span>
                              <span className="mt-1.5 hidden sm:block">
                                <Sparkline
                                  values={spark}
                                  color={portal.accent}
                                />
                              </span>
                              <AnimatePresence>
                                {lastBump?.f === f && (
                                  <motion.span
                                    key={lastBump.id}
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{
                                      opacity: [0, 1, 1, 0],
                                      y: [4, -2, -2, -8],
                                    }}
                                    transition={{
                                      duration: 1.8,
                                      times: [0, 0.15, 0.75, 1],
                                    }}
                                    className="pointer-events-none absolute right-3 top-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white"
                                    style={{ background: portal.accent }}
                                  >
                                    {lastBump.label}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </motion.button>
                          );
                        })}
                      </AnimatePresence>
                    </motion.div>

                    <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                      <AreaChart portal={portal} animateIn={animateIn} />
                      <Feed feed={feed} accent={portal.accent} />
                    </div>
                  </>
                ) : (
                  <FeatureScreen
                    id={view}
                    portal={portal}
                    animateIn={animateIn}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavItem({
  label,
  icon: Icon,
  on,
  accent,
  onClick,
}: {
  label: string;
  icon: typeof Globe;
  on: boolean;
  accent: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors",
        on ? "text-gray-900" : "text-gray-500 hover:text-gray-900",
      )}
    >
      {on && (
        <motion.span
          layoutId="craft-nav-active"
          className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(15,23,42,0.1)] ring-1 ring-gray-200"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        />
      )}
      <Icon
        className="relative h-3.5 w-3.5"
        style={on ? { color: accent } : undefined}
      />
      <span className="relative truncate">{label}</span>
    </button>
  );
}

function AreaChart({
  portal,
  animateIn,
}: {
  portal: Portal;
  animateIn: boolean;
}) {
  const v = portal.chart.values;
  const max = Math.max(...v) * 1.1;
  const W = 300;
  const H = 120;
  const pts = v.map(
    (y, i) => [(i / (v.length - 1)) * W, H - (y / max) * H] as const,
  );
  const line = pts
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const [lx, ly] = pts[pts.length - 1];
  const gid = `craft-grad-${portal.id}`;
  return (
    <div className="flex min-h-[200px] min-w-0 flex-col rounded-xl border border-gray-100 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold">{portal.chart.label}</p>
          <p className="mt-0.5 font-display text-xl font-semibold tracking-tight">
            {v[v.length - 1]}
          </p>
        </div>
        <span className="rounded-md bg-gray-50 px-2 py-1 text-[10px] font-medium text-gray-500">
          Last 12 weeks
        </span>
      </div>
      <div className="relative mt-3 min-h-[90px] flex-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={portal.accent} stopOpacity="0.28" />
              <stop offset="100%" stopColor={portal.accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line
              key={g}
              x1="0"
              x2={W}
              y1={H * g}
              y2={H * g}
              stroke="#eef0f3"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <motion.path
            d={area}
            fill={`url(#${gid})`}
            initial={animateIn ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
          <motion.path
            d={line}
            fill="none"
            stroke={portal.accent}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            initial={animateIn ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: EASE }}
          />
        </svg>
        <span
          className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
          style={{
            left: `${(lx / W) * 100}%`,
            top: `${(ly / H) * 100}%`,
            background: portal.accent,
          }}
        >
          <span
            className="absolute inset-0 animate-ping rounded-full opacity-40 motion-reduce:hidden"
            style={{ background: portal.accent }}
          />
        </span>
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-gray-400">
        <span>12 wks ago</span>
        <span>8 wks</span>
        <span>4 wks</span>
        <span>This week</span>
      </div>
    </div>
  );
}

function Feed({ feed, accent }: { feed: Activity[]; accent: string }) {
  return (
    <div className="flex min-h-[200px] min-w-0 flex-col rounded-xl border border-gray-100 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold">Live activity</p>
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-600">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          Live
        </span>
      </div>
      <ul className="mt-2 space-y-0.5 overflow-hidden">
        <AnimatePresence initial={false}>
          {feed.map((a, i) => {
            const tag = SOURCE_TAG[a.source];
            return (
              <motion.li
                key={a.id}
                layout
                initial={{ opacity: 0, y: -14, backgroundColor: `${accent}1f` }}
                animate={{
                  opacity: 1,
                  y: 0,
                  backgroundColor: "rgba(255,255,255,0)",
                }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{
                  duration: 0.5,
                  ease: EASE,
                  backgroundColor: { duration: 2.4 },
                }}
                className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5"
              >
                <Avatar name={a.who} source={a.source} accent={accent} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs text-gray-700">
                    <span className="font-semibold text-gray-900">{a.who}</span>{" "}
                    {a.text}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-gray-400">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded px-1 py-px font-semibold",
                        tag.className,
                      )}
                    >
                      <tag.icon className="h-2.5 w-2.5" />
                      {tag.label}
                    </span>
                    {AGO[i] ?? ""}
                  </span>
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

const PILL: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700",
  Signed: "bg-emerald-50 text-emerald-700",
  Confirmed: "bg-emerald-50 text-emerald-700",
  On: "bg-emerald-50 text-emerald-700",
  New: "bg-sky-50 text-sky-700",
  Due: "bg-amber-50 text-amber-700",
  Awaiting: "bg-amber-50 text-amber-700",
  Replied: "bg-gray-100 text-gray-600",
};

function FeatureScreen({
  id,
  portal,
  animateIn,
}: {
  id: FeatureId;
  portal: Portal;
  animateIn: boolean;
}) {
  const p = portal;
  const rows: {
    who: string;
    title: string;
    sub: string;
    status?: string;
    progress?: number;
  }[] = (() => {
    switch (id) {
      case "scheduling":
        return p.slots.map((s, i) => ({
          who: p.others[i],
          title: s.split(" · ")[0],
          sub: `${s.split(" · ")[1] ?? ""} · ${p.others[i]}`,
          status: i === 0 ? "New" : "Confirmed",
        }));
      case "payments":
        return p.others.map((o, i) => ({
          who: o,
          title: `Invoice #${1041 + i} · ${p.amounts[i]}`,
          sub: o,
          status: ["Paid", "Due Fri", "Paid"][i],
        }));
      case "documents":
        return p.docs.map((d, i) => ({
          who: p.others[i],
          title: d,
          sub: p.others[i],
          status: ["Signed", "Awaiting signature", "Signed"][i],
        }));
      case "messaging":
        return p.others.map((o, i) => ({
          who: o,
          title: o,
          sub: p.replies[(i + 1) % 3],
          status: i === 0 ? "New" : "Replied",
        }));
      case "projects":
        return p.work.map((w, i) => ({
          who: p.others[i],
          title: w,
          sub: p.others[i],
          progress: p.progress[i],
        }));
      case "automations":
        return [
          {
            who: "",
            title: "Website form → create record & text you",
            sub: "Ran 128 times this month",
            status: "On",
          },
          {
            who: "",
            title: "Invoice 3 days late → polite reminder",
            sub: "Ran 42 times this month",
            status: "On",
          },
          {
            who: "",
            title: "Work complete → ask for a Google review",
            sub: "Ran 37 times this month",
            status: "On",
          },
        ];
    }
  })();
  return (
    <div className="rounded-xl border border-gray-100">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <p className="text-xs font-semibold">
          {rows.length} {id === "automations" ? "active rules" : "recent items"}
        </p>
        <span className="rounded-md border border-gray-200 px-2 py-1 text-[10px] font-medium text-gray-500">
          Export
        </span>
      </div>
      <ul className="divide-y divide-gray-100">
        {rows.map((r, i) => (
          <motion.li
            key={r.title}
            initial={animateIn ? { opacity: 0, x: -8 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.05 + i * 0.06, ease: EASE }}
            className="flex items-center gap-3 px-4 py-3"
          >
            <Avatar
              name={r.who}
              source={r.who ? "app" : "automation"}
              accent={p.accent}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{r.title}</p>
              <p className="truncate text-[11px] text-gray-500">{r.sub}</p>
              {r.progress !== undefined && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <motion.div
                    initial={animateIn ? { width: 0 } : false}
                    animate={{ width: `${r.progress}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.15 + i * 0.06,
                      ease: EASE,
                    }}
                    className="h-full rounded-full"
                    style={{ background: p.accent }}
                  />
                </div>
              )}
            </div>
            {r.progress !== undefined ? (
              <span className="text-xs font-semibold tabular-nums text-gray-700">
                {r.progress}%
              </span>
            ) : (
              r.status && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    PILL[r.status.split(" ")[0]] ?? "bg-gray-100 text-gray-600",
                  )}
                >
                  {r.status}
                </span>
              )
            )}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

const DONE: Record<FeatureId, string> = {
  scheduling: "You're booked!",
  payments: "Payment sent",
  documents: "Signed and filed",
  messaging: "Message sent",
  projects: "Milestone approved",
  automations: "",
};
const CONFIRM: Record<FeatureId, (p: Portal) => string> = {
  scheduling: () => "Confirm booking",
  payments: (p) => `Pay ${p.amounts[1]}`,
  documents: () => "Sign document",
  messaging: () => "Send message",
  projects: () => "Approve milestone",
  automations: () => "",
};

/** The customer's app, in a phone. Actions open a sheet, complete, and report back to the dashboard. */
function Phone({
  portal,
  features,
  onAction,
  onSheet,
  hint,
}: {
  portal: Portal;
  features: FeatureId[];
  onAction: (f: FeatureId, choice: number) => void;
  onSheet: (open: boolean) => void;
  hint: boolean;
}) {
  const actions = userFeatures(features);
  const [sheet, setSheet] = useState<FeatureId | null>(null);
  const [choice, setChoice] = useState(0);
  const [status, setStatus] = useState<"idle" | "working" | "done">("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setSheet(null);
    setStatus("idle");
  }, [portal.id]);
  useEffect(() => onSheet(sheet !== null), [sheet, onSheet]);

  const openSheet = (f: FeatureId) => {
    setChoice(0);
    setStatus("idle");
    setSheet(f);
  };
  const confirm = () => {
    if (!sheet || status !== "idle") return;
    const f = sheet;
    setStatus("working");
    timers.current.push(
      window.setTimeout(() => {
        setStatus("done");
        onAction(f, choice);
      }, 750),
      window.setTimeout(() => setSheet(null), 2100),
    );
  };

  const accent = portal.accent;
  return (
    <div className="mx-auto w-full max-w-[292px]">
      <div className="rounded-[2.6rem] bg-gray-950 p-[9px] shadow-[0_50px_100px_-36px_rgba(15,23,42,0.55)] ring-1 ring-gray-900/10">
        <div className="relative h-[588px] overflow-hidden rounded-[2.1rem] bg-white text-gray-900">
          {/* Status bar */}
          <div className="relative flex items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold">
            <span>9:41</span>
            <span
              className="absolute left-1/2 top-2 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-gray-950"
              aria-hidden
            />
            <span className="flex items-center gap-1" aria-hidden>
              <span className="flex items-end gap-px">
                {[4, 6, 8, 10].map((h) => (
                  <span
                    key={h}
                    className="w-[3px] rounded-sm bg-gray-900"
                    style={{ height: h }}
                  />
                ))}
              </span>
              <span className="ml-1 h-[10px] w-[20px] rounded-[3px] border border-gray-900 p-px">
                <span className="block h-full w-3/4 rounded-[1px] bg-gray-900" />
              </span>
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={portal.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex h-[calc(100%-28px)] flex-col"
            >
              {/* App header */}
              <div className="flex items-center justify-between px-5 pt-3">
                <span className="flex items-center gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ background: accent }}
                  >
                    {portal.org[0]}
                  </span>
                  <span className="text-xs font-semibold">{portal.org}</span>
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-[10px] font-semibold text-gray-700">
                  {initials(portal.user.name)}
                </span>
              </div>
              <p className="px-5 pt-4 font-display text-[22px] font-semibold tracking-tight">
                Hi, {portal.user.first}
              </p>

              {/* Next up */}
              <div
                className="mx-4 mt-3 rounded-2xl p-4 text-white shadow-[0_14px_30px_-16px_rgba(0,0,0,0.5)]"
                style={{
                  background: `linear-gradient(135deg, ${accent}, ${accent}cc 55%, #0f172a)`,
                }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
                  {portal.next.label}
                </p>
                <p className="mt-1 text-[15px] font-semibold leading-snug">
                  {portal.next.title}
                </p>
                <p className="mt-0.5 text-[11px] text-white/75">
                  {portal.next.meta}
                </p>
                {actions[0] && (
                  <button
                    type="button"
                    onClick={() => openSheet(actions[0])}
                    className="mt-3 inline-flex min-h-[32px] items-center gap-1 rounded-full bg-white/20 px-3 text-[11px] font-semibold backdrop-blur transition-colors hover:bg-white/30"
                  >
                    Open <ChevronRight className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Quick actions */}
              <p className="px-5 pt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                Quick actions
              </p>
              {actions.length ? (
                <div
                  className={cn(
                    "grid gap-2 px-4 pt-2",
                    actions.length % 2 === 0 && actions.length <= 4
                      ? "grid-cols-2"
                      : "grid-cols-3",
                  )}
                >
                  {actions.map((f, i) => {
                    const m = featureMeta(f);
                    const wide =
                      actions.length % 2 === 0 && actions.length <= 4;
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => openSheet(f)}
                        className={cn(
                          "relative flex rounded-2xl border border-gray-100 bg-gray-50 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md active:scale-95",
                          wide
                            ? "min-h-[52px] items-center gap-2.5 px-3"
                            : "min-h-[68px] flex-col items-center justify-center gap-1.5",
                        )}
                      >
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-full"
                          style={{ background: `${accent}1a`, color: accent }}
                        >
                          <m.icon className="h-4 w-4" />
                        </span>
                        <span className="text-[11px] font-semibold">
                          {m.action}
                        </span>
                        {hint && i === 0 && (
                          <>
                            <span
                              aria-hidden
                              className="pointer-events-none absolute inset-0 rounded-2xl border-2 motion-safe:animate-pulse"
                              style={{ borderColor: accent }}
                            />
                            <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gray-900 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                              Tap to try
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="px-5 pt-2 text-xs text-gray-500">
                  Automations run quietly behind the scenes.
                </p>
              )}

              {/* Recent */}
              <div className="min-h-0 flex-1 overflow-hidden">
                <p className="px-5 pt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                  Recent
                </p>
                <ul className="space-y-1.5 px-4 pt-2">
                  <li className="flex items-center gap-2.5 rounded-xl border border-gray-100 px-3 py-2">
                    <ListChecks className="h-3.5 w-3.5 text-gray-400" />
                    <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                      {portal.work[1]} updated
                    </span>
                    <span className="text-[10px] text-gray-400">Yesterday</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl border border-gray-100 px-3 py-2">
                    <MessageSquare className="h-3.5 w-3.5 text-gray-400" />
                    <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                      Reply from {portal.org}
                    </span>
                    <span className="text-[10px] text-gray-400">2 days</span>
                  </li>
                </ul>
              </div>

              {/* Tab bar */}
              <div
                className="grid shrink-0 grid-cols-4 border-t border-gray-100 bg-white px-2 pb-4 pt-2"
                aria-hidden
              >
                {(
                  [
                    [Home, "Home"],
                    [ListChecks, "Activity"],
                    [MessageSquare, "Inbox"],
                    [User, "Account"],
                  ] as const
                ).map(([Icon, label], i) => (
                  <span
                    key={label}
                    className="flex flex-col items-center gap-0.5 text-[9px] font-medium"
                    style={{ color: i === 0 ? accent : "#9ca3af" }}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Action sheet */}
          <AnimatePresence>
            {sheet && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close"
                  onClick={() => status === "idle" && setSheet(null)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-gray-950/35"
                />
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", stiffness: 380, damping: 36 }}
                  className="absolute inset-x-0 bottom-0 z-20 rounded-t-[1.75rem] bg-white px-5 pb-6 pt-3 shadow-[0_-20px_40px_-20px_rgba(0,0,0,0.4)]"
                >
                  <span className="mx-auto block h-1 w-10 rounded-full bg-gray-200" />
                  <AnimatePresence mode="wait" initial={false}>
                    {status === "done" ? (
                      <motion.div
                        key="done"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="flex flex-col items-center py-6 text-center"
                      >
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 18,
                          }}
                          className="flex h-14 w-14 items-center justify-center rounded-full text-white"
                          style={{ background: accent }}
                        >
                          <Check className="h-7 w-7" strokeWidth={3} />
                        </motion.span>
                        <p className="mt-3 text-base font-semibold">
                          {DONE[sheet]}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {portal.org} sees it instantly.
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="form"
                        exit={{ opacity: 0 }}
                        className="pt-3"
                      >
                        <SheetBody
                          f={sheet}
                          portal={portal}
                          choice={choice}
                          setChoice={setChoice}
                          signing={status === "working"}
                        />
                        <button
                          type="button"
                          onClick={confirm}
                          disabled={status !== "idle"}
                          className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-opacity disabled:opacity-80"
                          style={{ background: accent }}
                        >
                          {status === "working" ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          ) : (
                            CONFIRM[sheet](portal)
                          )}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function SheetOption({
  on,
  accent,
  onClick,
  children,
}: {
  on: boolean;
  accent: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border px-3 text-left text-xs font-medium transition-colors",
        on ? "bg-gray-50" : "border-gray-200",
      )}
      style={on ? { borderColor: accent } : undefined}
    >
      <span
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
        style={{ borderColor: on ? accent : "#d1d5db" }}
      >
        {on && (
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: accent }}
          />
        )}
      </span>
      {children}
    </button>
  );
}

function SheetBody({
  f,
  portal,
  choice,
  setChoice,
  signing,
}: {
  f: FeatureId;
  portal: Portal;
  choice: number;
  setChoice: (n: number) => void;
  signing: boolean;
}) {
  const accent = portal.accent;
  switch (f) {
    case "scheduling":
      return (
        <div>
          <p className="text-sm font-semibold">Choose a time</p>
          <div className="mt-3 space-y-2">
            {portal.slots.map((s, i) => (
              <SheetOption
                key={s}
                on={choice === i}
                accent={accent}
                onClick={() => setChoice(i)}
              >
                <span className="min-w-0 flex-1 truncate">
                  {s.split(" · ")[0]}
                </span>
                <span className="text-gray-500">{s.split(" · ")[1]}</span>
              </SheetOption>
            ))}
          </div>
        </div>
      );
    case "payments":
      return (
        <div>
          <p className="text-sm font-semibold">Invoice #1043</p>
          <p className="mt-2 font-display text-3xl font-semibold tracking-tight">
            {portal.amounts[1]}
          </p>
          <div className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 text-xs">
            <p className="flex justify-between px-3 py-2.5">
              <span className="text-gray-500">Due</span> Friday
            </p>
            <p className="flex justify-between px-3 py-2.5">
              <span className="text-gray-500">Pay with</span> Visa •••• 4242
            </p>
          </div>
        </div>
      );
    case "documents":
      return (
        <div>
          <p className="text-sm font-semibold">{portal.docs[0]}</p>
          <div className="mt-3 space-y-1.5 rounded-xl border border-gray-200 p-3">
            {[90, 75, 82, 60].map((w) => (
              <span
                key={w}
                className="block h-1.5 rounded-full bg-gray-100"
                style={{ width: `${w}%` }}
              />
            ))}
            <div className="relative mt-3 h-12 rounded-lg border border-dashed border-gray-300">
              {!signing && (
                <span className="absolute inset-0 flex items-center justify-center text-[11px] text-gray-400">
                  Sign here
                </span>
              )}
              {signing && (
                <svg
                  viewBox="0 0 160 40"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden
                >
                  <motion.path
                    d="M10 28 C 22 6, 30 34, 42 18 S 60 30, 70 16 C 78 6, 84 30, 96 22 S 118 12, 130 24 L 150 20"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.65, ease: "easeInOut" }}
                  />
                </svg>
              )}
            </div>
          </div>
        </div>
      );
    case "messaging":
      return (
        <div>
          <p className="text-sm font-semibold">Message {portal.org}</p>
          <div className="mt-3 space-y-2">
            {portal.replies.map((r, i) => (
              <SheetOption
                key={r}
                on={choice === i}
                accent={accent}
                onClick={() => setChoice(i)}
              >
                <span className="truncate">{r}</span>
              </SheetOption>
            ))}
          </div>
        </div>
      );
    case "projects":
      return (
        <div>
          <p className="text-sm font-semibold">Progress</p>
          <ul className="mt-3 space-y-3">
            {portal.work.map((w, i) => (
              <li key={w}>
                <p className="flex justify-between text-xs">
                  <span className="font-medium">{w}</span>
                  <span className="text-gray-500">{portal.progress[i]}%</span>
                </p>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${portal.progress[i]}%` }}
                    transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
                    className="block h-full rounded-full"
                    style={{ background: accent }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "automations":
      return null;
  }
}
