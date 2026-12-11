// Healthcare: calm, clinical, reassuring. Soft mint and clinical teal, a humanist serif with italic
// accents. The hero is a layered, pointer-parallax composition of a practice website, a live booking
// card and a confirmation; every capability has a working preview of the patient experience.
import { Accessibility, Baby, Bone, Brain, CalendarCheck, Car, Check, ClipboardList, CreditCard, FileText, Heart, HeartPulse, Lock, MapPin, Navigation, Phone, Search, ShieldCheck, Smile, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, Browser, chip, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Avatar, Btn, Chip, Click, Cursor, Field, Layer, Line, Parallax, Tick, Toggle } from "../mock";

const CLINIC = "Bayou Family Health";

function SiteNav() {
  return (
    <div className="flex items-center justify-between border-b border-black/[0.06] px-6 py-3.5 text-[12px]">
      <span className="flex items-center gap-2 font-semibold">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--i-accent)] text-white">
          <HeartPulse className="h-3.5 w-3.5" />
        </span>
        {CLINIC}
      </span>
      <span className="flex items-center gap-5 opacity-60">
        <span>Services</span>
        <span>Providers</span>
        <span>Patients</span>
        <span>Locations</span>
      </span>
      <Btn className="h-8 px-4 text-[11.5px]">Book a visit</Btn>
    </div>
  );
}

const SLOTS = ["8:30", "9:15", "10:00", "11:30", "1:45", "3:00"];

function Slots({ cols = 3, pick = 2 }: { cols?: number; pick?: number }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {SLOTS.map((s, i) => (
        <span key={s} className={cn("rounded-full border border-black/10 bg-white py-2 text-center text-[12px] font-medium", i === pick && "ix-slot")} style={{ ["--delay" as string]: "0.6s" }}>
          {s}
        </span>
      ))}
    </div>
  );
}

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container className="relative grid items-center gap-16 lg:grid-cols-[1fr_1.08fr] lg:gap-10">
        <HeroCopy {...props} h1Class="text-[2.6rem] leading-[1.02] sm:text-[3.6rem] xl:text-[4.35rem]" accentClass="italic text-[color:var(--i-accent)]" />
        <Parallax className="relative h-[460px] sm:h-[540px]" >
          <Layer depth={8} className="absolute right-0 top-0 w-[92%]">
            <Browser url="bayoufamilyhealth.com">
              <SiteNav />
              <div className="grid grid-cols-[1.1fr_1fr] gap-6 p-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--i-accent)]">Primary & specialty care</p>
                  <p className="i-display mt-2 text-[28px] leading-[1.05]">
                    Care that fits <em className="text-[color:var(--i-accent)]">your life</em>
                  </p>
                  <div className="mt-3 space-y-1.5">
                    <Line w="92%" />
                    <Line w="74%" />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Btn className="h-8 px-4 text-[11px]">Book online</Btn>
                    <Btn solid={false} className="h-8 px-4 text-[11px]">Find a provider</Btn>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    [Stethoscope, "Primary care"],
                    [Heart, "Cardiology"],
                    [Baby, "Pediatrics"],
                    [Bone, "Orthopedics"],
                  ].map(([I, t]) => {
                    const Icon = I as typeof Heart;
                    return (
                      <div key={t as string} className="rounded-xl border border-black/[0.06] bg-[var(--i-soft)] p-3">
                        <Icon className="h-4 w-4 text-[color:var(--i-accent)]" />
                        <p className="mt-2 text-[11px] font-semibold">{t as string}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Browser>
          </Layer>
          <Layer depth={22} delay={0.25} className="absolute bottom-0 left-0 w-[58%] min-w-[270px]">
            <div className="rounded-3xl border border-white bg-white/95 p-5 shadow-[0_40px_80px_-30px_rgba(13,124,111,0.45)] backdrop-blur">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--i-soft)] text-[color:var(--i-accent)]">
                  <CalendarCheck className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold">Request an appointment</p>
                  <p className="text-[11px] text-[color:var(--i-muted)]">Annual physical · Wed, Mar 18</p>
                </div>
              </div>
              <div className="mt-4">
                <Slots />
              </div>
              <div className="mt-4 flex h-10 items-center justify-center rounded-full bg-[var(--i-accent)] text-[13px] font-semibold text-white">Confirm request</div>
            </div>
          </Layer>
          <Layer depth={34} delay={0.5} className="absolute right-2 top-[46%] w-[240px]">
            <div className="flex items-center gap-3 rounded-2xl border border-[#d7ebe4] bg-white p-4 shadow-[0_30px_60px_-24px_rgba(13,124,111,0.45)]" style={{ ["--dur" as string]: "7s" }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--i-accent)] text-white">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              <div>
                <p className="text-[13px] font-semibold">Request received</p>
                <p className="text-[11px] text-[color:var(--i-muted)]">We'll confirm by text today</p>
              </div>
            </div>
          </Layer>
          <Layer depth={14} delay={0.7} className="absolute -left-2 top-6 hidden sm:block">
            <span className={cn(chip, "bg-white shadow-lg")}>
              <Accessibility className="h-3.5 w-3.5 text-[color:var(--i-accent)]" /> Built toward WCAG 2.1 AA
            </span>
          </Layer>
        </Parallax>
      </Container>
    </section>
  );
}

