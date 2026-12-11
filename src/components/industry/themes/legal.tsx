// Legal: chambers, modernized. Night navy and parchment with bronze, a classical serif set with
// precision, square geometry and hairlines. The hero layers a firm website, a live intake card and
// a booked-consultation notice over an engraved scales watermark; previews show the client journey.
import { ArrowRight, Briefcase, Building2, CalendarCheck, Check, FileLock2, Gavel, GraduationCap, Home, Lock, MapPin, Phone, Scale, Search, ShieldCheck, Users } from "lucide-react";
import { Container } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { HeroCopy, Browser, PhoneFrame, type IndustryTheme, type PreviewProps, type SectionProps } from "../kit";
import { Btn, Chip, Click, Cursor, Field, Layer, Line, Parallax, Select, Tick } from "../mock";

const FIRM = "Hale & Whitmore";
const NAVY = "#0f1626";
const GOLD = "#c9a46a";

function ScalesMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 420" className={className} aria-hidden>
      <g fill="none" stroke={GOLD} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
        <path className="ix-draw" style={{ ["--len" as string]: 420, ["--dur" as string]: "2.6s" }} d="M200 40 V360" />
        <path className="ix-draw" style={{ ["--len" as string]: 300, ["--delay" as string]: "0.4s" }} d="M70 100 Q200 70 330 100" />
        <circle className="ix-draw" style={{ ["--len" as string]: 80 }} cx="200" cy="32" r="10" />
        <path className="ix-draw" style={{ ["--len" as string]: 400, ["--delay" as string]: "1s" }} d="M70 100 L30 220 M70 100 L110 220 M22 220 Q70 262 118 220 Z M330 100 L290 220 M330 100 L370 220 M282 220 Q330 262 378 220 Z" />
        <path className="ix-draw" style={{ ["--len" as string]: 400, ["--delay" as string]: "1.6s" }} d="M140 360 H260 M120 380 H280 M150 360 Q200 330 250 360" />
      </g>
    </svg>
  );
}

