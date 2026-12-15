import type { LucideIcon } from "lucide-react";
import {
  Paintbrush, Smartphone, Search, Zap, MapPin, PenLine, Plug, Gauge, ShieldCheck, Scale, CalendarCheck,
  FileText, Users, Stethoscope, Lock, UtensilsCrossed, ShoppingCart, CreditCard, Package, Home, Building2,
  LineChart, Cpu, Bot, HardHat, Camera, ClipboardList, Megaphone, Star, BookOpen, Layers, Globe,
} from "lucide-react";
import type { ResearchStat } from "@/lib/services-catalog";
import { HOUSTON_ENTITY, SEO_ENTITY } from "@/lib/site-schema";

/**
 * Industry and Houston landing pages. One template (LandingPageLayout) renders all of them.
 * Accuracy rules for this file: no unverifiable superlatives ("#1", "best"), no invented
 * statistics, regulatory statements kept general and pointed at the client's own counsel,
 * and every research figure cites a checkable source.
 */
export interface LandingPage {
  path: string;
  kind: "houston" | "industry";
  /** Short name for menus, footer and breadcrumbs */
  name: string;
  eyebrow: string;
  headline: string;
  summary: string;
  /** Pre-selects the contact form */
  primaryService: string;
  /** Phrase within the headline shown in red (classic page design) */
  accent?: string;
  /** Four true, verifiable facts for the stats band */
  facts?: { value: string; label: string }[];
  /** Areas listed in the "Serving Houston" section (Houston pages) */
  neighborhoods?: string[];
  atAGlance: string[];
  challenges: string[];
  features: { icon: LucideIcon; title: string; description: string }[];
  considerations?: { title: string; body: string }[];
  /**
   * Extra long-form sections (process, AI search, why local…). Rendered as numbered cards after
   * the features. Gives the page the depth to answer the whole search, not just the headline.
   */
  sections?: { id: string; eyebrow: string; title: string; intro?: string; items: { title: string; body: string; href?: string; linkLabel?: string }[] }[];
  research?: ResearchStat[];
  investment: { label: string; value: string; note: string }[];
  faqs: { question: string; answer: string }[];
  related: string[];
  caseStudies?: string[];
  seo: { title: string; description: string; keywords: string[] };
  /** A top-level Houston hub: its breadcrumb sits directly under Home (like /houston-web-design). */
  hub?: boolean;
  /**
   * Wording overrides for Houston pages about something other than websites (the template's
   * defaults are written for web design). Anything left out keeps the default.
   */
  copy?: {
    problems?: string;
    featuresEyebrow?: string;
    featuresTitle?: string;
    featuresDescription?: string;
    researchTitle?: string;
    workTitle?: string;
    /** Secondary pricing button; null hides it */
    estimate?: { label: string; href: string } | null;
    areasLink?: { label: string; href: string };
    ctaTitle?: string;
    ctaBody?: string;
    schemaCategory?: string;
    alternateName?: string[];
    about?: object[];
  };
}

const HOUSTON_AREAS = [
  "Downtown Houston", "Uptown / Galleria", "Midtown", "The Heights", "Montrose", "River Oaks", "Memorial", "Energy Corridor",
  "Westchase", "Bellaire", "Medical Center", "Katy", "Sugar Land", "The Woodlands", "Pearland", "Cypress", "Spring",
  "Kingwood", "Pasadena", "League City", "Missouri City", "Friendswood", "Tomball", "Conroe",
];

/** Facts drawn from Cardinal's own pricing and process — no unverifiable performance claims. */
const WEBSITE_FACTS = [
  { value: "$3,500", label: "Websites starting at" },
  { value: "72 hrs–2 wks", label: "Typical launch time" },
  { value: "24 hrs", label: "Reply to every inquiry" },
  { value: "WCAG 2.1 AA", label: "Accessibility target" },
];

const websiteInvestment = [
  { label: "Marketing website", value: "From $3,500", note: "Up to 10 custom pages, typically live in 72 hours to 2 weeks." },
  { label: "Business growth website", value: "From $6,500", note: "Up to 30 pages with CRM, booking and payment integrations, portals, or online sales." },
  { label: "Website care plans", value: "From $299/mo", note: "Updates, backups, security monitoring, and content changes." },
];

const LIGHTHOUSE_SPEED: ResearchStat = {
  value: "53%",
  label: "of mobile site visits are abandoned when a page takes longer than three seconds to load.",
  source: "Google, The Need for Mobile Speed",
  year: "2016",
  url: "https://www.marketingdive.com/news/google-53-of-mobile-users-abandon-sites-that-take-over-3-seconds-to-load/426070/",
};
const REVIEWS_READ: ResearchStat = {
  value: "Only 4%",
  label: "of consumers say they never read online reviews when choosing a local business.",
  source: "BrightLocal, Local Consumer Review Survey",
  year: "2025",
  url: "https://www.brightlocal.com/research/local-consumer-review-survey-2025/",
};

