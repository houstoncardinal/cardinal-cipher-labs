// Website cost estimator. The estimate starts at $0 and grows as the visitor picks what they need:
// each page and feature has its own market-rate price, and size-driven work (extra languages,
// accessibility review, copywriting) scales with the number of pages.
//
// PRICE LIST: every number the calculator uses is in PRICING and the option lists below. Rates are
// set for senior, custom work while staying within reach for small businesses (a 5-page site comes
// to about $2,600, a 10-page site about $3,850). Monthly SEO and care plans come from the published
// plans in services-catalog.ts. Change a number here and the calculator, the admin lead record and
// the share links all follow.
import { carePlans, getService, priceBounds, type ServiceTier } from "@/lib/services-catalog";

const brand = getService("brand-identity");
const seo = getService("seo-analytics");
export const low = (t: Pick<ServiceTier, "price">) => priceBounds(t.price).min ?? 0;
const round = (n: number, to = 250) => Math.round(n / to) * to;

export const PRICING = {
  homePage: 1200, // home page plus the design system every other page is built from
  pageBands: [
    { upTo: 10, rate: 250, label: "Inner pages" },
    { upTo: 30, rate: 175, label: "Inner pages 11 to 30" },
    { upTo: Infinity, rate: 125, label: "Inner pages past 30" },
  ],
  launch: 400, // hosting setup, SSL, analytics, search console, SEO basics, testing and launch
  rushRate: 0.2, // rush delivery: 20% of the build, about a third faster
};

/** Cost of the pages themselves (home page, then inner pages at decreasing rates). */
export function pagesCost(n: number) {
  if (n <= 0) return 0;
  let total = PRICING.homePage;
  let from = 1;
  for (const b of PRICING.pageBands) {
    const count = Math.max(0, Math.min(n, b.upTo) - from);
    total += count * b.rate;
    from = Math.max(from, Math.min(n, b.upTo));
  }
  return total;
}

// ── Questions ───────────────────────────────────────────────────────────────────────────────────
export const PROJECTS = [
  { id: "new", label: "A new website", hint: "Your first site, or starting fresh" },
  { id: "redesign", label: "A redesign", hint: "Replace or modernize the site you have" },
  { id: "store", label: "An online store", hint: "Sell products with checkout and payments" },
  { id: "app", label: "A web app or portal", hint: "Software, dashboards or customer accounts" },
] as const;

export const INDUSTRIES = [
  { id: "healthcare", label: "Healthcare" },
  { id: "legal", label: "Legal" },
  { id: "financial", label: "Financial services" },
  { id: "technology", label: "Technology & SaaS" },
  { id: "ai", label: "AI & automation" },
  { id: "construction", label: "Construction & trades" },
  { id: "restaurant", label: "Restaurant & hospitality" },
  { id: "realestate", label: "Real estate" },
  { id: "retail", label: "Retail & e-commerce" },
  { id: "professional", label: "Professional services" },
  { id: "home", label: "Home services" },
  { id: "nonprofit", label: "Nonprofit" },
  { id: "other", label: "Something else" },
] as const;

export const GOALS = [
  { id: "leads", label: "More calls and leads" },
  { id: "bookings", label: "Take bookings online" },
  { id: "sales", label: "Sell products online" },
  { id: "credibility", label: "Look more established" },
  { id: "search", label: "Rank higher on Google" },
  { id: "automation", label: "Save time with automation" },
] as const;

export type Feature = {
  id: string;
  label: string;
  hint: string;
  group: "Content" | "Sales & scheduling" | "Connections" | "Smart features" | "Software";
  /** Fixed add-on price, or one price per level */
  price?: number;
  levels?: { label: string; price: number }[];
  /** Priced per unit (languages, integrations) with a quantity stepper */
  unit?: { name: string; plural: string; price: number; max: number };
  /** Extra amount per page of the site (work that grows with the site's size) */
  perPage?: number;
  from?: boolean;
};