function FirmNav({ dark, compact }: { dark?: boolean; compact?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between border-b px-7 py-4 text-[12px]", dark ? "border-white/10 text-[#f3ead8]" : "border-black/[0.07]")}>
      <span className="i-display flex items-center gap-2 whitespace-nowrap text-[17px] tracking-wide">
        <Scale className="h-4 w-4" style={{ color: GOLD }} /> {FIRM}
      </span>
      <span className="flex items-center gap-6 whitespace-nowrap opacity-70">
        <span>Practice areas</span>
        <span>Attorneys</span>
        {!compact && <span>Results</span>}
        {!compact && <span>Contact</span>}
      </span>
      <span className="whitespace-nowrap border px-3 py-1.5 text-[11px] font-semibold" style={{ borderColor: GOLD, color: dark ? GOLD : NAVY }}>
        Free consultation
      </span>
    </div>
  );
}

function Hero(props: SectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#f6f3ee] pb-28 pt-32 lg:pb-36 lg:pt-40">
      <ScalesMark className="pointer-events-none absolute -right-24 top-10 h-[620px] w-[620px] opacity-[0.16]" />
      <Container className="relative grid items-center gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div className="[--i-accent:#0f1626] [--i-accent-fg:#f6f2ea]">
          <HeroCopy
            {...props}
            h1Class="text-[2.7rem] leading-[1.0] sm:text-[3.8rem] xl:text-[4.6rem]"
            accentClass="italic text-[#8a6a3b]"
            eyebrowClass="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8a6a3b] [font-family:var(--i-body)] not-italic before:h-px before:w-10 before:bg-[#8a6a3b]"
          />
        </div>
        <Parallax className="relative h-[460px] sm:h-[540px]">
          <Layer depth={8} className="absolute right-0 top-0 w-[94%]">
            <Browser url="haleandwhitmore.com">
              <div className="bg-[#f6f2ea] text-[#14171f]">
                <FirmNav compact />
                <div className="grid grid-cols-[1.25fr_1fr] gap-6 px-7 py-7">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.3em]" style={{ color: "#8a6a3b" }}>
                      Houston trial attorneys
                    </p>
                    <p className="i-display mt-3 text-[34px] leading-[1.02]">
                      Clear counsel when it <em style={{ color: "#8a6a3b" }}>matters most</em>
                    </p>
                    <div className="mt-4 space-y-1.5">
                      <Line w="94%" />
                      <Line w="70%" />
                    </div>
                    <span className="mt-5 inline-flex h-9 items-center gap-2 px-4 text-[11.5px] font-semibold text-white" style={{ background: NAVY }}>
                      Request a consultation <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="space-y-2">
                    {["Family law", "Business litigation", "Estate planning", "Personal injury"].map((a) => (
                      <div key={a} className="flex items-center justify-between border-b border-black/10 py-2.5 text-[12.5px]">
                        <span className="i-display text-[15px]">{a}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Browser>
          </Layer>
          <Layer depth={24} delay={0.25} className="absolute bottom-0 left-0 w-[56%] min-w-[270px]">
            <div className="border border-[#ddd3c2] bg-white/95 p-5 text-[#14171f] shadow-[0_40px_80px_-30px_rgba(20,23,31,0.35)] backdrop-blur">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8a6a3b]">Consultation request · 2 of 3</p>
              <p className="i-display mt-2 text-[20px]">What kind of matter is this?</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                {["Family law", "Business", "Estate", "Injury"].map((t, k) => (
                  <span key={t} className={cn("border px-3 py-2", k === 0 ? "border-[#0f1626] bg-[#0f1626] text-[#f3ead8]" : "border-black/10 text-black/55")}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-4 h-1 bg-black/10">
                <div className="h-full w-2/3 bg-[#8a6a3b]" />
              </div>
            </div>
          </Layer>
          <Layer depth={36} delay={0.5} className="absolute right-3 top-[48%] w-[250px]">
            <div className="flex items-center gap-3 border border-[#ddd3c2] bg-white p-4 text-[#14171f] shadow-[0_30px_60px_-24px_rgba(20,23,31,0.35)]" style={{ ["--dur" as string]: "7s" }}>
              <span className="flex h-9 w-9 items-center justify-center" style={{ background: NAVY, color: GOLD }}>
                <CalendarCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-semibold">Consultation requested</p>
                <p className="text-[11px] opacity-60">Routed to the family law team</p>
              </div>
            </div>
          </Layer>
        </Parallax>
      </Container>
    </section>
  );
}

// ── Capability previews ─────────────────────────────────────────────────────────────────────────
function Preview({ i }: PreviewProps) {
  const wrap = "relative h-full bg-[#f6f2ea] text-[#14171f] [--m-r:0px] [--m-btn:0px] [--i-accent:#0f1626] [--i-accent-fg:#f3ead8]";
  if (i === 0)
    return (
      <div className={wrap}>
        <FirmNav />
        <div className="grid grid-cols-[230px_1fr]">
          <div className="border-r border-black/[0.08] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8a6a3b" }}>
              Practice areas
            </p>
            {[
              [Users, "Family law"],
              [Briefcase, "Business litigation"],
              [Home, "Estate planning"],
              [Gavel, "Criminal defense"],
              [Building2, "Real estate"],
            ].map(([I, t], k) => {
              const Icon = I as typeof Users;
              return (
                <p key={t as string} className={cn("mt-1 flex items-center gap-3 px-3 py-2.5 text-[13px]", k === 0 && "bg-[#0f1626] text-[#f3ead8]")}>
                  <Icon className="h-4 w-4" style={{ color: GOLD }} /> {t as string}
                </p>
              );
            })}
          </div>
          <div className="p-8">
            <p className="i-display text-[34px] leading-none">Family law</p>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed opacity-70">Divorce, custody and support matters handled with discretion, explained in plain language so you know what happens next.</p>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8a6a3b" }}>
              What we handle
            </p>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px]">
              {["Divorce", "Child custody", "Child & spousal support", "Property division", "Prenuptial agreements", "Modifications"].map((t) => (
                <p key={t} className="flex items-center gap-2">
                  <span className="h-px w-3" style={{ background: GOLD }} /> {t}
                </p>
              ))}
            </div>
            <div className="mt-7 flex gap-3">
              <Btn>Request a consultation</Btn>
              <Btn solid={false}>Meet the team</Btn>
            </div>
          </div>
        </div>
      </div>
    );
  if (i === 1)
    return (
      <div className={cn(wrap, "grid grid-cols-[280px_1fr]")}>
        <div className="relative flex flex-col justify-end bg-[linear-gradient(160deg,#ece4d4,#e2d6bf)] p-7 text-[#14171f]">
          <span className="i-display absolute left-7 top-7 text-[96px] leading-none opacity-20" style={{ color: GOLD }}>
            CH
          </span>
          <p className="i-display text-[28px] leading-tight">Catherine M. Hale</p>
          <p className="mt-1 text-[12px] uppercase tracking-[0.24em]" style={{ color: GOLD }}>
            Founding partner
          </p>
          <span className="mt-5 inline-flex w-fit items-center gap-2 border border-white/20 px-3 py-1.5 text-[11px]">
            <Phone className="h-3.5 w-3.5" /> Direct line
          </span>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8a6a3b" }}>
                <Scale className="h-3.5 w-3.5" /> Bar admissions
              </p>
              <ul className="mt-3 space-y-2 text-[13px]">
                <li>State Bar of Texas</li>
                <li>U.S. District Court, Southern District of Texas</li>
                <li>U.S. Court of Appeals, Fifth Circuit</li>
              </ul>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8a6a3b" }}>
                <GraduationCap className="h-3.5 w-3.5" /> Education
              </p>
              <ul className="mt-3 space-y-2 text-[13px]">
                <li>J.D., law school</li>
                <li>B.A., university</li>
              </ul>
            </div>
          </div>
          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8a6a3b" }}>
            Practice focus
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Complex divorce", "High-asset property division", "Custody disputes", "Mediation"].map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          </div>
          <div className="mt-7 space-y-1.5">
            <Line w="96%" />
            <Line w="90%" />
            <Line w="64%" />
          </div>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.3fr_1fr] gap-6 p-8")}>
        <div className="border border-black/10 bg-white p-7">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] opacity-60">
            <span>Consultation request</span>
            <span>Step 2 of 3</span>
          </div>
          <div className="mt-3 h-1 bg-black/10">
            <div className="h-full w-2/3 bg-[#0f1626]" />
          </div>
          <p className="i-display mt-6 text-[24px]">Tell us about your matter</p>
          <div className="mt-4 grid grid-cols-4 gap-2 text-[12px]">
            {["Family", "Business", "Estate", "Injury"].map((t, k) => (
              <span key={t} className={cn("border px-2 py-2.5 text-center", k === 0 ? "border-[#0f1626] bg-[#0f1626] text-[#f3ead8]" : "border-black/15")}>
                {t}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Select label="County" value="Harris County" />
            <Field label="When did this begin?" value="March 2027" />
          </div>
          <Field className="mt-3" label="Briefly, what's happening?" value="Filing for divorce, two children" focus />
          <Btn className="mt-5 w-full">Continue</Btn>
        </div>
        <div className="space-y-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] opacity-60">Behind the scenes</p>
          {[
            ["Routed to", "Family law team"],
            ["Conflict check", "Flagged for review"],
            ["Calendar", "Consult slots offered"],
            ["Follow-up", "Same business day"],
          ].map(([k, v], n) => (
            <div key={k} className="flex items-center justify-between border border-black/10 bg-white px-4 py-3.5 text-[12.5px]">
              <span className="opacity-60">{k}</span>
              <span className="flex items-center gap-2 font-semibold">
                {v} {n < 3 && <Check className="h-3.5 w-3.5" style={{ color: "#8a6a3b" }} />}
              </span>
            </div>
          ))}
          <p className="pt-2 text-[10.5px] leading-relaxed opacity-50">Submitting this form does not create an attorney-client relationship.</p>
        </div>
      </div>
    );
  if (i === 3)
    return (
      <div className={cn(wrap, "bg-white")}>
        <div className="border-b border-black/[0.06] px-6 py-4">
          <div className="flex h-10 items-center gap-2 rounded-full border border-black/10 px-4 text-[13px] shadow-sm">
            <Search className="h-4 w-4 opacity-50" /> family law attorney houston
          </div>
        </div>
        <div className="grid grid-cols-[1fr_1.1fr]">
          <div className="relative h-[460px] overflow-hidden bg-[#ebe8e1]">
            <svg viewBox="0 0 400 460" className="absolute inset-0 h-full w-full">
              <path d="M0 160 Q200 120 400 180" stroke="#fff" strokeWidth="14" fill="none" />
              <path d="M150 0 Q170 240 120 460" stroke="#fff" strokeWidth="10" fill="none" />
              <path d="M300 0 V460" stroke="#fff" strokeWidth="8" />
            </svg>
            {[
              [28, 34, false],
              [58, 50, true],
              [42, 74, false],
            ].map(([x, y, me], k) => (
              <span key={k} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${y}%` }}>
                <MapPin className={cn("drop-shadow", me ? "h-10 w-10 fill-[#0f1626] text-[#c9a46a]" : "h-7 w-7 fill-[#9a9a9a] text-white")} />
              </span>
            ))}
          </div>
          <div className="p-5">
            <div className="border-2 border-[#0f1626] p-5">
              <p className="i-display text-[20px]">{FIRM}</p>
              <p className="text-[12px] opacity-60">Family law attorney · Galleria area</p>
              <p className="mt-2 text-[12px]">
                <span className="font-semibold text-emerald-700">Open</span> · Closes 6 PM
              </p>
              <div className="mt-4 flex gap-2">
                <Btn className="h-8 px-3 text-[11px]">Website</Btn>
                <Btn solid={false} className="h-8 px-3 text-[11px]">
                  <Phone className="h-3.5 w-3.5" /> Call
                </Btn>
              </div>
            </div>
            {["Other firm A", "Other firm B"].map((n) => (
              <div key={n} className="mt-3 border border-black/10 p-4 opacity-50">
                <p className="text-[13px] font-semibold">{n}</p>
                <Line w="60%" className="mt-2" />
              </div>
            ))}
            <div className="mt-5 space-y-2 text-[12px]">
              {["A page for every practice area", "Attorney & LegalService structured data", "Google Business Profile aligned"].map((t) => (
                <p key={t} className="flex items-center gap-2">
                  <Tick className="h-4 w-4" /> {t}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className={cn(wrap, "grid grid-cols-[1.1fr_1fr] gap-6 p-8")}>
        <div className="border border-black/10 bg-white p-7">
          <div className="flex items-center gap-2 bg-[#0f1626] px-4 py-2.5 text-[11.5px] text-[#f3ead8]">
            <FileLock2 className="h-4 w-4" style={{ color: GOLD }} /> Confidential · sent over an encrypted connection
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Field label="Full name" value="Avery Collins" />
            <Field label="Email" value="avery@email.com" />
          </div>
          <Field className="mt-3" label="How can we help?" placeholder="A short summary is enough" focus />
          <Btn className="mt-5 w-full">
            <Lock className="h-4 w-4" /> Send securely
          </Btn>
        </div>
        <div>
          <div className="flex items-center gap-4 border border-black/10 bg-white p-5">
            <span className="flex h-12 w-12 items-center justify-center bg-[#0f1626]" style={{ color: GOLD }}>
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <p className="i-display text-[20px]">Secure by design</p>
              <p className="text-[12px] opacity-60">How inquiries are protected</p>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {["HTTPS on every page", "Spam & bot protection", "Inquiries go to a limited inbox", "No sensitive details in analytics", "Hosting with automatic updates"].map((t) => (
              <p key={t} className="flex items-center gap-3 border-b border-black/10 py-3 text-[13px]">
                <Check className="h-4 w-4" style={{ color: "#8a6a3b" }} /> {t}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  return (
    <div className={cn(wrap, "flex items-center justify-center gap-10 bg-[#ece6da]")}>
      {[0, 1].map((k) => (
        <PhoneFrame key={k} className="w-[230px]">
          <div className="h-[440px] bg-[#f6f2ea] pt-8 text-[#14171f]">
            <div className="flex items-center justify-between px-4 text-[11px]">
              <span className="i-display text-[14px]">{FIRM}</span>
              <span className="opacity-60">Menu</span>
            </div>
            {k === 0 ? (
              <div className="px-4 pt-6">
                <p className="text-[9px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#8a6a3b" }}>
                  Family law
                </p>
                <p className="i-display mt-2 text-[24px] leading-tight">Divorce & custody, explained clearly</p>
                <div className="mt-3 space-y-1.5">
                  <Line w="95%" />
                  <Line w="80%" />
                  <Line w="88%" />
                </div>
                <div className="mt-5 space-y-2">
                  {["What to expect", "Fees & consultations", "Meet your attorney"].map((t) => (
                    <p key={t} className="flex items-center justify-between border-b border-black/10 py-2 text-[11.5px]">
                      {t} <ArrowRight className="h-3 w-3 opacity-40" />
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-[400px] flex-col justify-end">
                <div className="px-4 pb-4">
                  <p className="i-display text-[22px] leading-tight">Talk to an attorney today</p>
                  <p className="mt-2 text-[11px] opacity-60">Free 20-minute consultation</p>
                </div>
                <div className="grid grid-cols-2 gap-px bg-black/10">
                  <span className="relative flex h-12 items-center justify-center gap-1.5 bg-[#0f1626] text-[12px] font-semibold text-[#f3ead8]">
                    <Phone className="h-3.5 w-3.5" style={{ color: GOLD }} /> Call now
                  </span>
                  <span className="flex h-12 items-center justify-center bg-white text-[12px] font-semibold">Request consult</span>
                </div>
              </div>
            )}
          </div>
        </PhoneFrame>
      ))}
      <Cursor path={[[46, 30], [62, 86]]} />
      <Click at={[63, 87]} delay={2.3} />
    </div>
  );
}

export const legal: IndustryTheme = {
  key: "legal",
  fontHref: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Libre+Franklin:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap",
  vars: {
    "--i-bg": "#fdfcfa",
    "--i-fg": "#14171f",
    "--i-muted": "#5c5850",
    "--i-accent": "#8a6a3b",
    "--i-accent2": "#c9a46a",
    "--i-accent-fg": "#ffffff",
    "--i-surface": "#ffffff",
    "--i-line": "#e7e0d4",
    "--i-soft": "#f6f3ee",
    "--i-display": "'Cormorant Garamond', Georgia, serif",
    "--i-display-weight": "600",
    "--i-display-track": "-0.01em",
    "--i-body": "'Libre Franklin', system-ui, sans-serif",
    "--i-mono": "'IBM Plex Mono', ui-monospace, monospace",
    "--i-r": "2px",
    "--i-btn": "0px",
    "--i-cta-bg": "#0f1626",
    "--i-cta-fg": "#f3ead8",
  },
  Hero,
  Preview,
  stage: { url: "haleandwhitmore.com" },
  fixes: [1, 0, 2, 3],
  problemLabel: (i) => `Exhibit ${"ABCD"[i]}`,
  labels: {
    problems: { kicker: "The record", title: "Where firm websites lose the client", intro: "Four findings we see on most law firm websites, each paired with the capability that resolves it. Select one to see the remedy." },
    capabilities: { kicker: "The brief", title: "Built around how clients choose counsel", intro: "From the first search to a booked consultation, every page is set out to earn trust and capture the right matters." },
    research: "The evidence",
    work: "Firms we've represented online",
    pricing: { kicker: "Fee schedule", title: "Clear, fixed starting fees" },
    faq: "Questions counsel asks us",
    cta: { title: "Make your firm the obvious choice.", body: "Book a free consultation. We'll review your current site and send a written plan and fixed price, with no obligation." },
  },
  CtaArt: () => (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(201,164,106,0.22),transparent_55%)]" />
      <ScalesMark className="absolute -bottom-24 -right-10 h-[420px] w-[420px] opacity-[0.12]" />
    </>
  ),
};

