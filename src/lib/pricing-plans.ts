// Pricing page packages: recommended bundles for each business size, and tailored packages for
// each industry. Every bundle is made of published plans from services-catalog.ts, so prices stay
// in sync with the service pages; totals are "from" amounts (the lowest published price of each
// part). Copy here describes what a package is for; it makes no claims about results.
import { getService, priceBounds, type ServiceDefinition, type ServiceTier } from "@/lib/services-catalog";

export type SegmentId = "small" | "mid" | "enterprise";
type Level = "Foundation" | "Growth" | "Enterprise";
type Part = { slug: string; level: Level };

export type PackageItem = { service: ServiceDefinition; tier: ServiceTier; monthly: boolean; from: number; open: boolean };
export type Totals = { oneTime: number; monthly: number; openOneTime: boolean; openMonthly: boolean };

function item(p: Part): PackageItem {
  const service = getService(p.slug);
  const tier = service.tiers.find((t) => t.level === p.level)!;
  const b = priceBounds(tier.price);
  return { service, tier, monthly: tier.billing === "per month", from: b.min ?? 0, open: b.open || b.max !== undefined || tier.billing === "starting price" };
}

export function totals(items: PackageItem[]): Totals {
  const one = items.filter((i) => !i.monthly);
  const mon = items.filter((i) => i.monthly);
  return {
    oneTime: one.reduce((n, i) => n + i.from, 0),
    monthly: mon.reduce((n, i) => n + i.from, 0),
    openOneTime: one.some((i) => i.open),
    openMonthly: mon.some((i) => i.open),
  };
}

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

// ── Business sizes ──────────────────────────────────────────────────────────────────────────────
export type Bundle = { name: string; outcome: string; recommended?: boolean; items: PackageItem[]; totals: Totals };
export type Segment = {
  id: SegmentId;
  label: string;
  /** Short label for compact switchers */
  short: string;
  who: string;
  headline: string;
  intro: string;
  priorities: { title: string; body: string }[];
  bundles: Bundle[];
  otherCosts: string[];
};

const bundle = (name: string, outcome: string, parts: Part[], recommended = false): Bundle => {
  const items = parts.map(item);
  return { name, outcome, recommended, items, totals: totals(items) };
};