export const FEATURES: Feature[] = [
  { id: "blog", group: "Content", label: "Blog or news section", hint: "Articles, categories and author pages you can update yourself", price: 600 },
  { id: "forms", group: "Content", label: "Quote, intake or application forms", hint: "Multi-step forms with routing, uploads and conditional questions", price: 500 },
  { id: "listings", group: "Content", label: "Listings or directory", hint: "Searchable listings, locations, team or IDX property search", price: 1500 },
  { id: "booking", group: "Sales & scheduling", label: "Online booking", hint: "Customers pick a time; reminders and calendar sync", price: 750 },
  { id: "payments", group: "Sales & scheduling", label: "Payments, deposits or donations", hint: "Take card payments without a full store", price: 600 },
  {
    id: "store",
    group: "Sales & scheduling",
    label: "Online store",
    hint: "Catalog, cart, checkout, shipping and tax",
    levels: [
      { label: "Up to 50 products", price: 2500 },
      { label: "Up to 500 products", price: 4000 },
      { label: "500+ products or complex options", price: 6500 },
    ],
  },
  { id: "crm", group: "Connections", label: "CRM and tool integrations", hint: "Leads and orders flow into HubSpot, Salesforce, QuickBooks and similar", unit: { name: "system", plural: "systems", price: 800, max: 5 } },
  { id: "portal", group: "Connections", label: "Customer logins or portal", hint: "Secure accounts, documents, order history", price: 3500 },
  { id: "multilang", group: "Connections", label: "Additional languages", hint: "Your site in Spanish or other languages. Priced by site size; translation provided by you or arranged", unit: { name: "language", plural: "languages", price: 400, max: 4 }, perPage: 60 },
  { id: "ai", group: "Smart features", label: "AI assistant", hint: "Answers questions from your content and qualifies leads", price: 1800 },
  { id: "automation", group: "Smart features", label: "Workflow automations", hint: "Follow-up emails, lead routing and task creation", price: 1200 },
  { id: "compliance", group: "Smart features", label: "Accessibility and privacy review", hint: "WCAG 2.1 AA audit, consent and privacy-conscious forms. Priced by site size", price: 500, perPage: 30 },
  { id: "app", group: "Software", label: "Custom web app or dashboard", hint: "Software that runs a core part of your business, scoped together", price: 8000, from: true },
];

export const BRAND_OPTIONS = [
  { id: "have", label: "We have a logo and colors", hint: "We'll design around your brand", price: 0 },
  { id: "logo", label: "Logo design", hint: "A new logo with color and font choices", price: 1500 },
  { id: "basics", label: `${brand.tiers[0].name} brand`, hint: "Logo, palette, type and a short guide", price: low(brand.tiers[0]) },
  { id: "system", label: `${brand.tiers[1].name} brand`, hint: "A full brand system for every channel", price: low(brand.tiers[1]) },
] as const;

export const CONTENT_OPTIONS = [
  { id: "ready", label: "We'll provide it", hint: "Copy and photos are ready", perPage: 0 },
  { id: "polish", label: "Polish what we have", hint: "Editing and SEO for your copy", perPage: 45 },
  { id: "write", label: "Write it for us", hint: "Professional copy for every page", perPage: 100 },
] as const;

export const TIMING = [
  { id: "asap", label: "As soon as possible" },
  { id: "month", label: "Within a month" },
  { id: "quarter", label: "In 1 to 3 months" },
  { id: "flexible", label: "Flexible" },
] as const;

export const BUDGETS = [
  { id: "u5", label: "Under $5,000", max: 5000 },
  { id: "5-10", label: "$5,000 to $10,000", max: 10000 },
  { id: "10-25", label: "$10,000 to $25,000", max: 25000 },
  { id: "25+", label: "$25,000 or more", max: Infinity },
  { id: "unsure", label: "Not sure yet", max: Infinity },
] as const;

export const seoTiers = seo.tiers;
export const careTiers = carePlans;

type Id<T extends readonly { id: string }[]> = T[number]["id"];
export type Answers = {
  project: Id<typeof PROJECTS> | null;
  url: string;
  industry: Id<typeof INDUSTRIES> | null;
  goals: Id<typeof GOALS>[];
  pages: number;
  /** feature id → 1 for on, the level (1-based) for levelled features, or the quantity for per-unit ones */
  features: Record<string, number>;
  brand: Id<typeof BRAND_OPTIONS> | null;
  content: Id<typeof CONTENT_OPTIONS> | null;
  rush: boolean;
  timing: Id<typeof TIMING> | null;
  budget: Id<typeof BUDGETS> | null;
  seo: number | null;
  care: number | null;
};

export const DEFAULT_ANSWERS: Answers = { project: null, url: "", industry: null, goals: [], pages: 0, features: {}, brand: null, content: null, rush: false, timing: null, budget: null, seo: null, care: null };