// ── Capability previews (800 × 513) ─────────────────────────────────────────────────────────────
function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-[#fbfdfc] text-[#0f2a2a] [--m-r:12px]";
  if (i === 0)
    return (
      <div className={wrap}>
        <SiteNav />
        <div className="px-8 py-7">
          <p className="i-display text-[30px]">Find care for what you need</p>
          <div className="mt-5">
            <Field icon={Search} value="knee pain" focus />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              [Bone, "Orthopedics & sports", "Knee, hip and joint care"],
              [Heart, "Cardiology", "Heart health and screening"],
              [Brain, "Neurology", "Headaches, sleep, memory"],
              [Baby, "Pediatrics", "Newborns through teens"],
              [Smile, "Dermatology", "Skin, hair and nails"],
              [Stethoscope, "Primary care", "Checkups and prevention"],
            ].map(([I, t, d], k) => {
              const Icon = I as typeof Heart;
              return (
                <div key={t as string} className={cn("rounded-2xl border p-4 transition-all", k === 0 ? "border-[color:var(--i-accent)] bg-[var(--i-soft)] shadow-[0_16px_30px_-20px_var(--i-accent)]" : "border-black/[0.07] bg-white")}>
                  <Icon className="h-5 w-5 text-[color:var(--i-accent)]" />
                  <p className="mt-3 text-[13.5px] font-semibold">{t as string}</p>
                  <p className="mt-0.5 text-[11.5px] opacity-60">{d as string}</p>
                </div>
              );
            })}
          </div>
        </div>
        <Cursor path={[[70, 40], [30, 56]]} />
        <Click at={[31, 58]} delay={2.3} />
      </div>
    );
  if (i === 1)
    return (
      <div className={wrap}>
        <SiteNav />
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <p className="i-display text-[26px]">Our providers</p>
            <div className="flex gap-2">
              <Chip on>Family medicine</Chip>
              <Chip on>Speaks Spanish</Chip>
              <Chip>Accepting new patients</Chip>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-4">
            {[
              ["ER", "Dr. Elena Ruiz, MD", "Family medicine", ["English", "Spanish"], 168],
              ["MO", "Dr. Marcus Oyelaran, DO", "Internal medicine", ["English"], 200],
              ["LT", "Dr. Linh Tran, MD", "Pediatrics", ["English", "Vietnamese"], 140],
            ].map(([ini, n, s, langs, h], k) => (
              <motion.div key={n as string} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + k * 0.12 }} className="rounded-2xl border border-black/[0.07] bg-white p-5">
                <Avatar initials={ini as string} hue={h as number} size={52} />
                <p className="mt-4 text-[14px] font-semibold">{n as string}</p>
                <p className="text-[12px] opacity-60">{s as string}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(langs as string[]).map((l) => (
                    <span key={l} className="rounded-full bg-[var(--i-soft)] px-2 py-0.5 text-[10.5px] font-medium text-[color:var(--i-accent)]">
                      {l}
                    </span>
                  ))}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Accepting new patients
                </p>
                <Btn className="mt-4 h-8 w-full text-[11.5px]">View profile</Btn>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className={cn(wrap, "grid grid-cols-[220px_1fr]")}>
        <div className="border-r border-black/[0.06] bg-[var(--i-soft)] p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">Request a visit</p>
          {["Reason for visit", "Provider", "Date & time", "Your details"].map((s, k) => (
            <div key={s} className="mt-5 flex items-center gap-3 text-[13px]">
              {k < 2 ? <Tick /> : <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] font-bold", k === 2 ? "border-[color:var(--i-accent)] text-[color:var(--i-accent)]" : "border-black/15 opacity-50")}>{k + 1}</span>}
              <span className={cn(k === 2 ? "font-semibold" : k > 2 && "opacity-50")}>{s}</span>
            </div>
          ))}
          <div className="mt-8 rounded-xl bg-white p-3 text-[11.5px]">
            <p className="font-semibold">Dr. Elena Ruiz</p>
            <p className="opacity-60">Annual physical · 30 min</p>
          </div>
        </div>
        <div className="p-7">
          <div className="flex items-center justify-between">
            <p className="i-display text-[24px]">March 2027</p>
            <span className="text-[12px] opacity-60">Main campus · Upper Kirby</span>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px]">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, k) => (
              <span key={k} className="py-1 font-semibold opacity-40">
                {d}
              </span>
            ))}
            {Array.from({ length: 21 }, (_, k) => k + 8).map((d) => (
              <span key={d} className={cn("rounded-lg py-2", d === 18 ? "bg-[var(--i-accent)] font-semibold text-white" : [13, 14, 20, 21, 27, 28].includes(d) ? "opacity-25" : "bg-white")}>
                {d}
              </span>
            ))}
          </div>
          <p className="mt-5 text-[12px] font-semibold">Available Wednesday</p>
          <div className="mt-2">
            <Slots cols={6} />
          </div>
          <Btn className="mt-5 w-full">Continue</Btn>
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.15fr_1fr] gap-6 p-8")}>
        <div className="rounded-2xl border border-black/[0.07] bg-white p-6">
          <p className="i-display text-[22px]">Contact the office</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Field label="Name" value="Jordan Ellis" />
            <Field label="Phone" value="(713) 555-0142" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Best time to call" value="Mornings" />
            <Field label="Topic" value="Scheduling" focus />
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-xl bg-[var(--i-soft)] p-4 text-[12px]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--i-accent)]" />
            <p>Please don't include symptoms or health details here. Clinical questions go through your secure patient portal.</p>
          </div>
          <Btn className="mt-4 w-full">Send</Btn>
        </div>
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">How this form is set up</p>
          {[
            ["Collects contact details only", true],
            ["Clinical questions routed to portal", true],
            ["Ad trackers off on patient pages", true],
            ["Health data sent to non-HIPAA tools", false],
          ].map(([t, on]) => (
            <div key={t as string} className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-white px-4 py-3.5 text-[12.5px]">
              <span className={cn(!on && "opacity-50 line-through")}>{t as string}</span>
              <Toggle on={on as boolean} />
            </div>
          ))}
          <div className="flex items-center gap-2 pt-2 text-[11.5px] text-[color:var(--i-accent)]">
            <ShieldCheck className="h-4 w-4" /> Reviewed with your compliance team
          </div>
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className={wrap}>
        <SiteNav />
        <div className="grid grid-cols-[1fr_1.25fr] gap-6 px-8 py-7">
          <div>
            <p className="i-display text-[26px]">For patients</p>
            <div className="mt-4 space-y-2.5">
              {[
                [CreditCard, "Insurance we accept"],
                [FileText, "New-patient forms (PDF)"],
                [Car, "Directions & parking"],
                [ClipboardList, "Billing & payments"],
              ].map(([I, t], k) => {
                const Icon = I as typeof Car;
                return (
                  <div key={t as string} className={cn("flex items-center gap-3 rounded-xl border px-4 py-3 text-[13px]", k === 1 ? "border-[color:var(--i-accent)] bg-[var(--i-soft)]" : "border-black/[0.07] bg-white")}>
                    <Icon className="h-4 w-4 text-[color:var(--i-accent)]" /> {t as string}
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">Frequently asked</p>
            {[
              ["Do I need a referral to see a specialist?", true],
              ["What should I bring to my first visit?", false],
              ["How do I get my lab results?", false],
              ["Do you offer telehealth visits?", false],
            ].map(([q, open]) => (
              <div key={q as string} className="border-b border-black/[0.07] py-3.5">
                <p className="flex items-center justify-between text-[13px] font-semibold">
                  {q as string} <span className="text-[color:var(--i-accent)]">{open ? "–" : "+"}</span>
                </p>
                {open && (
                  <div className="mt-2 space-y-1.5">
                    <Line w="96%" />
                    <Line w="82%" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  return (
    <div className={cn(wrap, "bg-white")}>
      <div className="flex items-center gap-3 border-b border-black/[0.06] px-6 py-4">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-full border border-black/10 px-4 text-[13px] shadow-sm">
          <Search className="h-4 w-4 opacity-50" /> family doctor near me
        </div>
      </div>
      <div className="grid grid-cols-[1fr_1.1fr]">
        <div className="relative h-[460px] overflow-hidden bg-[#e8efe9]">
          <svg viewBox="0 0 400 460" className="absolute inset-0 h-full w-full">
            <path d="M0 120 Q200 90 400 140" stroke="#fff" strokeWidth="14" fill="none" />
            <path d="M120 0 Q150 230 100 460" stroke="#fff" strokeWidth="10" fill="none" />
            <path d="M0 330 Q220 300 400 360" stroke="#cfe2f1" strokeWidth="22" fill="none" />
            <path d="M260 0 V460" stroke="#fff" strokeWidth="8" />
          </svg>
          {[
            [30, 30, false],
            [62, 52, true],
            [40, 72, false],
          ].map(([x, y, me], k) => (
            <span key={k} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${y}%` }}>
              <MapPin className={cn("drop-shadow", me ? "h-10 w-10 fill-[var(--i-accent)] text-white" : "h-7 w-7 fill-[#7a8a8a] text-white")} />
            </span>
          ))}
        </div>
        <div className="p-5">
          <div className="rounded-2xl border-2 border-[color:var(--i-accent)] p-5 shadow-[0_20px_40px_-28px_var(--i-accent)]">
            <p className="text-[16px] font-semibold">{CLINIC}</p>
            <p className="text-[12px] opacity-60">Family practice · Upper Kirby</p>
            <p className="mt-2 text-[12px]">
              <span className="font-semibold text-emerald-700">Open</span> · Closes 5 PM
            </p>
            <div className="mt-4 flex gap-2">
              <Btn className="h-8 px-3 text-[11px]">
                <Navigation className="h-3.5 w-3.5" /> Directions
              </Btn>
              <Btn solid={false} className="h-8 px-3 text-[11px]">
                <Phone className="h-3.5 w-3.5" /> Call
              </Btn>
              <Btn solid={false} className="h-8 px-3 text-[11px]">
                <CalendarCheck className="h-3.5 w-3.5" /> Book
              </Btn>
            </div>
          </div>
          {["Riverside Medical Group", "Heights Primary Care"].map((n) => (
            <div key={n} className="mt-3 rounded-2xl border border-black/[0.07] p-4 opacity-60">
              <p className="text-[13px] font-semibold">{n}</p>
              <Line w="60%" className="mt-2" />
            </div>
          ))}
          <div className="mt-5 space-y-2 text-[12px]">
            {["Location page for each office", "Structured data for hours & services", "Google Business Profile aligned"].map((t) => (
              <p key={t} className="flex items-center gap-2">
                <Tick className="h-4 w-4" /> {t}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export const medical: IndustryTheme = {
  key: "medical",
  fontHref: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap",
  vars: {
    "--i-bg": "#ffffff",
    "--i-fg": "#0f2a2a",
    "--i-muted": "#4d6665",
    "--i-accent": "#0d7c6f",
    "--i-accent2": "#60a5fa",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#e2ebe8",
    "--i-soft": "#f2f7f5",
    "--i-display": "'Fraunces', Georgia, serif",
    "--i-display-weight": "430",
    "--i-display-track": "-0.02em",
    "--i-body": "'Figtree', system-ui, sans-serif",
    "--i-mono": "'JetBrains Mono', ui-monospace, monospace",
    "--i-r": "22px",
    "--i-btn": "999px",
    "--i-cta-bg": "#0d3b36",
    "--i-cta-fg": "#eafff8",
  },
  Hero,
  Preview,
  stage: { url: "bayoufamilyhealth.com" },
  fixes: [0, 4, 3, 5],
  problemLabel: (i) => ["Discovery", "Front desk", "Privacy", "Local search"][i] ?? "",
  labels: {
    problems: { kicker: "The problem", title: "Why patients leave before they book", intro: "The friction we see on most practice websites, and the capability that removes each one. Select a problem to see the fix." },
    capabilities: { kicker: "What we build", title: "A patient experience, end to end", intro: "Every piece of the journey from first search to booked visit, designed for patients and built to protect their privacy." },
    research: "What patients expect online",
    work: "Practices we've built for",
    pricing: { kicker: "Transparent pricing", title: "Clear starting prices" },
    faq: "Questions practices ask us",
    cta: { title: "Ready to welcome more new patients?", body: "Book a free consultation. We'll review your current site and send a clear written plan and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#5eead4] opacity-20 blur-[100px]" />
      <svg className="absolute inset-x-0 bottom-10 h-24 w-full opacity-30" viewBox="0 0 1200 100" preserveAspectRatio="none">
        <path className="ix-ecg" style={{ animationDuration: "5s" }} d="M0 60 H420 L440 60 L462 14 L486 96 L506 36 L520 60 H1200" fill="none" stroke="#5eead4" strokeWidth="2" />
      </svg>
    </>
  ),
};