export const landingPages: LandingPage[] = [
  // ─────────────────────────── Houston web design ───────────────────────────
  {
    path: "/houston-web-design",
    accent: "want more customers",
    facts: WEBSITE_FACTS,
    neighborhoods: HOUSTON_AREAS,
    kind: "houston",
    name: "Web Design Houston",
    eyebrow: "Web design Houston, TX",
    headline: "Houston web design company for businesses that want more customers",
    summary:
      "Cardinal Consulting is a Houston web design company and web development agency headquartered in Uptown near the Galleria. Our Houston web designers and developers build fast, custom websites for Houston companies — from five-page marketing sites to e-commerce stores and customer portals — set up to rank on Google and to be read and cited by AI search tools like Google AI Overviews and ChatGPT.",
    primaryService: "web-development",
    atAGlance: [
      "Custom website design by senior Houston web designers",
      "Mobile-first and built for Core Web Vitals",
      "Local SEO and AI search setup included",
      "Marketing sites from $3,500, typically live in 72 hours to 2 weeks",
      "Google Business Profile guidance included",
      "Local team at 2100 West Loop S Fwy, Houston",
    ],
    challenges: [
      "Your website looks dated next to competitors and doesn't reflect the quality of your work",
      "Visitors land on your site but don't call, book, or fill out a form",
      "You don't show up when people in Houston search for what you do",
      "Making simple updates means waiting on a developer for days",
    ],
    features: [
      { icon: Paintbrush, title: "Custom design", description: "Designed around your brand, services, and customers in Figma, then approved by you before we build." },
      { icon: Smartphone, title: "Mobile-first build", description: "Most local searches happen on phones, so every page is designed for small screens first." },
      { icon: Gauge, title: "Fast by default", description: "Optimized images, modern code, and global hosting so pages load quickly on any connection." },
      { icon: Search, title: "Local SEO foundations", description: "Page titles, structured data, location and service pages, and Google Business Profile alignment." },
      { icon: PenLine, title: "Easy to update", description: "Edit text, photos, and pages yourself, or let us handle changes on a care plan." },
      { icon: Plug, title: "Connected to your tools", description: "Forms, booking, payments, CRM, and email marketing wired in and tested." },
    ],
    considerations: [
      { title: "Built for how Houston searches", body: "We structure pages around the services you offer and the areas you serve — from the Galleria, Midtown, and the Heights to Katy, Sugar Land, The Woodlands, Pearland, and the Energy Corridor — so search engines understand where you work." },
      { title: "Accessible to every visitor", body: "We design toward WCAG 2.1 AA: readable contrast, keyboard navigation, descriptive links, and form labels. Accessible sites reach more customers and reduce legal risk." },
      { title: "You own everything", body: "Your domain, your content, and your website files belong to you. No lock-in contracts." },
    ],
    sections: [
      {
        id: "process",
        eyebrow: "How it works",
        title: "Our Houston web design process",
        intro: "Five steps, a written price before any work starts, and one senior team from the first meeting to launch day.",
        items: [
          { title: "Free consultation", body: "We meet at our Uptown office, by video, or at your place of business to learn your goals, your customers, and what your current website is or isn't doing. You leave with honest advice whether or not you hire us." },
          { title: "Written plan and fixed price", body: "You receive a written scope listing pages, features, integrations, timeline, and a fixed price. Projects are typically billed 50% at kickoff and 50% at launch." },
          { title: "Custom design", body: "We design your key pages in Figma around your brand and your customers, then refine them with you. Nothing is built until you approve the design." },
          { title: "Build, content, and SEO", body: "We build mobile-first, polish your page copy, set up page titles, structured data, analytics, and Google Business Profile alignment, and redirect old URLs so you keep the search traffic you've earned." },
          { title: "Launch and support", body: "We test on real phones and browsers, launch, and stay on call. Care plans from $299 a month cover updates, backups, security monitoring, and content changes." },
        ],
      },
      {
        id: "houston-industries",
        eyebrow: "Who we design for",
        title: "Website design for Houston industries",
        intro: "Houston runs on energy, healthcare, construction, professional services and trade. A clinic near the Texas Medical Center, a law firm downtown and a contractor in Katy need different websites, so we design around how each industry's customers choose.",
        items: [
          { title: "Law firms", body: "Practice-area pages, attorney profiles and consultation forms built for how clients choose a lawyer.", href: "/houston-law-firm-website-design", linkLabel: "Law firm websites" },
          { title: "Medical & healthcare", body: "Patient-first sites with clear services, provider pages, online scheduling and privacy-aware forms.", href: "/houston-medical-website-design", linkLabel: "Medical websites" },
          { title: "Restaurants & hospitality", body: "Menus, reservations, ordering links and location details that work perfectly on a phone.", href: "/houston-restaurant-website-design", linkLabel: "Restaurant websites" },
          { title: "E-commerce & retail", body: "Shopify, WooCommerce or custom online stores with checkout, payments, shipping and tax, built to convert.", href: "/houston-ecommerce-website-design", linkLabel: "E-commerce websites" },
          { title: "Real estate", body: "Listings, neighborhood pages and lead capture for agents, brokerages and property managers.", href: "/houston-real-estate-website-design", linkLabel: "Real estate websites" },
          { title: "Construction & trades", body: "Project galleries, service-area pages and quote requests for contractors and builders.", href: "/industry/construction", linkLabel: "Construction websites" },
        ],
      },
      {
        id: "ai-search",
        eyebrow: "Built for AI search",
        title: "Websites that Google and AI assistants can understand",
        intro: "Search is no longer only ten blue links. Google AI Overviews, ChatGPT search, Perplexity, and Microsoft Copilot summarize the web and cite the sites they can read and trust. We build Houston websites for them from day one.",
        items: [
          { title: "Content every crawler can read", body: "Pages are pre-rendered to plain HTML, so search engines and AI crawlers see every heading, price, and answer without having to run JavaScript." },
          { title: "Structured data that names your business", body: "Schema.org markup for your organization, services, service area, and FAQs helps Google and AI systems connect your website to the right business in the right city." },
          { title: "Answers stated plainly", body: "Clear, specific answers to the questions your customers ask — what you do, where, for whom, and what it costs — in the short, factual form AI answers tend to quote." },
          { title: "Open to AI search crawlers", body: "robots.txt rules that let AI search crawlers such as OAI-SearchBot, PerplexityBot, and Claude-SearchBot index your site, plus Bing Webmaster Tools setup, since Bing's index feeds Microsoft Copilot." },
          { title: "AI features on your website", body: "Optional AI assistants that answer common questions, smart forms that qualify and route leads, and automations that connect your site to your CRM, built by our AI & automation team." },
          { title: "Measured, not promised", body: "No one can guarantee a ranking or an AI citation. We track rankings, traffic, calls, and form leads, and we report what changed and what we'll do next." },
        ],
      },
      {
        id: "why-local",
        eyebrow: "Why a Houston team",
        title: "Why work with a Houston web design company",
        items: [
          { title: "Meet in person", body: "Our office is at 2100 West Loop S Fwy, near the Galleria. Workshops and design reviews can happen face to face, which keeps decisions moving." },
          { title: "We know the local market", body: "We've built websites for Houston businesses including a makeup studio, a property management firm, a construction company, and a Texas law firm, and we structure pages around the neighborhoods and suburbs your customers search from." },
          { title: "Same time zone, fast replies", body: "We work on Central Time, and every inquiry gets a reply within 24 hours." },
          { title: "Accountable after launch", body: "You get a local partner you can call. Care plans keep your site updated, secure, and fast, and you can reach the people who built it." },
        ],
      },
      {
        id: "website-redesign",
        eyebrow: "Website redesign in Houston",
        title: "Redesign your website without losing what already works",
        intro: "Most Houston businesses come to us with a website they've outgrown. A redesign should modernize the design and speed without throwing away the search traffic and leads the old site earned.",
        items: [
          { title: "Audit before we design", body: "We review your current pages, rankings, traffic and leads so we know what's worth keeping and what's holding you back." },
          { title: "Keep your Google rankings", body: "Every old page is mapped to its new address with permanent (301) redirects, and content that already ranks is carried over and improved.", href: "/blog/website-redesign-seo-checklist", linkLabel: "Redesign SEO checklist" },
          { title: "Faster and easier to use", body: "A mobile-first rebuild with modern code, clearer calls to action and pages your team can update themselves." },
          { title: "Measured after launch", body: "We watch Search Console, speed and conversions after go-live and fix anything that slips." },
        ],
      },
      {
        id: "how-to-choose",
        eyebrow: "Buyer's guide",
        title: "How to choose a web design company in Houston",
        intro: "Houston has hundreds of web designers, freelancers and agencies. These six questions separate the ones worth hiring, whether or not you choose us.",
        items: [
          { title: "Can I see real work?", body: "Ask for live websites and case studies for businesses like yours, not just mockups." },
          { title: "Is the price fixed and in writing?", body: "A written scope with a fixed price protects you from surprise invoices halfway through." },
          { title: "Who actually does the work?", body: "Find out whether your project stays with the team you meet or gets handed to subcontractors." },
          { title: "Do I own everything?", body: "Your domain, content and website files should belong to you, with no lock-in contract." },
          { title: "Is SEO built in?", body: "Speed, page titles, structured data and redirects should be part of the build, not an upsell after launch." },
          { title: "What happens after launch?", body: "Ask about support, updates, security and who you call when something breaks.", href: "/blog/how-to-choose-a-web-design-company-in-houston", linkLabel: "Read the full guide" },
        ],
      },
    ],
    research: [
      LIGHTHOUSE_SPEED,
      { value: "8.4%", label: "more retail conversions when key mobile speed metrics improved by 0.1 seconds across 37 brand sites.", source: "Deloitte & Google, Milliseconds Make Millions", year: "2020", url: "https://web.dev/case-studies/milliseconds-make-millions" },
    ],
    investment: websiteInvestment,
    faqs: [
      { question: "How much does a website cost in Houston?", answer: "Cardinal's marketing websites (up to 10 pages) start at $3,500, and business growth websites of up to 30 pages with portals, integrations, or online sales start at $6,500 (one-time). Sites over 30 pages and custom platforms start at $15,000. Every project is scoped in writing with a fixed-price guarantee. Website care plans start at $299 per month. Pricing across Houston agencies varies widely, so compare what's included: custom design, mobile performance, SEO setup, and post-launch support." },
      { question: "How long does it take to build a website?", answer: "Most marketing websites go live in 72 hours to 2 weeks after content is ready. E-commerce stores usually take 4–8 weeks. You get a written timeline before we start." },
      { question: "Are you a web designer near me in Houston?", answer: "Yes. Cardinal Consulting is a Houston web design company based at 2100 West Loop S Fwy, near the Galleria. Our designers and developers work with businesses across Greater Houston, including Katy, Sugar Land, The Woodlands, Pearland, Cypress, Spring, and Bellaire, and we're glad to meet in person. The first consultation is free." },
      { question: "Do you design websites for small businesses?", answer: "Yes. Small business websites start at $3,500 with a fixed-price guarantee: custom design (no templates), mobile-friendly, fast, and set up for Google and your Google Business Profile from day one." },
      { question: "Do you only work with Houston businesses?", answer: "Our office is in Houston and we're glad to meet in person around the metro area, but we also work with clients across the U.S. remotely." },
      { question: "Will my new website rank on Google?", answer: "Every site launches with technical SEO, structured data, and fast load times — the foundation Google needs. Ranking for competitive Houston searches also depends on content, reviews, and links over time, which is what our SEO plans are for. No honest company can guarantee a specific ranking." },
      { question: "Can you redesign my existing website?", answer: "Yes. We review what's working on your current site — pages that rank, forms that convert — keep it, and redirect old URLs so you don't lose search traffic during the redesign." },
      { question: "How do I choose the best web design company in Houston?", answer: "Compare Houston web design companies on evidence rather than claims: test their recent client sites on your phone and in Google PageSpeed Insights, ask for a written fixed-price proposal, confirm you will own your domain, content, and website files, and ask what support looks like after launch. Cardinal Consulting offers custom design, fixed pricing from $3,500, full ownership, and a local team you can meet near the Galleria — and we're glad to be compared." },
      { question: "Will my website show up in Google AI Overviews and ChatGPT?", answer: "No one can guarantee placement in AI answers, but we build websites that AI search can read and cite: pre-rendered pages crawlers can read without JavaScript, structured data describing your business and service area, plain answers to customer questions, and robots.txt rules that admit AI search crawlers. Those are the same foundations Google rankings rely on, together with reviews and reputable mentions of your business." },
      { question: "Can you add AI features to my website?", answer: "Yes. Our AI & automation team can add an AI assistant that answers common questions, smart forms that qualify and route leads, and automations that connect your website to your CRM, calendar, and email. Each feature is scoped and priced in writing before we build it." },
      { question: "What's included in a Houston web design project?", answer: "Every website includes custom design, a mobile-first build, on-page SEO (titles, descriptions, headings, and structured data), analytics setup, contact forms, Google Business Profile guidance, redirects from your old site, and launch testing on real devices. Larger projects add integrations such as booking, payments, CRM, portals, and online sales." },
    ],
    related: ["web-development", "seo-analytics", "ai-automation"],
    caseStudies: ["hda-studio", "hougenpros", "houinc"],
    seo: {
      title: "Web Design Houston | Houston Web Design Company from $3,500",
      description: "Cardinal Consulting is a Houston web design company near the Galleria. Custom, fast websites built to rank on Google and AI search. Fixed price from $3,500.",
      keywords: ["web design Houston", "Houston web design", "Houston web design company", "website design Houston TX", "Houston web designer", "web design agency Houston", "small business website design Houston", "website redesign Houston", "custom website design Houston", "AI website design Houston", "Houston web designers", "web development Houston", "web design company in Houston"],
    },
  },

  // ─────────────────────────── Houston SEO company ───────────────────────────
  // The one page that owns "SEO company Houston" searches. /services/seo-analytics describes the
  // service and its plans in general terms; this page is the Houston answer.
  {
    path: "/houston-seo-company",
    hub: true,
    accent: "found first",
    kind: "houston",
    name: "Houston SEO Company",
    eyebrow: "SEO company Houston, TX",
    headline: "Houston SEO company for businesses that want to be found first",
    summary:
      "Cardinal Consulting is a Houston SEO company headquartered in Uptown near the Galleria. We help Houston businesses show up where customers look: the Google Maps results, the regular search results and AI answers from Google and ChatGPT. Our work covers local SEO, Google Business Profile management, technical SEO, content and links, with a monthly report on rankings, calls and leads. Plans start at $1,500 a month, month-to-month.",
    primaryService: "seo-analytics",
    facts: [
      { value: "$1,500/mo", label: "SEO plans from" },
      { value: "No contract", label: "Plans run month-to-month" },
      { value: "Monthly", label: "Rankings, calls & leads report" },
      { value: "24 hrs", label: "Reply to every inquiry" },
    ],
    atAGlance: [
      "Local SEO and Google Business Profile management",
      "Technical SEO audits and fixes",
      "Service pages and content that answer Houston searches",
      "Plans from $1,500/mo, month-to-month",
      "Monthly report on rankings, calls and leads",
      "Local team at 2100 West Loop S Fwy, Houston",
    ],
    challenges: [
      "Competitors show up above you in Google Maps, even when your work is better",
      "You rank for your own business name but not for the services you sell",
      "Your current SEO reports are full of charts, but you can't connect them to calls or customers",
      "Traffic dropped after a Google update and no one can tell you why",
    ],
    features: [
      { icon: MapPin, title: "Google Maps & Business Profile", description: "Categories, services, photos, posts and a steady review program, so you compete in the map pack for the searches near you." },
      { icon: Gauge, title: "Technical SEO", description: "Speed, indexing, crawl errors, structured data and redirects fixed first, so Google can read and trust every page." },
      { icon: PenLine, title: "Service & location pages", description: "One strong page per service, written for how Houston customers search, with real local detail instead of thin copies." },
      { icon: Globe, title: "Links & citations", description: "Consistent listings on the directories that matter and links earned from real Houston and industry sites. Never bought links." },
      { icon: Bot, title: "AI search visibility", description: "Clear answers, structured data and crawler access so Google AI Overviews, ChatGPT and Perplexity can understand and cite you." },
      { icon: LineChart, title: "Reporting you can read", description: "A monthly report on rankings, traffic, calls and form leads, what we did, and what comes next, in plain English." },
    ],
    considerations: [
      { title: "How Google ranks local businesses", body: "Google says local results are based mainly on relevance, distance and prominence. Relevance and prominence are the parts you can improve: a complete Business Profile, pages that match the search, reviews, and mentions of your business across the web." },
      { title: "No guaranteed rankings", body: "Google warns that no one can guarantee a #1 ranking. We don't promise positions. We promise a written plan, honest reporting and work you can see every month." },
      { title: "You own every account", body: "Your Business Profile, Search Console, analytics and content stay in your name. If you leave, everything stays with you." },
      { title: "Clean methods only", body: "No private blog networks, bought links or fake reviews. These break Google's spam policies and can get a site or a Business Profile penalized." },
    ],
    sections: [
      {
        id: "where-houston-searches",
        eyebrow: "How Houston customers find you",
        title: "Three places you need to show up",
        intro: "Search \"web design Houston\" or \"plumber near me\" and Google shows three things before most people scroll: a map with three businesses, the regular results, and often an AI-written answer. Each one ranks on different signals, so we work on all three.",
        items: [
          { title: "The map pack", body: "The three businesses under the map get a large share of local calls. Rankings depend on your Google Business Profile, reviews, and how close you are to the person searching.", href: "/blog/houston-local-seo-guide", linkLabel: "Houston local SEO guide" },
          { title: "The regular results", body: "The blue links below the map. Rankings depend on your pages answering the search well, your site working smoothly, and other trusted sites linking to you.", href: "/blog/how-to-rank-higher-on-google", linkLabel: "How to rank higher on Google" },
          { title: "AI answers", body: "Google AI Overviews and ChatGPT summarize the web and name the businesses they trust. Clear facts, structured data and mentions on other sites make you easier to cite.", href: "/blog/google-ai-overviews-what-it-means-for-business-websites", linkLabel: "What AI Overviews mean for you" },
        ],
      },
      {
        id: "process",
        eyebrow: "How it works",
        title: "Our Houston SEO process",
        intro: "A written plan and price before any work starts, then the same senior team every month.",
        items: [
          { title: "Audit and baseline", body: "We review your rankings, Search Console, Business Profile, reviews, links and the businesses that outrank you, and record where you start so progress is measurable." },
          { title: "Fix the foundations", body: "Technical problems come first: speed, indexing, broken pages, duplicate content, structured data and redirects." },
          { title: "Business Profile and citations", body: "We complete and tune your profile, set up a review program that follows Google's rules, and make your name, address and phone match on every listing." },
          { title: "Pages and content", body: "We improve your service pages and write content that answers what Houston customers search for, one strong page per topic." },
          { title: "Authority", body: "We earn mentions and links from real local and industry sources: associations, partners, press and directories that matter." },
          { title: "Report and adjust", body: "Every month you see rankings, traffic, calls and leads, what we did, and what we'll do next. Plans are month-to-month." },
        ],
      },
      {
        id: "timeline",
        eyebrow: "What to expect",
        title: "How long SEO takes in Houston",
        intro: "Google's own guidance says SEO usually needs four months to a year to make improvements and see the benefit. Here is how that time is typically spent.",
        items: [
          { title: "Month 1", body: "Audit, baseline, technical fixes and a complete Business Profile. Fixes to indexing problems can show up within weeks." },
          { title: "Months 2–3", body: "Pages improved, listings cleaned up and reviews coming in. Map pack movement often starts here for less competitive services." },
          { title: "Months 4–6", body: "Content and links build up. Rankings for your main searches climb as Google sees steady, real signals." },
          { title: "Months 6–12", body: "The compounding phase. Competitive searches like \"SEO company Houston\" take the longest and depend most on links and reviews." },
        ],
      },
      {
        id: "how-to-choose",
        eyebrow: "Buyer's guide",
        title: "How to choose an SEO company in Houston",
        intro: "Houston has hundreds of SEO agencies and freelancers. These questions separate the ones worth hiring, whether or not you choose us.",
        items: [
          { title: "Do they guarantee rankings?", body: "If yes, walk away. Google says no one can guarantee a #1 ranking." },
          { title: "Who owns the accounts?", body: "Your Business Profile, Search Console, analytics and website should stay in your name." },
          { title: "How do they get links?", body: "Ask for examples. Bought links and private blog networks break Google's spam policies." },
          { title: "What do they report?", body: "Rankings alone aren't enough. Ask to see calls, form leads and revenue from search." },
          { title: "What's the contract?", body: "Long lock-in contracts protect the agency, not you. Ours are month-to-month." },
          { title: "What do they do every month?", body: "You should get a clear list of work done and planned, not a vague retainer.", href: "/blog/how-to-choose-an-seo-company-in-houston", linkLabel: "Read the full guide" },
        ],
      },
    ],
    research: [
      { value: "27.6%", label: "average click-through rate for the #1 organic Google result, about 10x more than the #10 result.", source: "Backlinko, Google CTR study of 4M search results", year: "2023", url: "https://backlinko.com/google-ctr-stats" },
      REVIEWS_READ,
    ],
    investment: [
      { label: "SEO Foundation", value: "From $1,500/mo", note: "For single-market businesses: Business Profile optimization, on-page and technical SEO, citations and a monthly report." },
      { label: "SEO Growth", value: "From $2,500/mo", note: "Adds four articles a month, link building, competitor gap analysis and strategy calls every two weeks." },
      { label: "SEO Domination", value: "From $4,000/mo", note: "For multi-location or very competitive markets: long-form content, PR outreach and weekly reporting." },
    ],
    faqs: [
      { question: "How much does SEO cost in Houston?", answer: "Cardinal's SEO plans start at $1,500 per month for a single-market business, $2,500 per month with content and link building, and $4,000 per month for multi-location or very competitive markets. All plans are month-to-month. Prices vary widely across Houston agencies and freelancers, so compare what's actually included each month and how results are reported." },
      { question: "How long does SEO take to work?", answer: "Google's guidance says SEO usually needs four months to a year to implement improvements and see potential benefit. Technical fixes and Business Profile improvements can show results within weeks, while competitive searches take longer." },
      { question: "Can you guarantee first-page rankings?", answer: "No. Google itself warns that no one can guarantee a #1 ranking, and any company that does is a red flag. We guarantee a written plan, the work we list each month and honest reporting on rankings, calls and leads." },
      { question: "How do I get into the Google Maps results in Houston?", answer: "Google ranks map results on relevance, distance and prominence. Choose the right primary category, complete every field in your Business Profile, list your services, add real photos, post regularly, and earn reviews steadily from real customers. Keep your name, address and phone identical on your website and every directory. We handle all of this on every SEO plan." },
      { question: "What's the difference between local SEO and regular SEO?", answer: "Local SEO gets you into the map pack and \"near me\" results, mainly through your Business Profile, reviews and local listings. Regular (organic) SEO ranks your website in the results below the map, through your pages, site health and links. Most Houston businesses need both, and they reinforce each other." },
      { question: "Do I need a new website to rank?", answer: "Not always. We start with an audit. Many sites only need technical fixes and better service pages. If your site is slow, hard to update or can't be read by search engines, we'll tell you, and our Houston web design team can rebuild it without losing the rankings you already have." },
      { question: "Will you help us get more Google reviews?", answer: "Yes. We set up a simple review request process, give you a direct review link and templates, and show you how to reply to reviews. We follow Google's rules: every customer is asked the same way, and we never write, buy or filter reviews." },
      { question: "Can you help us show up in Google AI Overviews and ChatGPT?", answer: "No one can guarantee an AI citation, but the same things that help rankings help AI answers: clear facts on your pages, structured data, crawler access, reviews, and mentions of your business on trusted sites. We include AI search visibility in our SEO work." },
      { question: "Are you an SEO company near me in Houston?", answer: "Yes. Cardinal Consulting is based at 2100 West Loop S Fwy, Suite 1110, near the Galleria. We work with businesses across Greater Houston, including Katy, Sugar Land, The Woodlands, Pearland and Cypress, and we're glad to meet in person. The first consultation is free." },
      { question: "Am I locked into a contract?", answer: "No. Our SEO plans are month-to-month. Your accounts and content stay yours, so you can leave at any time with everything we built." },
    ],
    related: ["web-development", "digital-marketing", "ai-automation"],
    caseStudies: ["hougenpros", "hda-studio", "vargas"],
    copy: {
      problems: "What usually keeps Houston businesses off page one — and what we fix first.",
      featuresEyebrow: "What we do",
      featuresTitle: "Houston SEO services",
      featuresDescription: "Everything that decides whether Houston customers find you, handled by one senior team.",
      researchTitle: "Why ranking matters",
      workTitle: "Client work with SEO built in",
      estimate: { label: "Get a free SEO audit", href: "/seo-audit" },
      areasLink: { label: "See all our services", href: "/services" },
      ctaTitle: "Ready to be found first in Houston?",
      ctaBody: "Book a free consultation. We'll review your rankings, Business Profile and competitors, then send a clear written plan and price — no obligation.",
      schemaCategory: "Search engine optimization",
      alternateName: ["SEO Company Houston", "Houston SEO Agency", "Houston SEO Services"],
      about: [HOUSTON_ENTITY, SEO_ENTITY],
    },
    seo: {
      title: "SEO Company Houston | Houston SEO Agency from $1,500/mo",
      description: "Cardinal Consulting is a Houston SEO company near the Galleria. Local SEO, Google Maps, technical SEO and AI search. Month-to-month from $1,500/mo.",
      keywords: ["SEO company Houston", "Houston SEO company", "Houston SEO", "SEO Houston", "Houston SEO agency", "SEO agency Houston", "SEO services Houston", "local SEO Houston", "Houston SEO expert", "Google Maps SEO Houston", "SEO company near me Houston"],
    },
  },

  // ─────────────────────────── Law firms ───────────────────────────
  // ─────────────────────────── Small business ───────────────────────────
  {
    path: "/houston-small-business-website-design",
    accent: "without the agency runaround",
    facts: WEBSITE_FACTS,
    kind: "houston",
    name: "Small Business Web Design",
    eyebrow: "Small business website design · Houston",
    headline: "A professional website for your small business without the agency runaround",
    summary:
      "We design custom websites for Houston small businesses — contractors, clinics, salons, law offices, shops and service companies — that look as good as your work, show up on Google, and turn visitors into calls and bookings. One fixed price in writing, from $3,500.",
    primaryService: "web-development",
    atAGlance: [
      "Fixed price in writing, from $3,500",
      "Live in as little as 72 hours to 2 weeks",
      "Google Business Profile and local SEO setup",
      "Edit it yourself, or let us handle updates",
    ],
    challenges: [
      "You're running the business and don't have time to build or manage a website",
      "A DIY site builder got you online, but it looks like everyone else's and doesn't bring in calls",
      "You've been burned by a freelancer who disappeared or an agency with surprise invoices",
      "Customers find competitors on Google Maps before they find you",
    ],
    features: [
      { icon: Paintbrush, title: "Designed around your business", description: "A custom design built from your services, photos and customers — not a template thousands of other businesses use." },
      { icon: Smartphone, title: "Built for phones first", description: "Most small business customers find you on a phone, so click-to-call, directions and forms are one tap away." },
      { icon: MapPin, title: "Found in your part of Houston", description: "Service and area pages, structured data and Google Business Profile alignment for the neighborhoods you serve." },
      { icon: CalendarCheck, title: "Calls, quotes and bookings", description: "Quote requests, online booking and contact forms that send every lead straight to your phone or inbox." },
      { icon: PenLine, title: "Easy to keep current", description: "Change hours, prices, photos and specials yourself, or have us do it on a care plan from $299 a month." },
      { icon: ShieldCheck, title: "No surprises", description: "A written scope and fixed price before work starts, 50% at kickoff and 50% at launch, and you own your site." },
    ],
    considerations: [
      { title: "Agency quality at a small business price", body: "You get the same senior team, custom design and SEO setup our larger clients get. The scope is right-sized: up to 10 pages that cover what your customers need." },
      { title: "Start small, grow later", body: "Begin with a marketing website and add online booking, payments, a store or more pages when the business is ready. Nothing has to be rebuilt." },
      { title: "You own everything", body: "Your domain, your content and your website files belong to you. No lock-in contracts and no monthly fees you didn't ask for." },
    ],
    sections: [
      {
        id: "compare",
        eyebrow: "Your options",
        title: "DIY builder, freelancer or web design company?",
        intro: "Every small business owner weighs the same three options. Here's an honest comparison of what each one gets you.",
        items: [
          { title: "DIY website builder", body: "The lowest upfront cost, but you supply the design, writing, SEO and upkeep yourself, and many sites end up looking alike. A good fit when budget is the only priority." },
          { title: "Freelancer", body: "Often affordable and personal. Ask who handles hosting, security and updates if they get busy or move on, and whether the price is fixed in writing." },
          { title: "Web design company", body: "A team that plans, designs, builds, sets up SEO and supports the site after launch, with a written scope. It costs more than DIY, and should earn it back in leads.", href: "/website-cost-calculator", linkLabel: "Estimate your cost" },
        ],
      },
      {
        id: "small-business-process",
        eyebrow: "How it works",
        title: "Four simple steps from first call to launch",
        intro: "We keep the process simple so it fits around running your business.",
        items: [
          { title: "Free consultation", body: "Tell us about your business, customers and the area you serve. We recommend what the site needs, and what it doesn't." },
          { title: "Fixed price in writing", body: "You get the page list, features, timeline and one fixed price. Nothing starts until you approve it." },
          { title: "We design and build", body: "We write the page structure, design the site around your photos and brand, and set up Google-ready SEO. You review it before launch." },
          { title: "Launch and grow", body: "We launch, connect your Google Business Profile and stay on call. Add booking, payments or pages whenever you're ready." },
        ],
      },
    ],
    research: [REVIEWS_READ, LIGHTHOUSE_SPEED],
    investment: websiteInvestment,
    faqs: [
      { question: "How much does a small business website cost in Houston?", answer: "Our small business marketing websites start at $3,500 for up to 10 custom pages, including mobile design, lead forms, click-to-call, Google Maps, analytics and an SEO foundation. Sites that need online booking, payments, a store or customer logins are business growth websites, from $6,500. Every project has a fixed price in writing." },
      { question: "How long does it take to build a small business website?", answer: "Marketing websites typically launch in 72 hours to 2 weeks. The biggest factor is how quickly your photos, details and feedback come together, so we give you a simple checklist up front." },
      { question: "I don't have photos or written content. Can you help?", answer: "Yes. We give you a page-by-page outline so you know exactly what's needed, and we can include copywriting in your plan. Real photos of your team and work help most; we'll tell you which ones matter." },
      { question: "Can I update the website myself?", answer: "Yes. You can change text, photos, hours and prices yourself. If you'd rather not, care plans from $299 a month cover updates, backups, security and monitoring." },
      { question: "Will my small business show up on Google Maps?", answer: "Your website is built to support your Google Business Profile — matching name, address and phone, service-area pages and structured data. Map rankings also depend on your profile, reviews and distance, and we can help with all three." },
      { question: "Do I have to sign a long contract?", answer: "No. Website projects are one-time, billed 50% at kickoff and 50% at launch. Care plans and SEO are optional and month-to-month." },
    ],
    related: ["web-development", "seo-analytics", "website-maintenance"],
    caseStudies: ["hda-studio", "hougenpros", "houinc"],
    seo: {
      title: "Small Business Website Design in Houston | From $3,500",
      description: "Custom websites for Houston small businesses: mobile-first, found on Google and built to bring in calls and bookings. Fixed price from $3,500, live in weeks.",
      keywords: ["small business website design Houston", "small business web design Houston", "affordable web design Houston", "website for small business Houston", "Houston small business website", "local business website design Houston"],
    },
  },

  {
    path: "/houston-law-firm-website-design",
    accent: "generate consultations",
    facts: WEBSITE_FACTS,
    kind: "houston",
    name: "Law Firm Web Design",
    eyebrow: "Law firm website design · Houston",
    headline: "Law firm websites that earn trust and generate consultations",
    summary:
      "We design and build websites for Houston law firms and solo attorneys: clear practice-area pages, attorney bios that build credibility, fast mobile performance, and intake forms that turn visitors into consultations.",
    primaryService: "web-development",
    atAGlance: [
      "Practice-area and attorney bio pages",
      "Consultation and intake forms routed to your team",
      "Local SEO for Houston practice areas",
      "Designed with Texas lawyer-advertising rules in mind",
      "Marketing sites from $3,500",
    ],
    challenges: [
      "Prospective clients compare several firms online before calling anyone",
      "Your site doesn't clearly explain what you handle and who you help",
      "Intake requests arrive incomplete or get lost in email",
      "Competing firms appear above you in local search and the map pack",
    ],
    features: [
      { icon: Scale, title: "Practice-area pages", description: "A dedicated, searchable page for each type of matter you handle, written in plain language for clients." },
      { icon: Users, title: "Attorney profiles", description: "Bios with bar admissions, education, and experience presented the way clients look for them." },
      { icon: ClipboardList, title: "Smart intake forms", description: "Short, mobile-friendly consultation requests that capture the case details your team needs." },
      { icon: MapPin, title: "Local search visibility", description: "Location and practice-area structure, structured data, and Google Business Profile alignment." },
      { icon: Lock, title: "Secure by design", description: "HTTPS, protected forms, and careful handling of the information prospective clients share." },
      { icon: Smartphone, title: "Built for mobile", description: "Click-to-call, fast pages, and readable layouts for people searching from their phones." },
    ],
    considerations: [
      { title: "Texas lawyer-advertising rules", body: "Lawyer advertising in Texas is governed by Part VII of the Texas Disciplinary Rules of Professional Conduct. We design with those rules in mind — for example, avoiding unverifiable comparisons and including disclaimers your firm requires — and your firm makes the final compliance call, including any filing with the State Bar of Texas Advertising Review Department." },
      { title: "No attorney-client relationship by accident", body: "Contact forms include clear notices that submitting information doesn't create an attorney-client relationship and that confidential details shouldn't be sent through the form." },
      { title: "Results and reviews", body: "If your firm shows case results or client reviews, we present them with the context and disclaimers your firm approves." },
    ],
    sections: [
      {
        id: "law-firm-guides",
        eyebrow: "Law firm marketing guides",
        title: "Free guides for Houston law firms",
        intro: "Plain-English, sourced guides on the three things that decide how many consultations a firm's website produces.",
        items: [
          { title: "Law firm website design", body: "What prospective clients look for, how to structure practice-area pages, and the advertising rules a lawyer's website has to follow.", href: "/blog/law-firm-website-design", linkLabel: "Read the website guide" },
          { title: "SEO for law firms", body: "How legal search works today, from the map pack and Local Services Ads to AI answers, and a practical plan to rank for your practice areas.", href: "/blog/seo-for-law-firms", linkLabel: "Read the SEO guide" },
          { title: "Live chat and lead intake", body: "Human chat, AI chatbots or both: how to answer after-hours visitors fast while protecting confidentiality and staying within the ethics rules.", href: "/blog/law-firm-live-chat-intake", linkLabel: "Read the intake guide" },
        ],
      },
    ],
    research: [REVIEWS_READ, LIGHTHOUSE_SPEED],
    investment: websiteInvestment,
    faqs: [
      { question: "How much does a law firm website cost?", answer: "Cardinal's law firm websites start at $3,500 for a marketing site with up to 10 custom pages. Firms with many practice areas, multiple attorneys, or custom intake workflows usually need a business growth website, from $6,500. Every project is scoped in writing with a fixed-price guarantee." },
      { question: "Is my website compliant with Texas State Bar advertising rules?", answer: "We build with Part VII of the Texas Disciplinary Rules of Professional Conduct in mind, but compliance is ultimately your firm's responsibility. We recommend your firm review all content before launch and handle any required filing with the State Bar's Advertising Review Department." },
      { question: "Can you help my firm rank for searches like 'personal injury lawyer Houston'?", answer: "Yes — through practice-area pages, local SEO, and an ongoing SEO plan. Legal searches in Houston are highly competitive, so rankings build over months and depend on content, reviews, and links. We don't guarantee rankings." },
      { question: "Can you connect the website to our case-management or intake software?", answer: "Usually, yes. We can route form submissions to email, your CRM, or intake software that offers an integration or API." },
    ],
    related: ["web-development", "seo-analytics", "digital-marketing"],
    caseStudies: ["svrlawfirm"],
    seo: {
      title: "Law Firm Website Design in Houston",
      description: "Law firm websites for Houston attorneys: practice-area pages, attorney bios and intake forms, built with Texas advertising rules in mind. From $3,500.",
      keywords: ["law firm website design Houston", "attorney website design Houston", "lawyer website design Texas", "legal website design Houston", "law firm SEO Houston", "personal injury law firm website", "law firm web designer Houston"],
    },
  },

  // ─────────────────────────── Medical practices ───────────────────────────
  {
    path: "/houston-medical-website-design",
    accent: "patients trust",
    facts: WEBSITE_FACTS,
    kind: "houston",
    name: "Medical Practice Web Design",
    eyebrow: "Medical website design · Houston",
    headline: "Medical practice websites that patients trust and can actually use",
    summary:
      "We build websites for Houston medical practices, clinics, and specialists: clear service and provider pages, easy appointment requests, accessible design, and privacy-conscious forms and analytics.",
    primaryService: "web-development",
    atAGlance: [
      "Provider, service, and location pages",
      "Appointment requests and patient-portal links",
      "Accessibility built toward WCAG 2.1 AA",
      "Privacy-conscious forms and analytics setup",
      "Marketing sites from $3,500",
    ],
    challenges: [
      "Patients research providers online and leave if they can't find what they need quickly",
      "Your front desk spends hours answering questions the website should answer",
      "Forms and tracking tools may expose sensitive patient information",
      "Your practice doesn't appear in local searches for your specialty",
    ],
    features: [
      { icon: Stethoscope, title: "Services & specialties", description: "Clear pages for each condition, treatment, and service, written for patients rather than clinicians." },
      { icon: Users, title: "Provider profiles", description: "Credentials, specialties, languages, and locations, so patients can choose the right provider." },
      { icon: CalendarCheck, title: "Appointment requests", description: "Simple request flows or links to your scheduling and patient-portal systems." },
      { icon: Lock, title: "Privacy-conscious forms", description: "Forms that avoid collecting health details unless they're handled by a HIPAA-eligible service." },
      { icon: BookOpen, title: "Patient resources", description: "Insurance, new-patient forms, directions, and FAQs that reduce calls to the front desk." },
      { icon: MapPin, title: "Local visibility", description: "Location pages, structured data, and Google Business Profile alignment for each office." },
    ],
    considerations: [
      { title: "HIPAA and website forms", body: "If a form collects protected health information, it must be processed by a HIPAA-eligible service that will sign a Business Associate Agreement (BAA). When that's not in place, we design forms to collect only contact details and route clinical questions to your secure systems." },
      { title: "Tracking technologies", body: "The U.S. Department of Health and Human Services has issued guidance warning that analytics and advertising tracking tools on healthcare websites can expose protected health information. We configure analytics conservatively, exclude patient-portal and appointment pages from ad tracking, and recommend your compliance team review the setup." },
      { title: "Accessibility", body: "Patients of all abilities need to use your site. We design toward WCAG 2.1 AA, including readable type, color contrast, keyboard navigation, and labeled forms." },
    ],
    research: [LIGHTHOUSE_SPEED, REVIEWS_READ],
    investment: websiteInvestment,
    faqs: [
      { question: "Is my practice website HIPAA compliant?", answer: "A website by itself isn't 'HIPAA certified.' What matters is how it handles protected health information. We keep PHI off standard forms and analytics, and when you need to collect health information online we use HIPAA-eligible services covered by a Business Associate Agreement. Your compliance officer should review the final setup." },
      { question: "Can patients book appointments on the website?", answer: "Yes. We can link to or embed your existing scheduling or patient-portal system, or add a simple appointment-request form that your staff confirms." },
      { question: "How much does a medical practice website cost?", answer: "Practice websites start at $3,500 for up to 10 custom pages. Multi-location groups, provider directories, and portal integrations usually need a business growth website, from $6,500. Every project is scoped in writing with a fixed-price guarantee." },
      { question: "Can you help us get more patients from Google?", answer: "Yes. Service and location pages, structured data, and Google Business Profile optimization help patients find you. Our SEO plans continue that work monthly." },
    ],
    related: ["web-development", "seo-analytics", "ux-ui"],
    caseStudies: ["apnclinic", "abqmri"],
    seo: {
      title: "Medical Website Design in Houston",
      description: "Websites for Houston medical practices and clinics: provider pages, appointment requests, accessible design and privacy-conscious forms.",
      keywords: ["medical website design Houston", "healthcare website design Houston", "doctor website design", "medical practice website", "clinic website design Houston", "HIPAA website forms", "dental website design Houston"],
    },
  },

  // ─────────────────────────── Restaurants & hospitality ───────────────────────────
  {
    path: "/houston-restaurant-website-design",
    accent: "tables, rooms and event calendars",
    facts: WEBSITE_FACTS,
    kind: "houston",
    name: "Restaurants & Hospitality",
    eyebrow: "Restaurant & hospitality website design · Houston",
    headline: "Websites that fill tables, rooms and event calendars",
    summary:
      "We design fast, mobile-first websites for Houston restaurants, bars, cafés, hotels, event venues, caterers and food brands — with menus people can read on a phone, and direct ordering, reservations, room booking and event inquiries that bring guests to you instead of a commission-taking app.",
    primaryService: "web-development",
    atAGlance: [
      "Mobile menus in real text (no PDF downloads)",
      "Direct ordering, reservations and room booking",
      "Private dining, catering and event inquiries routed to your team",
      "Multi-location groups with a page for every location",
      "Google Business Profile and local search setup",
      "Marketing sites from $3,500",
    ],
    challenges: [
      "Guests can't read your menu on a phone, or it's out of date",
      "Delivery apps and booking sites take a commission on guests you could serve directly",
      "Your hours, location and menu differ across Google, Yelp and your website",
      "Catering, private-event and group inquiries go unanswered",
    ],
    features: [
      { icon: UtensilsCrossed, title: "Readable, editable menus", description: "Real text menus with dietary tags that load fast, read well on phones and are easy for Google to understand. Update prices in seconds." },
      { icon: ShoppingCart, title: "Direct ordering", description: "Connect the ordering platform you already use, such as Toast, Square or ChowNow, so guests order from you and you keep the margin." },
      { icon: CalendarCheck, title: "Reservations & room booking", description: "OpenTable, Resy or SevenRooms for tables, and your hotel booking engine for rooms, built into the page instead of bolted on." },
      { icon: Camera, title: "Photography that sells", description: "Layouts designed around your food, rooms and atmosphere, with optimized images that stay fast." },
      { icon: Megaphone, title: "Events, catering & groups", description: "Inquiry forms for private dining, weddings, corporate events and catering, with headcount and date, routed straight to the right manager." },
      { icon: MapPin, title: "Local search", description: "Matching hours, address and menu across your site and Google Business Profile, plus Restaurant, Menu and Hotel structured data." },
    ],
    considerations: [
      { title: "Direct beats commission", body: "Marketplace and online travel apps are great for discovery and expensive for repeat guests. Your website should make the direct route the easiest one: order, reserve or book in two taps, with your own guest list growing every time." },
      { title: "One group, many locations", body: "Restaurant groups and hotel portfolios get a page per location with its own hours, menu, map and booking link, so each one can rank in its own neighborhood." },
      { title: "Built for the phone at 6 PM", body: "Most guests decide on a phone, on the move. Menus, hours, directions, call and book stay one tap away on every page." },
      { title: "You own the guest list", body: "Ordering, reservations and event inquiries feed your email and CRM tools, so a first visit turns into the next booking." },
    ],
    sections: [
      {
        id: "who-we-build-for",
        eyebrow: "Who we build for",
        title: "Websites for every kind of Houston hospitality business",
        intro: "A neighborhood café, a hotel near the Galleria and a wedding venue in the Hill Country each win guests differently. We design around how your guests decide.",
        items: [
          { title: "Restaurants & bars", body: "Menus that sell, direct ordering, reservations, happy hours and specials you can change yourself." },
          { title: "Cafés, bakeries & coffee", body: "Online ordering for pickup, catering trays, wholesale inquiries and a menu that's fast on a phone." },
          { title: "Hotels & boutique stays", body: "Room and amenity pages, your booking engine built in, local guides and packages that lift direct bookings." },
          { title: "Event venues & private dining", body: "Spaces, capacities, floor plans, galleries and inquiry forms that capture date, headcount and budget." },
          { title: "Caterers & food trucks", body: "Catering menus with minimums, lead times and quote requests, plus where-we-are-today schedules for trucks." },
          { title: "Food & beverage brands", body: "Brand sites and online stores for sauces, coffee, baked goods and spirits, with shipping and wholesale ordering.", href: "/houston-ecommerce-website-design", linkLabel: "E-commerce websites" },
        ],
      },
      {
        id: "launch-setup",
        eyebrow: "Set up on day one",
        title: "Everything that brings guests back, wired in from launch",
        items: [
          { title: "Google Business Profile", body: "Menu link, ordering and reservation buttons, hours and photos aligned with your website." },
          { title: "Structured data", body: "Restaurant, Menu, Hotel and Event markup so Google can show hours, price range and menus in results." },
          { title: "Conversion tracking", body: "Orders, reservations, calls and event inquiries tracked in GA4, so you know which pages and campaigns fill seats." },
          { title: "Gift cards & guest list", body: "Gift card and newsletter sign-ups linked to the tools you use, for slow-night promotions and holidays." },
        ],
      },
    ],
    research: [REVIEWS_READ, LIGHTHOUSE_SPEED],
    investment: websiteInvestment,
    faqs: [
      { question: "Can my website take online orders?", answer: "Yes. We connect your website to the online-ordering platform you already use, such as Toast, Square or ChowNow, or help you choose one, so guests can order directly from you instead of only through third-party marketplaces." },
      { question: "Can I update the menu myself?", answer: "Yes. Menus are built as editable text, not PDFs, so you can change items and prices yourself, or we update them on a care plan." },
      { question: "Do you build hotel and venue websites?", answer: "Yes. Hotels get room and amenity pages with your booking engine built in, and event venues get space pages with capacities, galleries and inquiry forms that capture date, headcount and budget." },
      { question: "Can you build one website for multiple locations?", answer: "Yes. Restaurant groups and hotel portfolios get one website with a page for each location, each with its own hours, menu, map and booking link, so every location can rank locally." },
      { question: "How much does a restaurant or hospitality website cost?", answer: "Websites start at $3,500 for up to 10 custom pages. Multi-location groups, hotels and custom ordering experiences usually need a business growth website, from $6,500. Every project is scoped in writing with a fixed-price guarantee." },
      { question: "Do you help with Google Maps and reviews?", answer: "Yes. We align your Google Business Profile with your website and can manage it monthly, including review requests and replies, through our SEO plans." },
    ],
    related: ["web-development", "social-media-management", "seo-analytics"],
    seo: {
      title: "Restaurant & Hospitality Website Design in Houston",
      description: "Websites for Houston restaurants, bars, hotels, venues and caterers: mobile menus, direct ordering, reservations, room booking and local SEO. From $3,500.",
      keywords: ["restaurant website design Houston", "hospitality website design", "hotel website design Houston", "restaurant website with online ordering", "bar website design Houston", "event venue website design", "catering website design Houston", "restaurant group website"],
    },
  },

  // ─────────────────────────── E-commerce & online sales ───────────────────────────
  {
    path: "/houston-ecommerce-website-design",
    accent: "into buyers",
    facts: [
      { value: "$6,500", label: "Online stores starting at" },
      { value: "4–8 wks", label: "Typical launch time" },
      { value: "Shopify", label: "WooCommerce, or custom" },
      { value: "PCI DSS", label: "Compliant hosted payments" },
    ],
    kind: "houston",
    name: "E-commerce & Online Sales",
    eyebrow: "E-commerce website design · Houston",
    headline: "Online stores built to convert browsers into buyers",
    summary:
      "We design and build online stores for Houston brands, retailers, wholesalers and makers on Shopify, WooCommerce or fully custom platforms — direct-to-consumer stores, B2B ordering portals and subscriptions, with fast product pages, a frictionless checkout and the integrations your operations depend on.",
    primaryService: "web-development",
    atAGlance: [
      "Shopify, WooCommerce or custom builds",
      "Direct-to-consumer, B2B wholesale and subscriptions",
      "Checkout designed to reduce abandonment",
      "Payments, shipping and sales tax configured",
      "Inventory, ERP, CRM and fulfillment integrations",
      "E-commerce stores from $6,500",
    ],
    challenges: [
      "Shoppers add to cart but don't finish checking out",
      "Product pages load slowly on phones",
      "Inventory and orders don't sync with the rest of your business",
      "Shoppers can't find your products on Google or Google Shopping",
    ],
    features: [
      { icon: ShoppingCart, title: "Conversion-focused checkout", description: "Fewer steps, guest checkout, express wallets, clear shipping costs and trusted payment options." },
      { icon: CreditCard, title: "Payments & tax", description: "Stripe, Shopify Payments, PayPal, Apple Pay and buy-now-pay-later configured, with sales tax and shipping rules set up." },
      { icon: Package, title: "Operations integrations", description: "Inventory, ERP, fulfillment, accounting and CRM connections so orders flow without re-typing." },
      { icon: Gauge, title: "Fast product pages", description: "Optimized images, lean code and global hosting for quick loads on mobile, where most shoppers buy." },
      { icon: Search, title: "Product SEO & Shopping feeds", description: "Structured product data, clean URLs, collection pages and a Google Merchant Center feed so products show in Search and Shopping." },
      { icon: LineChart, title: "Sales analytics", description: "GA4 e-commerce tracking from product view to purchase, so you know which products, pages and campaigns sell." },
    ],
    considerations: [
      { title: "Payment security", body: "We use hosted, PCI DSS–compliant payment providers so card numbers never touch your server, which keeps your own compliance scope as small as possible." },
      { title: "Platform choice", body: "Shopify suits most retailers who want reliability and easy management; WooCommerce suits content-heavy stores; custom builds suit complex catalogs, B2B pricing or unusual workflows. We recommend the right fit on your consultation." },
      { title: "Own your customers", body: "Marketplaces rent you their shoppers. Your own store keeps the customer relationship, email list and margin, and marketplaces become one channel instead of the whole business." },
      { title: "Sales tax set up right", body: "We configure tax collection in your platform for where you sell. Your accountant confirms where you're required to collect, and we set it up to match." },
    ],
    sections: [
      {
        id: "ways-to-sell",
        eyebrow: "Every way you sell online",
        title: "One store for every channel and customer",
        intro: "Most businesses sell more than one way. We build the store around all of them, so operations stay in one place.",
        items: [
          { title: "Direct-to-consumer stores", body: "Branded storefronts with product storytelling, reviews, bundles and a checkout built to convert." },
          { title: "B2B & wholesale ordering", body: "Customer-specific pricing, quick reorder, net terms, minimum orders and a portal your buyers can use without calling." },
          { title: "Subscriptions & memberships", body: "Recurring orders, replenishment and member pricing, with customers managing their own plans." },
          { title: "Local pickup & delivery", body: "Order online, pick up in store or get local delivery, with time slots and live inventory for Houston shoppers." },
          { title: "Marketplaces & Google Shopping", body: "Product feeds to Google Merchant Center and marketplace connections, managed from one catalog." },
          { title: "Services, deposits & bookings", body: "Sell packages, take deposits and book appointments online for service businesses that sell more than products." },
        ],
      },
      {
        id: "after-launch",
        eyebrow: "Growth after launch",
        title: "Built to sell more every month",
        items: [
          { title: "Abandoned-cart recovery", body: "Email and SMS flows that bring shoppers back to finish checking out." },
          { title: "Reviews & social proof", body: "Product reviews and ratings that show on your pages and, with the right markup, in Google results." },
          { title: "Merchandising you control", body: "Collections, bundles, upsells and promotions you can launch yourself without a developer." },
          { title: "Reporting that matters", body: "Revenue, conversion rate and average order value by channel, product and campaign in one dashboard." },
        ],
      },
    ],
    research: [
      { value: "70.19%", label: "average documented online shopping-cart abandonment rate, across 49 studies.", source: "Baymard Institute", year: "2023", url: "https://baymard.com/lists/cart-abandonment-rate" },
      { value: "8.4%", label: "more retail conversions when key mobile speed metrics improved by 0.1 seconds.", source: "Deloitte & Google, Milliseconds Make Millions", year: "2020", url: "https://web.dev/case-studies/milliseconds-make-millions" },
    ],
    investment: [
      { label: "E-commerce store", value: "From $6,500", note: "Custom storefront, catalog, checkout, payments, shipping and tax setup." },
      { label: "Custom commerce platform", value: "From $15,000", note: "B2B pricing, wholesale portals, subscriptions, complex catalogs or deep integrations." },
      { label: "Website care plans", value: "From $299/mo", note: "Updates, backups, security monitoring and content changes." },
    ],
    faqs: [
      { question: "Should I use Shopify or WooCommerce?", answer: "Shopify is the simplest to run and scale for most retailers. WooCommerce gives more control for content-heavy WordPress sites. A custom build makes sense for complex catalogs, B2B pricing or unusual workflows. We'll recommend the best fit after learning about your products and operations." },
      { question: "How much does an e-commerce website cost?", answer: "Cardinal's e-commerce stores start at $6,500 (one-time), including custom storefront design, catalog and checkout setup, and payment, shipping and tax configuration, with a fixed-price guarantee. Platform subscription and payment-processing fees are separate." },
      { question: "Can you build a B2B or wholesale ordering portal?", answer: "Yes. We build wholesale portals with customer-specific pricing, quick reorder, minimum orders and net terms, on Shopify B2B or a custom platform, usually connected to your inventory or ERP." },
      { question: "Can you set up subscriptions?", answer: "Yes. Subscription and replenishment orders, member pricing and self-service plan management are available on Shopify, WooCommerce and custom builds." },
      { question: "Will my products show in Google Shopping?", answer: "We set up structured product data and a Google Merchant Center feed so your products are eligible for free Shopping listings and Shopping ads. Google decides what shows, but without the feed they can't appear at all." },
      { question: "How long does it take to launch an online store?", answer: "Most stores take 4–8 weeks depending on catalog size and integrations." },
      { question: "Can you migrate my existing store?", answer: "Yes. We migrate products, customers and order history where the platforms allow it, and redirect old URLs to protect your search rankings." },
    ],
    related: ["web-development", "ux-ui", "digital-marketing"],
    caseStudies: ["hda-studio", "allhoustonproperty"],
    seo: {
      title: "E-commerce Website Design in Houston",
      description: "Shopify, WooCommerce and custom online stores for Houston businesses: DTC, B2B wholesale and subscriptions, with checkout, payments and tax. From $6,500.",
      keywords: ["ecommerce website design Houston", "Shopify developer Houston", "WooCommerce developer Houston", "online store design Houston", "B2B ecommerce website", "wholesale ordering portal", "ecommerce agency Houston", "Shopify website design"],
    },
  },

  // ─────────────────────────── Real estate ───────────────────────────
  {
    path: "/houston-real-estate-website-design",
    accent: "buyer and seller leads",
    facts: [
      { value: "$3,500", label: "Websites starting at" },
      { value: "IDX", label: "Listing search via your MLS" },
      { value: "TREC", label: "Required notices built in" },
      { value: "24 hrs", label: "Reply to every inquiry" },
    ],
    kind: "houston",
    name: "Real Estate Web Design",
    eyebrow: "Real estate website design · Houston",
    headline: "Real estate websites that capture buyer and seller leads",
    summary:
      "We build websites for Houston real estate agents, teams, brokerages, and property managers — with listing search, neighborhood pages, lead capture, and the Texas-required consumer notices built in.",
    primaryService: "web-development",
    atAGlance: [
      "IDX listing search through your MLS's approved provider",
      "Neighborhood and community pages",
      "Buyer, seller, and valuation lead forms",
      "TREC-required notices linked from every page",
      "Marketing sites from $3,500",
    ],
    challenges: [
      "Your website can't compete with the big listing portals on its own",
      "Leads come in without the details you need to follow up",
      "You need to show expertise in specific Houston neighborhoods",
      "Required brokerage disclosures are missing or hard to find",
    ],
    features: [
      { icon: Home, title: "Listing search (IDX)", description: "Search and listing pages powered by an IDX feed from your MLS's approved provider, subject to your MLS's rules." },
      { icon: MapPin, title: "Neighborhood pages", description: "Pages for the communities you serve, with your local insight that portals can't match." },
      { icon: ClipboardList, title: "Lead capture", description: "Home-valuation, buyer-consultation, and showing-request forms routed to your CRM." },
      { icon: Users, title: "Agent & team profiles", description: "Credentials, specialties, and service areas presented professionally." },
      { icon: Building2, title: "Property management", description: "Available-unit listings, owner and tenant information, and maintenance-request links." },
      { icon: Smartphone, title: "Mobile-first", description: "Fast, readable pages for buyers searching from their phones." },
    ],
    considerations: [
      { title: "TREC consumer notices", body: "The Texas Real Estate Commission requires license holders to provide a link to the Information About Brokerage Services form and the Consumer Protection Notice on their business websites. We build both links into the site footer so they appear on every page." },
      { title: "IDX and MLS rules", body: "Listing data is licensed through your MLS and must be displayed according to its rules, including required attribution. We work with your MLS-approved IDX provider rather than copying listings." },
      { title: "Fair housing", body: "Marketing copy and neighborhood descriptions are written to avoid language that could indicate a preference or limitation prohibited by fair housing laws. Your broker should review content before launch." },
    ],
    research: [REVIEWS_READ, LIGHTHOUSE_SPEED],
    investment: websiteInvestment,
    faqs: [
      { question: "Can my website show MLS listings?", answer: "Yes. We integrate an IDX feed through your MLS's approved provider, which typically requires your broker's participation and a separate IDX subscription. Listings are displayed according to your MLS's rules." },
      { question: "What does TREC require on a real estate website?", answer: "TREC requires license holders to link to the Information About Brokerage Services form and the Consumer Protection Notice on their websites. We include both. Your broker should confirm the site meets all current TREC and MLS requirements." },
      { question: "How much does a real estate website cost?", answer: "Agent and team websites start at $3,500 for up to 10 custom pages. IDX subscription fees are separate. Brokerage platforms and property-management portals start at $15,000. Every project is scoped in writing with a fixed-price guarantee." },
      { question: "Can leads go straight into my CRM?", answer: "Yes. We route form submissions to email or to CRMs that offer an integration or API." },
    ],
    related: ["web-development", "seo-analytics", "social-media-management"],
    caseStudies: ["allhoustonproperty", "hougenpros"],
    seo: {
      title: "Real Estate Website Design in Houston",
      description: "Websites for Houston agents, teams and brokerages: IDX listing search, neighborhood pages and lead capture that reaches you fast. From $3,500.",
      keywords: ["real estate website design Houston", "realtor website design Houston", "IDX website design", "real estate agent website", "brokerage website design Texas", "property management website design Houston"],
    },
  },

  // ─────────────────────────── Financial services ───────────────────────────
  {
    path: "/industry/financial",
    accent: "run on trust",
    facts: WEBSITE_FACTS,
    kind: "industry",
    name: "Financial Services",
    eyebrow: "Financial services website design",
    headline: "Websites and marketing for financial firms that run on trust",
    summary:
      "We build secure, credible websites and marketing for accounting firms, financial advisors, lenders, insurance agencies, and fintech companies — with content workflows designed around your compliance review.",
    primaryService: "web-development",
    atAGlance: [
      "Credibility-first design and clear service pages",
      "Secure forms and client-portal links",
      "Content workflow built around compliance review",
      "SEO for local and specialty searches",
    ],
    challenges: [
      "Prospects judge your trustworthiness by your website before they call",
      "Every page and post needs compliance review, which slows marketing down",
      "Client information must be collected and stored securely",
      "Fintech products need to explain complex offerings simply",
    ],
    features: [
      { icon: ShieldCheck, title: "Trust-first design", description: "Clear credentials, transparent service descriptions, and professional presentation." },
      { icon: Lock, title: "Secure client experience", description: "Encrypted forms, secure-upload links, and integration with your client portal." },
      { icon: FileText, title: "Compliance-friendly content", description: "Version-controlled content with an approval step before anything goes live." },
      { icon: LineChart, title: "Calculators & tools", description: "Interactive calculators and dashboards that demonstrate expertise and capture leads." },
      { icon: Search, title: "Specialty SEO", description: "Pages for the services and audiences you serve, from small-business tax to retirement planning." },
      { icon: Layers, title: "Fintech product sites", description: "Pricing, feature, security, and documentation pages for financial software companies." },
    ],
    considerations: [
      { title: "Advertising rules", body: "Communications by broker-dealers are subject to FINRA Rule 2210, and registered investment advisers are subject to the SEC Marketing Rule, including conditions on testimonials and performance claims. We build the site so your compliance team can review and approve every page and change." },
      { title: "Data security", body: "We use encryption in transit and at rest, minimal data collection, and secure third-party tools for documents and payments. For regulated data, we recommend your security policies drive the final architecture." },
    ],
    research: [
      { value: "$10.22M", label: "average cost of a data breach for U.S. organizations (global average: $4.44M).", source: "IBM, Cost of a Data Breach Report", year: "2025", url: "https://www.ibm.com/reports/data-breach" },
      { value: "32 pts", label: "higher revenue growth for top-quartile design performers versus industry peers.", source: "McKinsey, The Business Value of Design", year: "2018", url: "https://www.mckinsey.com/capabilities/growth-marketing-and-sales/our-insights/the-business-value-of-design" },
    ],
    investment: websiteInvestment,
    faqs: [
      { question: "Can you build a website that meets FINRA or SEC requirements?", answer: "We build websites with a review-and-approval workflow so your compliance team signs off on all content. Determining whether content meets FINRA Rule 2210 or the SEC Marketing Rule is your firm's and your compliance team's responsibility." },
      { question: "Can clients upload documents securely?", answer: "Yes. We integrate secure document-upload and client-portal tools rather than collecting sensitive files through standard website forms." },
      { question: "Do you build fintech product websites?", answer: "Yes — marketing sites, pricing and security pages, documentation, and web applications for financial software companies." },
    ],
    related: ["web-development", "technical-consulting", "seo-analytics"],
    caseStudies: ["clearledger", "cwx"],
    seo: {
      title: "Financial Services Website Design",
      description: "Websites for accounting firms, financial advisors, lenders and fintech, with content workflows built around compliance review. Free consultation.",
      keywords: ["financial advisor website design", "accounting firm website design", "fintech website design", "CPA website design Houston", "insurance agency website design", "financial services marketing agency"],
    },
  },

  // ─────────────────────────── Technology & SaaS ───────────────────────────
  {
    path: "/industry/technology",
    accent: "technology companies",
    facts: [
      { value: "React", label: "TypeScript & Node.js" },
      { value: "AWS", label: "Azure, Google Cloud & Vercel" },
      { value: "$3,500", label: "Marketing sites starting at" },
      { value: "24 hrs", label: "Reply to every inquiry" },
    ],
    kind: "industry",
    name: "Technology & SaaS",
    eyebrow: "SaaS & technology website design",
    headline: "Marketing sites and products for technology companies",
    summary:
      "We help SaaS, IT, and technology companies explain complex products clearly, win technical buyers, and ship web applications — from launch sites and pricing pages to documentation and product engineering.",
    primaryService: "web-development",
    atAGlance: [
      "Positioning-led marketing sites",
      "Pricing, security, and documentation pages",
      "Product and web-app engineering",
      "Technical SEO and content for B2B buyers",
    ],
    challenges: [
      "Buyers can't tell what your product does within the first few seconds",
      "Your marketing site can't keep pace with product releases",
      "Enterprise buyers ask for security information you don't publish",
      "You need senior engineering help without a long hiring cycle",
    ],
    features: [
      { icon: Layers, title: "Product marketing sites", description: "Clear positioning, feature pages, comparisons, and demos that move technical buyers forward." },
      { icon: CreditCard, title: "Pricing & signup", description: "Pricing pages, trials, and onboarding flows designed to convert." },
      { icon: ShieldCheck, title: "Trust & security pages", description: "Security, privacy, and compliance information enterprise procurement looks for." },
      { icon: BookOpen, title: "Docs & developer content", description: "Documentation and knowledge bases that support adoption and search." },
      { icon: Cpu, title: "Web applications", description: "Dashboards, portals, and SaaS features built with React, TypeScript, and modern cloud services." },
      { icon: Search, title: "B2B technical SEO", description: "Content and site architecture built around the problems your buyers search for." },
    ],
    research: [
      { value: "88%", label: "of organizations regularly use AI in at least one business function.", source: "McKinsey, The State of AI", year: "2025", url: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai" },
      { value: "84%", label: "of organizations say managing cloud spend is their top cloud challenge.", source: "Flexera, State of the Cloud Report", year: "2025", url: "https://www.flexera.com/about-us/press-center/new-flexera-report-finds-84-percent-of-organizations-struggle-to-manage-cloud-spend" },
    ],
    investment: [
      { label: "Marketing website", value: "From $3,500", note: "Launch sites and focused product pages." },
      { label: "Custom platform or web app", value: "From $15,000", note: "Product engineering, portals, and integrations." },
      { label: "Technical consulting", value: "From $2,500", note: "Assessments; advisory and fractional CTO from $3,000/mo." },
    ],
    faqs: [
      { question: "Do you build SaaS products or only marketing sites?", answer: "Both. We build marketing sites and web applications, and we offer architecture reviews and fractional CTO leadership through our technical consulting practice." },
      { question: "Can you work with our in-house engineering team?", answer: "Yes. We often work alongside internal teams on specific projects, reviews, or capacity gaps, using your repositories and processes." },
      { question: "What technologies do you use?", answer: "Primarily React, TypeScript, and Node.js, with cloud services on AWS, Azure, Google Cloud, Vercel, Netlify, and Supabase — chosen to fit your existing stack." },
    ],
    related: ["web-development", "technical-consulting", "ux-ui"],
    caseStudies: ["cwx", "axiomio", "hitechlogic"],
    seo: {
      title: "SaaS & Tech Company Website Design",
      description: "Marketing sites, pricing and security pages, documentation and web apps for SaaS and technology companies, built by a senior engineering team.",
      keywords: ["SaaS website design", "technology company website design", "B2B SaaS marketing website", "SaaS web development agency", "IT company website design", "tech startup website design Houston"],
    },
  },

  // ─────────────────────────── AI & automation companies ───────────────────────────
  {
    path: "/industry/ai-automation",
    accent: "easy to understand and trust",
    facts: [
      { value: "Demos", label: "Interactive product walkthroughs" },
      { value: "Trust", label: "Security & data-use pages" },
      { value: "$3,500", label: "Marketing sites starting at" },
      { value: "24 hrs", label: "Reply to every inquiry" },
    ],
    kind: "industry",
    name: "AI & Automation Companies",
    eyebrow: "Website design for AI & automation companies",
    headline: "Websites that make AI products easy to understand and trust",
    summary:
      "We help AI and automation companies explain what their products actually do, earn the trust of cautious buyers, and turn interest into demos — with clear messaging, product walkthroughs, and responsible claims.",
    primaryService: "web-development",
    atAGlance: [
      "Plain-language product positioning",
      "Interactive demos and walkthroughs",
      "Security, data-use, and governance pages",
      "Claims written to be accurate and defensible",
    ],
    challenges: [
      "Buyers are skeptical of AI claims and want proof",
      "Your product is powerful but hard to explain in one sentence",
      "Enterprise prospects ask how you handle their data",
      "Demo requests are low compared to traffic",
    ],
    features: [
      { icon: Bot, title: "Clear positioning", description: "Messaging that explains the job your product does, for whom, and the measurable outcome." },
      { icon: Layers, title: "Product walkthroughs", description: "Interactive demos, screenshots, and use-case pages that show the product working." },
      { icon: ShieldCheck, title: "Trust & data pages", description: "How you handle data, model usage, security, and human oversight, explained plainly." },
      { icon: CalendarCheck, title: "Demo conversion", description: "Short demo-request flows with routing and calendar booking." },
      { icon: Search, title: "Use-case SEO", description: "Pages built around the problems buyers search for, not just your product name." },
      { icon: Globe, title: "AI search visibility", description: "Structured, factual content that AI assistants can understand and cite accurately." },
    ],
    considerations: [
      { title: "Responsible AI claims", body: "The U.S. Federal Trade Commission has taken action against companies that made deceptive claims about AI products. We write capability and performance claims to be specific, accurate, and backed by evidence you can produce." },
    ],
    research: [
      { value: "88%", label: "of organizations regularly use AI in at least one business function, up from 78% a year earlier.", source: "McKinsey, The State of AI", year: "2025", url: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai" },
      { value: "~1 in 3", label: "organizations have begun scaling AI across the enterprise — the rest are still evaluating.", source: "McKinsey, The State of AI", year: "2025", url: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai" },
    ],
    investment: [
      { label: "Marketing website", value: "From $3,500", note: "Launch sites and focused product pages." },
      { label: "Custom platform or web app", value: "From $15,000", note: "Interactive demos, portals, and product UI." },
      { label: "AI & automation builds", value: "$4,000–$12,000", note: "Typical build; assessments from $1,500." },
    ],
    faqs: [
      { question: "Is this page about building AI for my business?", answer: "This page is for companies that sell AI and automation products and need websites and marketing. If you want AI built into your own operations, see our AI & Automation service." },
      { question: "Can you build interactive product demos?", answer: "Yes — guided walkthroughs, sandbox demos, and recorded product tours, depending on what your product and security requirements allow." },
      { question: "How do you avoid overstated AI claims?", answer: "We ask for the evidence behind each claim and write specific, measurable statements. Your team approves all claims before launch." },
    ],
    related: ["ai-automation", "web-development", "brand-identity"],
    caseStudies: ["cwx", "axiomio", "hitechlogic"],
    seo: {
      title: "Websites for AI & Automation Companies",
      description: "Websites that explain AI products clearly, show them working and make accurate, defensible claims, built for AI and automation companies.",
      keywords: ["AI company website design", "AI startup website", "SaaS AI website design", "automation software website", "AI product marketing agency", "AI startup branding"],
    },
  },

  // ─────────────────────────── Construction ───────────────────────────
  {
    path: "/industry/construction",
    accent: "win bids and qualified projects",
    facts: WEBSITE_FACTS,
    kind: "industry",
    name: "Construction",
    eyebrow: "Construction & contractor website design",
    headline: "Construction websites that win bids and qualified projects",
    summary:
      "We build websites for general contractors, specialty trades, remodelers, and restoration companies across Houston and Texas — with project portfolios, service-area pages, and bid and estimate requests that reach the right person.",
    primaryService: "web-development",
    atAGlance: [
      "Project portfolios and case studies",
      "Bid, estimate, and emergency-service requests",
      "Service-area pages for the markets you cover",
      "Safety, licensing, and insurance information",
      "Marketing sites from $3,500",
    ],
    challenges: [
      "Owners and general contractors check your project history before inviting you to bid",
      "Estimate requests arrive without scope, location, or timeline",
      "You don't appear in searches in the cities you serve",
      "Your photos and project details are scattered across social media",
    ],
    features: [
      { icon: Camera, title: "Project portfolio", description: "Filterable project pages with scope, photos, and results that prove capability." },
      { icon: ClipboardList, title: "Bid & estimate requests", description: "Forms that capture project type, location, budget range, and timeline." },
      { icon: HardHat, title: "Safety & credentials", description: "Licensing, insurance, certifications, and safety programs presented clearly." },
      { icon: MapPin, title: "Service-area pages", description: "Pages for the cities and regions you actually serve, with real local projects." },
      { icon: Zap, title: "Emergency services", description: "Prominent click-to-call for restoration and 24/7 response services." },
      { icon: Star, title: "Reviews & reputation", description: "Google Business Profile alignment and a process for collecting genuine reviews." },
    ],
    research: [REVIEWS_READ, LIGHTHOUSE_SPEED],
    investment: websiteInvestment,
    faqs: [
      { question: "How much does a construction company website cost?", answer: "Construction websites start at $3,500 for up to 10 custom pages. Larger portfolios, multiple divisions, and custom bid portals usually need a business growth website, from $6,500. Every project is scoped in writing with a fixed-price guarantee." },
      { question: "Can you help us get found for searches in different cities?", answer: "Yes. We build service-area pages for the markets you actually serve — supported by real projects in those areas — and align them with your Google Business Profile." },
      { question: "Can bid requests go straight to our estimator?", answer: "Yes. Forms can route by project type or location to the right person by email or to your CRM." },
    ],
    related: ["web-development", "seo-analytics", "brand-identity"],
    caseStudies: ["unitedccr", "houinc"],
    seo: {
      title: "Contractor & Construction Websites",
      description: "Websites for Houston contractors and trades: project portfolios, service-area pages and bid requests that reach the right person. From $3,500.",
      keywords: ["construction website design", "contractor website design Houston", "construction company website", "general contractor website design", "roofing website design Houston", "restoration company website design"],
    },
  },
];

export function getLandingPage(path: string) {
  return landingPages.find((p) => p.path === path);
}

/** Footer "Houston" column, in display order */
export const houstonLinks = landingPages.filter((p) => p.kind === "houston").map((p) => ({ label: p.name, href: p.path }));