// ── Recommendations (shown as badges; never selected for the visitor) ──────────────────────────
const INDUSTRY_POPULAR: Partial<Record<Id<typeof INDUSTRIES>, string[]>> = {
  healthcare: ["booking", "forms", "compliance"],
  legal: ["forms", "crm", "compliance"],
  financial: ["portal", "forms", "compliance"],
  technology: ["blog", "crm", "app"],
  ai: ["ai", "automation", "crm"],
  construction: ["forms", "crm", "blog"],
  restaurant: ["store", "booking", "payments"],
  realestate: ["listings", "crm", "ai"],
  retail: ["store", "payments", "crm"],
  professional: ["booking", "crm", "blog"],
  home: ["booking", "forms", "payments"],
  nonprofit: ["payments", "blog", "multilang"],
};
const GOAL_POPULAR: Partial<Record<Id<typeof GOALS>, string[]>> = {
  leads: ["forms", "crm"],
  bookings: ["booking"],
  sales: ["store", "payments"],
  search: ["blog"],
  automation: ["automation", "ai"],
};
const PROJECT_POPULAR: Partial<Record<Id<typeof PROJECTS>, string[]>> = { store: ["store"], app: ["app", "portal"] };

export function recommended(a: Pick<Answers, "industry" | "goals" | "project">) {
  const s = new Set<string>();
  (a.project ? PROJECT_POPULAR[a.project] ?? [] : []).forEach((f) => s.add(f));
  (a.industry ? INDUSTRY_POPULAR[a.industry] ?? [] : []).forEach((f) => s.add(f));
  a.goals.forEach((g) => (GOAL_POPULAR[g] ?? []).forEach((f) => s.add(f)));
  return s;
}

/** What industries usually need on their site (shown as a checklist with the estimate). */
export const INDUSTRY_NOTES: Partial<Record<Id<typeof INDUSTRIES>, string[]>> = {
  healthcare: ["Provider and location pages", "Appointment requests", "Privacy-conscious forms", "Accessibility (WCAG 2.1 AA)"],
  legal: ["Practice-area pages", "Attorney bios", "Intake forms routed by matter", "Bar advertising-rule review"],
  financial: ["Credentials and disclosures", "Secure client portal links", "Compliance review workflow", "Calculators and tools"],
  technology: ["Clear positioning", "Pricing and signup", "Security and trust pages", "Docs and product content"],
  ai: ["Plain-language positioning", "Product walkthroughs", "Data-use and trust pages", "Demo booking"],
  construction: ["Project portfolio", "Bid and estimate requests", "Licenses and safety record", "Service-area pages"],
  restaurant: ["Mobile menu that's easy to update", "Ordering and reservations", "Hours and locations in sync", "Events and catering"],
  realestate: ["Listing search (IDX)", "Neighborhood pages", "Lead capture into your CRM", "Required Texas brokerage notices"],
  retail: ["Fast product pages", "A short, trusted checkout", "Inventory and shipping sync", "Product search and filters"],
  professional: ["Service pages by need", "Team and credentials", "Case studies", "Consultation booking"],
  home: ["Service-area pages", "Click-to-call and quote requests", "Reviews and before-and-after photos", "Online scheduling"],
  nonprofit: ["Donations", "Volunteer and event signups", "Impact stories", "Accessibility"],
};

// ── Estimate ────────────────────────────────────────────────────────────────────────────────────
export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export type Line = { name: string; qty: number; price: number; unit?: string | null; from?: boolean; total: number; monthly?: boolean };

/** One unit (or the whole feature) at this site size. */
export function unitPrice(f: Feature, pages: number) {
  const size = Math.max(pages, 1);
  if (f.unit) return round(f.unit.price + (f.perPage ?? 0) * size, 50);
  return round((f.price ?? 0) + (f.perPage ?? 0) * size, 50);
}

export function featurePrice(f: Feature, v: number, pages: number) {
  if (f.levels) return f.levels[Math.min(Math.max(v, 1), f.levels.length) - 1].price;
  if (f.unit) return unitPrice(f, pages) * v;
  return unitPrice(f, pages);
}

export const INCLUDED = [
  "Custom design for your business, no templates",
  "Mobile-first, fast-loading build",
  "Lead forms, click-to-call and Google Maps",
  "Content you can update yourself",
  "Two rounds of revisions",
  "30 days of support after launch",
];