export const SEGMENTS: Segment[] = [
  {
    id: "small",
    label: "Small business",
    short: "Small",
    who: "1 to 20 people, one location or service area",
    headline: "Look established, get found, and turn visitors into calls",
    intro: "You need a website that works as hard as you do, a price you can plan around, and no surprises after you sign. These are the packages small businesses usually start with.",
    priorities: [
      { title: "A fixed price, in writing", body: "You approve one written price before work begins. It only changes if you ask for more." },
      { title: "Pay in two parts", body: "Half at kickoff and half at launch, or by milestone on projects over $5,000." },
      { title: "Live in weeks", body: "Marketing websites typically launch in 72 hours to 2 weeks." },
      { title: "No long-term contracts", body: "SEO, marketing and care plans are month-to-month." },
    ],
    bundles: [
      bundle("Launch", "A professional website that turns local searches into calls and form leads, kept secure after launch.", [
        { slug: "web-development", level: "Foundation" },
        { slug: "website-maintenance", level: "Foundation" },
      ]),
      bundle(
        "Get found",
        "The same website, plus monthly SEO so you show up when nearby customers search for what you do.",
        [
          { slug: "web-development", level: "Foundation" },
          { slug: "seo-analytics", level: "Foundation" },
          { slug: "website-maintenance", level: "Foundation" },
        ],
        true,
      ),
      bundle("Grow online", "A website that books, sells or integrates with your tools, with SEO and proactive care to keep it growing.", [
        { slug: "web-development", level: "Growth" },
        { slug: "seo-analytics", level: "Foundation" },
        { slug: "website-maintenance", level: "Growth" },
      ]),
    ],
    otherCosts: ["Your domain name renewal", "Software you choose to add, such as a booking tool or online store platform, billed by that provider", "Ad budgets, paid directly to the ad platforms"],
  },
  {
    id: "mid",
    label: "Mid-sized business",
    short: "Mid-sized",
    who: "20 to 250 people, several services, teams or locations",
    headline: "Connect your website, search and operations into one system that scales",
    intro: "You have more pages, more stakeholders and more systems to connect. These packages bring your site, marketing and automation together, with a single team accountable for all of it.",
    priorities: [
      { title: "One accountable team", body: "Design, engineering, SEO and automation under one roof, with one point of contact." },
      { title: "Integrations that hold up", body: "CRM, booking, payments and portals built in, not bolted on." },
      { title: "Measured in revenue", body: "Conversion and revenue tracking so you can see what the site and campaigns return." },
      { title: "Milestone billing", body: "Larger projects are split into milestones you approve as they're delivered." },
    ],
    bundles: [
      bundle("Modernize", "A conversion-led website with CRM, booking or payment integrations and proactive monthly care.", [
        { slug: "web-development", level: "Growth" },
        { slug: "website-maintenance", level: "Growth" },
      ]),
      bundle(
        "Growth engine",
        "A connected website, SEO built to outrank competitors, and an automation that removes manual work from sales or operations.",
        [
          { slug: "web-development", level: "Growth" },
          { slug: "seo-analytics", level: "Growth" },
          { slug: "ai-automation", level: "Growth" },
          { slug: "website-maintenance", level: "Growth" },
        ],
        true,
      ),
      bundle("Market leader", "A custom platform plus a full marketing program across search, ads, email and social.", [
        { slug: "web-development", level: "Enterprise" },
        { slug: "seo-analytics", level: "Growth" },
        { slug: "digital-marketing", level: "Growth" },
      ]),
    ],
    otherCosts: ["Software subscriptions for your CRM, booking or store platform", "Ad budgets, paid directly to the ad platforms", "Paid tools you choose to add, such as premium analytics"],
  },
  {
    id: "enterprise",
    label: "Enterprise",
    short: "Enterprise",
    who: "250+ people, or complex, regulated or multi-brand needs",
    headline: "Senior teams for platforms, AI and programs that run core parts of your business",
    intro: "Enterprise work is scoped around your goals, systems, security and procurement. These are typical starting points; every engagement gets a detailed proposal after discovery.",
    priorities: [
      { title: "Discovery before commitment", body: "A paid assessment or discovery phase that produces a written plan you can take to stakeholders." },
      { title: "Security and accessibility", body: "Security review, accessibility testing and documentation built into delivery." },
      { title: "Procurement-ready", body: "Proposals, statements of work and vendor paperwork prepared for your review process." },
      { title: "Long-term partnership", body: "Ongoing maintenance, priority support and executive technology leadership when you need it." },
    ],
    bundles: [
      bundle("Platform", "A custom platform, portal or dashboard, starting with an independent technical assessment.", [
        { slug: "technical-consulting", level: "Foundation" },
        { slug: "web-development", level: "Enterprise" },
      ]),
      bundle(
        "Transformation program",
        "A custom platform, an AI program rolled out with governance, and fractional CTO leadership to steer it.",
        [
          { slug: "web-development", level: "Enterprise" },
          { slug: "ai-automation", level: "Enterprise" },
          { slug: "technical-consulting", level: "Enterprise" },
        ],
        true,
      ),
      bundle("Enterprise partnership", "Web and mobile products, an enterprise marketing program and continuous improvement under one partner.", [
        { slug: "mobile-apps", level: "Enterprise" },
        { slug: "digital-marketing", level: "Enterprise" },
        { slug: "website-maintenance", level: "Enterprise" },
      ]),
    ],
    otherCosts: ["Cloud hosting and third-party licenses, billed by those providers", "Ad budgets, paid directly to the ad platforms", "Specialist audits you require, such as penetration testing by an outside firm"],
  },
];

// ── Industries ──────────────────────────────────────────────────────────────────────────────────
export type IndustryPackage = { title: string; summary: string; includes: string[]; items: PackageItem[]; totals: Totals };
export type IndustrySolution = { id: string; name: string; href: string; needs: string[]; packages: Record<SegmentId, IndustryPackage> };

const pkg = (title: string, summary: string, includes: string[], parts: Part[]): IndustryPackage => {
  const items = parts.map(item);
  return { title, summary, includes, items, totals: totals(items) };
};
const W = (level: Level): Part => ({ slug: "web-development", level });
const SEO = (level: Level): Part => ({ slug: "seo-analytics", level });
const CARE = (level: Level): Part => ({ slug: "website-maintenance", level });