export function estimate(a: Answers) {
  const lines: Line[] = [];
  if (a.pages > 0) {
    lines.push({ name: "Home page and design system", qty: 1, price: PRICING.homePage, total: PRICING.homePage });
    let from = 1;
    for (const b of PRICING.pageBands) {
      const count = Math.max(0, Math.min(a.pages, b.upTo) - from);
      if (count) lines.push({ name: b.label, qty: count, price: b.rate, unit: "per page", total: count * b.rate });
      from = Math.max(from, Math.min(a.pages, b.upTo));
    }
    lines.push({ name: "Launch: hosting, SSL, analytics and SEO setup", qty: 1, price: PRICING.launch, total: PRICING.launch });
  }

  for (const f of FEATURES) {
    const v = a.features[f.id];
    if (!v) continue;
    if (f.levels) {
      const lvl = f.levels[Math.min(v, f.levels.length) - 1];
      lines.push({ name: `${f.label}: ${lvl.label.toLowerCase()}`, qty: 1, price: lvl.price, total: lvl.price });
    } else if (f.unit) {
      const each = unitPrice(f, a.pages);
      lines.push({ name: f.label, qty: v, price: each, unit: `per ${f.unit.name}`, total: each * v });
    } else {
      const p = unitPrice(f, a.pages);
      lines.push({ name: f.label, qty: 1, price: p, from: f.from, total: p });
    }
  }

  const brandOpt = BRAND_OPTIONS.find((b) => b.id === a.brand);
  if (brandOpt && brandOpt.price) lines.push({ name: brandOpt.id === "logo" ? "Logo design" : `${brandOpt.label} identity`, qty: 1, price: brandOpt.price, total: brandOpt.price });

  const content = CONTENT_OPTIONS.find((c) => c.id === a.content);
  if (content && content.perPage && a.pages > 0) lines.push({ name: content.id === "write" ? "Copywriting" : "Copy editing", qty: a.pages, price: content.perPage, unit: "per page", total: a.pages * content.perPage });

  const build = lines.reduce((n, l) => n + l.total, 0);
  if (a.rush && build > 0) {
    const fee = round(build * PRICING.rushRate, 50);
    lines.push({ name: "Rush delivery", qty: 1, price: fee, total: fee });
  }
  const oneTime = lines.reduce((n, l) => n + l.total, 0);

  const seoTier = a.seo !== null ? seo.tiers[a.seo] : null;
  const careTier = a.care !== null ? carePlans[a.care] : null;
  if (seoTier) lines.push({ name: `${seoTier.name} (SEO)`, qty: 1, price: low(seoTier), unit: "per month", from: true, total: low(seoTier), monthly: true });
  if (careTier) lines.push({ name: `${careTier.name} care plan`, qty: 1, price: low(careTier), unit: "per month", total: low(careTier), monthly: true });
  const monthly = lines.filter((l) => l.monthly).reduce((n, l) => n + l.total, 0);

  // A range, because real projects vary: most land within about 20% of the estimate
  const high = round(oneTime * 1.2);

  // Timeline grows with the build; rush takes about a third off
  const weeks: [number, number] | null = build <= 0 ? null : build <= 3000 ? [1, 2] : build <= 6000 ? [2, 4] : build <= 10000 ? [4, 6] : build <= 18000 ? [6, 10] : [10, 16];
  const w = weeks && (a.rush ? weeks.map((x) => Math.max(1, Math.round(x * 0.67))) : weeks);
  const timeline = !w ? "Add pages to see a timeline" : w[0] === w[1] ? `About ${w[0]} week${w[0] > 1 ? "s" : ""}` : `About ${w[0]} to ${w[1]} weeks`;

  const notes: string[] = [];
  if (a.features.app) notes.push("Custom software is scoped together on a call. The amount shown is a typical starting point for a first version.");
  if (a.features.multilang) notes.push("Language pricing covers building and laying out each version of the site. Professional translation can be provided by you or arranged separately.");
  if (a.pages > 0 && (a.content === "ready" || !a.content)) notes.push("Having your copy and photos ready keeps the timeline short.");
  const budget = BUDGETS.find((b) => b.id === a.budget);
  const overBudget = !!budget && budget.max !== Infinity && oneTime > budget.max;
  if (overBudget) notes.push(`This is above the budget you chose (${budget!.label.toLowerCase()}). Many clients launch the core pages first and add features in a second phase, so the first invoice stays within budget.`);

  const answered = [a.project, a.industry, a.goals.length ? 1 : null, a.brand, a.content, a.timing, a.budget].filter((x) => x !== null).length;
  const confidence = answered / 7;

  return { lines, oneTime, high, monthly, build, timeline, notes, overBudget, confidence, openEnded: !!a.features.app, empty: oneTime === 0 && monthly === 0 };
}
export type Estimate = ReturnType<typeof estimate>;

/** Short description of the build, e.g. "12-page website with 4 features" (used in the admin list). */
export function buildLabel(a: Answers) {
  const n = Object.values(a.features).filter((v) => v > 0).length;
  const site = a.pages > 0 ? `${a.pages}-page website` : "Website";
  return n ? `${site} with ${n} feature${n === 1 ? "" : "s"}` : site;
}