export const INDUSTRY_SOLUTIONS: IndustrySolution[] = [
  {
    id: "healthcare",
    name: "Healthcare",
    href: "/houston-medical-website-design",
    needs: ["Provider and location pages", "Appointment requests", "Privacy-conscious forms", "Accessibility (WCAG 2.1 AA)"],
    packages: {
      small: pkg("Independent practice", "A practice website patients trust, found for your specialties in local search.", ["Service and provider pages", "Appointment request forms", "Google Business Profile and local SEO"], [W("Foundation"), SEO("Foundation"), CARE("Foundation")]),
      mid: pkg("Multi-location group", "One site for every location and provider, with online booking and patient resources.", ["Location and provider directories", "Online booking integration", "Privacy-conscious intake forms"], [W("Growth"), SEO("Growth"), CARE("Growth")]),
      enterprise: pkg("Health system or network", "A platform for hundreds of providers and services, with integrations and compliance review.", ["Physician and location search", "Scheduling and EHR integration planning", "Security, compliance and accessibility review"], [{ slug: "technical-consulting", level: "Foundation" }, W("Enterprise"), CARE("Enterprise")]),
    },
  },
  {
    id: "legal",
    name: "Legal",
    href: "/houston-law-firm-website-design",
    needs: ["Practice-area pages", "Attorney bios", "Intake routed by matter type", "Bar advertising-rule review"],
    packages: {
      small: pkg("Solo or boutique firm", "A credible firm website and search presence that turns visitors into consultations.", ["Practice-area and attorney pages", "Consultation request form", "Local SEO for your practice areas"], [W("Foundation"), SEO("Foundation"), CARE("Foundation")]),
      mid: pkg("Growing firm", "Smart intake that routes every inquiry to the right attorney, with SEO for competitive practice areas.", ["Intake routed to your CRM or case system", "AI-assisted intake and follow-up", "Multiple practice areas and offices"], [W("Growth"), SEO("Growth"), { slug: "ai-automation", level: "Growth" }]),
      enterprise: pkg("Multi-office firm", "A platform for many offices and practice groups, with search built to own your markets.", ["Office, attorney and practice-group directories", "Multi-location SEO", "Ongoing optimization and priority support"], [W("Enterprise"), SEO("Enterprise"), CARE("Enterprise")]),
    },
  },
  {
    id: "financial",
    name: "Financial services",
    href: "/industry/financial",
    needs: ["Credentials and disclosures", "Secure client portal access", "Compliance review workflow", "Calculators and tools"],
    packages: {
      small: pkg("Advisory or CPA practice", "A trust-first website with clear credentials, services and a secure path to your client portal.", ["Credentials and disclosure pages", "Client portal link and secure forms", "Content built for compliance review"], [W("Foundation"), { slug: "brand-identity", level: "Foundation" }, CARE("Foundation")]),
      mid: pkg("Growing firm", "Client portals, calculators and compliance-friendly content that show expertise before the first meeting.", ["Secure client portal and uploads", "Calculators and planning tools", "SEO for your specialty services"], [W("Growth"), SEO("Growth"), CARE("Growth")]),
      enterprise: pkg("Institution or fintech", "A secure, accessible platform with senior technical guidance through delivery and beyond.", ["Custom portals and dashboards", "Security and accessibility review", "Ongoing advisory for your team and vendors"], [W("Enterprise"), { slug: "technical-consulting", level: "Growth" }, CARE("Enterprise")]),
    },
  },
  {
    id: "technology",
    name: "Technology & SaaS",
    href: "/industry/technology",
    needs: ["Clear positioning", "Pricing and signup", "Security and trust pages", "Docs and product content"],
    packages: {
      small: pkg("Early-stage startup", "A launch site and brand that explain your product in one sentence and drive signups.", ["Positioning and launch website", "Logo, colors and brand basics", "Signup and demo flows"], [W("Foundation"), { slug: "brand-identity", level: "Foundation" }]),
      mid: pkg("Scaling SaaS", "A marketing site, pricing and docs that win technical buyers, with SEO around their problems.", ["Feature, pricing and comparison pages", "Trust, security and docs pages", "Technical B2B SEO"], [W("Growth"), SEO("Growth"), { slug: "ux-ui", level: "Growth" }]),
      enterprise: pkg("Enterprise software", "Product engineering and executive technical leadership for platforms that run your business.", ["Custom platform or product engineering", "Architecture and security leadership", "Fractional CTO for your team"], [W("Enterprise"), { slug: "technical-consulting", level: "Enterprise" }]),
    },
  },
  {
    id: "ai",
    name: "AI & automation",
    href: "/industry/ai-automation",
    needs: ["Plain-language positioning", "Product walkthroughs", "Data-use and trust pages", "Demo booking"],
    packages: {
      small: pkg("AI startup", "Messaging and a site that explain what your product does, for whom, and why buyers can trust it.", ["Positioning and product pages", "Trust and data-use page", "Demo request flow"], [W("Foundation"), { slug: "brand-identity", level: "Foundation" }]),
      mid: pkg("Growing AI company", "Interactive walkthroughs, use-case pages and demo routing that turn interest into qualified demos.", ["Product walkthroughs and use-case pages", "Demo routing and booking", "SEO and AI-search visibility"], [W("Growth"), SEO("Growth"), CARE("Growth")]),
      enterprise: pkg("AI platform", "A platform experience and redesign for enterprise buyers, with search built to own your category.", ["Platform and dashboard design", "Governance and trust documentation", "Category-level SEO program"], [W("Enterprise"), { slug: "ux-ui", level: "Enterprise" }, SEO("Enterprise")]),
    },
  },
  {
    id: "construction",
    name: "Construction",
    href: "/industry/construction",
    needs: ["Project portfolio", "Bid and estimate requests", "Licenses and safety record", "Service-area pages"],
    packages: {
      small: pkg("Contractor or trade", "A portfolio-led website that brings in qualified estimate requests from your service area.", ["Project portfolio", "Estimate request form", "Service-area pages and local SEO"], [W("Foundation"), SEO("Foundation"), CARE("Foundation")]),
      mid: pkg("Regional builder", "Filterable projects, bid intake connected to your CRM and SEO across every market you serve.", ["Filterable project portfolio", "Bid intake into your CRM", "Multi-market SEO"], [W("Growth"), SEO("Growth"), CARE("Growth")]),
      enterprise: pkg("Commercial general contractor", "A platform for prequalification, projects and recruiting, with ongoing improvement.", ["Prequalification and safety documentation", "Project database and case studies", "Careers and subcontractor portals"], [W("Enterprise"), CARE("Enterprise")]),
    },
  },
  {
    id: "restaurant",
    name: "Restaurants",
    href: "/houston-restaurant-website-design",
    needs: ["A mobile menu that's easy to update", "Ordering and reservations", "Hours and locations in sync", "Events and catering"],
    packages: {
      small: pkg("Single restaurant", "A fast, mobile-first site with a menu that's easy to update and links to ordering and reservations.", ["Mobile menu you can edit", "Ordering and reservation links", "Google Business Profile in sync"], [W("Foundation"), CARE("Foundation")]),
      mid: pkg("Multi-location group", "Location pages, events and catering inquiries, plus local search and social for every location.", ["Location pages and menus", "Events and catering inquiries", "Local SEO and social"], [W("Growth"), SEO("Foundation"), { slug: "social-media-management", level: "Foundation" }]),
      enterprise: pkg("Hospitality brand", "A brand platform and app with loyalty and ordering, backed by a full marketing program.", ["Brand platform for many locations", "Ordering or loyalty app", "Multi-channel marketing"], [W("Enterprise"), { slug: "mobile-apps", level: "Growth" }, { slug: "digital-marketing", level: "Growth" }]),
    },
  },
  {
    id: "realestate",
    name: "Real estate",
    href: "/houston-real-estate-website-design",
    needs: ["Listing search (IDX)", "Neighborhood pages", "Lead capture into your CRM", "Required brokerage notices"],
    packages: {
      small: pkg("Agent or small team", "Listing search and lead capture that sends every inquiry straight to your CRM.", ["IDX listing search", "Lead capture into your CRM", "Required brokerage notices"], [W("Growth"), CARE("Foundation")]),
      mid: pkg("Brokerage", "Neighborhood pages, agent profiles and automated lead follow-up so no inquiry goes cold.", ["Agent profiles and neighborhood pages", "Automated lead follow-up", "SEO for every market"], [W("Growth"), SEO("Growth"), { slug: "ai-automation", level: "Growth" }]),
      enterprise: pkg("Multi-office brokerage or developer", "A platform for many offices or developments, with search built to own your markets.", ["Office, agent and development directories", "Multi-location SEO", "Ongoing optimization and priority support"], [W("Enterprise"), SEO("Enterprise"), CARE("Enterprise")]),
    },
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    href: "/houston-ecommerce-website-design",
    needs: ["Fast product pages", "A short, trusted checkout", "Inventory and shipping sync", "Product search and filters"],
    packages: {
      small: pkg("Growing online store", "A fast store with a short checkout, connected to payments, shipping and tax.", ["Catalog, checkout and payments", "Shipping and tax setup", "Proactive care and speed"], [W("Growth"), CARE("Growth")]),
      mid: pkg("Established brand", "A conversion-focused store with search and paid campaigns that scale what's working.", ["Conversion-focused product pages", "Search and paid campaigns", "Revenue tracking"], [W("Growth"), SEO("Growth"), { slug: "digital-marketing", level: "Foundation" }]),
      enterprise: pkg("High-volume retail", "A custom commerce platform with an enterprise marketing program and continuous improvement.", ["Custom commerce platform and integrations", "Enterprise marketing across channels", "Continuous optimization"], [W("Enterprise"), { slug: "digital-marketing", level: "Enterprise" }, CARE("Enterprise")]),
    },
  },
];

export const segmentById = (id: SegmentId) => SEGMENTS.find((s) => s.id === id)!;

/** Lowest one-time and monthly totals across a segment's bundles (for "from" figures). */
export function segmentFrom(s: Segment) {
  const oneTimes = s.bundles.map((b) => b.totals.oneTime).filter((n) => n > 0);
  const monthlies = s.bundles.map((b) => b.totals.monthly).filter((n) => n > 0);
  return { oneTime: Math.min(...oneTimes), monthly: monthlies.length ? Math.min(...monthlies) : 0 };
}