// ── Share links ─────────────────────────────────────────────────────────────────────────────────
export function encodeAnswers(a: Answers) {
  const p = new URLSearchParams();
  if (a.project) p.set("p", a.project);
  if (a.industry) p.set("i", a.industry);
  if (a.goals.length) p.set("g", a.goals.join("."));
  p.set("n", String(a.pages));
  const f = Object.entries(a.features).filter(([, v]) => v > 0);
  if (f.length) p.set("f", f.map(([k, v]) => (v === 1 ? k : `${k}-${v}`)).join("."));
  if (a.brand) p.set("b", a.brand);
  if (a.content) p.set("c", a.content);
  if (a.rush) p.set("r", "1");
  if (a.timing) p.set("t", a.timing);
  if (a.budget) p.set("$", a.budget);
  if (a.seo !== null) p.set("s", String(a.seo));
  if (a.care !== null) p.set("m", String(a.care));
  return p.toString();
}

export function decodeAnswers(qs: string): Answers | null {
  const p = new URLSearchParams(qs);
  if (!p.has("n")) return null;
  const pick = <T extends readonly { id: string }[]>(list: T, v: string | null) => (list.find((x) => x.id === v)?.id ?? null) as Id<T> | null;
  const many = <T extends readonly { id: string }[]>(list: T, v: string | null) => (v ? v.split(".").filter((x) => list.some((y) => y.id === x)) : []) as Id<T>[];
  const idx = (v: string | null, max: number) => (v !== null && /^\d$/.test(v) && Number(v) < max ? Number(v) : null);
  const features: Record<string, number> = {};
  for (const part of (p.get("f") ?? "").split(".").filter(Boolean)) {
    const [id, n] = part.split("-");
    const f = FEATURES.find((x) => x.id === id);
    if (!f) continue;
    const max = f.levels?.length ?? f.unit?.max ?? 1;
    features[id] = Math.min(Math.max(Number(n) || 1, 1), max);
  }
  return {
    ...DEFAULT_ANSWERS,
    project: pick(PROJECTS, p.get("p")),
    industry: pick(INDUSTRIES, p.get("i")),
    goals: many(GOALS, p.get("g")),
    pages: Math.min(Math.max(Math.round(Number(p.get("n"))) || 0, 0), 60),
    features,
    brand: pick(BRAND_OPTIONS, p.get("b")),
    content: pick(CONTENT_OPTIONS, p.get("c")),
    rush: p.get("r") === "1",
    timing: pick(TIMING, p.get("t")),
    budget: pick(BUDGETS, p.get("$")),
    seo: idx(p.get("s"), 2),
    care: idx(p.get("m"), 2),
  };
}

/** Plain-text summary of the answers, for the lead record and the email notification. */
export function answersSummary(a: Answers, e: Estimate) {
  const label = <T extends readonly { id: string; label: string }[]>(list: T, id: string | null) => list.find((x) => x.id === id)?.label ?? "Not answered";
  return [
    "Website cost calculator",
    `Project: ${label(PROJECTS, a.project)}${a.url ? ` (${a.url})` : ""}`,
    `Industry: ${label(INDUSTRIES, a.industry)}`,
    `Goals: ${a.goals.map((g) => label(GOALS, g)).join(", ") || "Not answered"}`,
    `Pages: ${a.pages || "Not chosen"}`,
    `Features: ${featureList(a) || "None selected"}`,
    `Brand: ${label(BRAND_OPTIONS, a.brand)}`,
    `Content: ${label(CONTENT_OPTIONS, a.content)}`,
    `Launch: ${label(TIMING, a.timing)}${a.rush ? " (rush delivery)" : ""}`,
    `Budget: ${label(BUDGETS, a.budget)}`,
    `Estimate: ${money(e.oneTime)} one-time (typical range ${money(e.oneTime)} to ${money(e.high)})${e.monthly ? `, plus ${money(e.monthly)} per month` : ""}. ${e.timeline}.`,
  ].join("\n");
}

export function featureList(a: Answers) {
  return FEATURES.filter((f) => a.features[f.id])
    .map((f) => {
      const v = a.features[f.id];
      if (f.levels) return `${f.label} (${f.levels[v - 1]?.label.toLowerCase()})`;
      if (f.unit) return `${f.label} (${v} ${v === 1 ? f.unit.name : f.unit.plural})`;
      return f.label;
    })
    .join(", ");
}

