import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SEOHead } from "@/components/SEOHead";
import { Container, Eyebrow, SectionHeader, reveal, revealDelay } from "@/components/site/primitives";
import { CountUp } from "@/components/site/motion";
import { services } from "@/lib/services-catalog";
import { industries } from "@/lib/industries";
import { siteConfig } from "@/lib/seo-config";
import { generatePersonSchemas, generateBreadcrumbSchema, generateWebPageSchema } from "@/lib/schema-generators";
import { organizationSchema } from "@/lib/site-schema";
import { CardinalMark } from "@/components/site/CardinalMark";
import { founder as founderStory, FOUNDER_PATH } from "@/lib/founder-story";

const values = [
  { title: "Integrity first", description: "We recommend what's right for your business — even when it's the smaller engagement." },
  { title: "Precision", description: "Every solution is engineered to solve your specific problem, not adapted from a template." },
  { title: "Pragmatic innovation", description: "We adopt new technology when it creates a real advantage for you, not for its own sake." },
  { title: "Partnership", description: "We act as an extension of your team and measure our success by yours." },
];

const milestones = [
  { year: "2020", title: "Founded in Houston", description: "Cardinal Consulting is established to bring enterprise-grade digital capability to growing organizations." },
  { year: "2021", title: "First major clients", description: "Healthcare practices, law firms, and real estate groups engage Cardinal to drive measurable digital results." },
  { year: "2022", title: "National expansion", description: "Operations expand coast-to-coast across healthcare, finance, and technology." },
  { year: "2023", title: "500+ projects delivered", description: "The team crosses 500 projects for clients in Houston and nationwide." },
  { year: "2024", title: "AI practice launched", description: "A dedicated AI and automation practice helps clients apply intelligent automation to operations." },
  { year: "2025", title: "International reach", description: "Clients now span North America, Europe, and Asia Pacific." },
  { year: "2026", title: "750+ projects delivered", description: "Cardinal passes 750 websites, apps, and growth programs delivered for clients in Houston and nationwide." },
];

const stats = [
  { value: "750+", label: "Projects delivered" },
  { value: "200+", label: "Clients served" },
  { value: "99.9%", label: "Client retention" },
  { value: "4.9★", label: "Average rating" },
];

const standards = [
  { title: "HIPAA-ready development", description: "Architecture and processes for organizations handling protected health information." },
  { title: "WCAG 2.1 AA accessibility", description: "Experiences designed to be usable by everyone, including people using assistive technology." },
  { title: "OWASP security practices", description: "Secure coding, encryption in transit and at rest, and hardened infrastructure by default." },
];

/** Who writes our content, how it's made and why: linked from every article's author box. */
const contentStandards = [
  {
    title: "Who writes it",
    body: "Articles are published under Hunain Qureshi's name. He chooses every topic from questions clients actually ask, and approves each article before it goes live.",
  },
  {
    title: "How we use AI",
    body: "We use AI tools to help research, outline and draft some articles, the same way we use them in client work. A person edits every draft, checks its facts against the cited sources and signs off before it's published.",
  },
  {
    title: "Sources and prices",
    body: "Every statistic links to its source, listed at the end of the article. Prices quoted in articles come from our published pricing, so they match what you'd pay.",
  },
  {
    title: "Nothing invented",
    body: "We don't publish made-up clients, results, reviews or credentials. Case studies describe real projects, and regulated topics like legal ethics and health privacy stay general and point you to your own advisors.",
  },
  {
    title: "Honest dates",
    body: "Each article shows when it was published and, if it changed in a meaningful way, when it was last updated. We don't change dates to make old pages look new.",
  },
  {
    title: "Why we publish",
    body: "To answer the questions Houston businesses ask us before they hire anyone, so you can make a good decision whether or not you work with us.",
  },
];

export default function About() {
  const founder = siteConfig.team[0];
  const schemas = [
    organizationSchema(),
    ...generatePersonSchemas(),
    generateWebPageSchema({
      type: "AboutPage",
      name: "About Cardinal Consulting",
      description: "Cardinal Consulting is a Houston-headquartered digital firm founded by Hunain Qureshi, delivering websites, apps, brands, and growth marketing.",
      url: `${siteConfig.url}/about`,
      mainEntity: { "@id": `${siteConfig.url}#organization` },
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: siteConfig.url },
      { name: "About", url: `${siteConfig.url}/about` },
    ]),
  ];

  return (
    <>
      <SEOHead
        title="About Us — Houston Web & Digital Agency"
        description="Meet Cardinal Consulting, a Houston web design, app development and digital growth firm founded in 2020 by Hunain Qureshi. One senior team, start to finish."
        url={`${siteConfig.url}/about`}
        schemas={schemas}
        keywords={["about cardinal consulting", "Houston web design agency", "Houston app development company", "Hunain Qureshi Cardinal Consulting", "Houston digital agency", "web design company Houston Texas"]}
      />

      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-[72px]">
          {/* Hero */}
          <section className="border-b border-border bg-secondary">
            <Container className="pb-14 pt-10 lg:pb-24 lg:pt-12">
              <Breadcrumbs items={[{ label: "About" }]} />
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-4xl">
                <Eyebrow className="mb-6">About us</Eyebrow>
                <h1 className="font-display text-4xl leading-[1.05] text-foreground md:text-5xl lg:text-6xl">
                  Engineers, designers, and strategists building what's next for our clients
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary md:text-xl">
                  Cardinal Consulting is a Houston-headquartered digital firm. We help organizations build better products, earn more trust, and grow — with one senior team accountable for results.
                </p>
                <Link to={FOUNDER_PATH} className="group mt-8 inline-flex items-center gap-3 border border-border bg-background py-2 pl-2 pr-5 transition-colors hover:border-primary">
                  {founderStory.photo && <img src={founderStory.photo} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />}
                  <span className="text-sm font-semibold text-foreground">Meet our founder, Hunain Qureshi</span>
                  <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            </Container>
          </section>

          {/* Stats */}
          <section className="bg-ink text-ink-foreground">
            <Container className="grid grid-cols-2 gap-y-10 py-14 md:grid-cols-4">
              {stats.map((s, i) => (
                <div key={s.label} className={i > 0 ? "md:border-l md:border-white/10 md:pl-8" : ""}>
                  <div className="font-display text-4xl font-semibold lg:text-5xl"><CountUp value={s.value} /></div>
                  <div className="mt-2 text-sm text-ink-muted">{s.label}</div>
                </div>
              ))}
            </Container>
          </section>

          {/* Founder story callout */}
          <section className="border-b border-border" aria-label="Our founder">
            <Container className="py-10 lg:py-12">
              <Link to={FOUNDER_PATH} className="group flex flex-col gap-6 sm:flex-row sm:items-center">
                {founderStory.photo && (
                  <img src={founderStory.photo} alt="" width={96} height={96} loading="lazy" className="h-20 w-20 shrink-0 rounded-full object-cover ring-4 ring-primary/15 transition-shadow group-hover:ring-primary/40 lg:h-24 lg:w-24" />
                )}
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Our founder</p>
                  <p className="mt-2 font-display text-2xl leading-snug text-foreground md:text-3xl">Hunain Qureshi builds systems for businesses: applications, virtualized infrastructure and graphic design.</p>
                </div>
                <span className="inline-flex h-12 shrink-0 items-center gap-2 self-start bg-ink px-6 font-semibold text-ink-foreground transition-colors group-hover:bg-primary sm:self-auto">
                  Meet Hunain <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </Container>
          </section>

          {/* Story + founder */}
          <section className="py-16 lg:py-24">
            <Container className="grid gap-16 lg:grid-cols-[1.4fr_1fr]">
              <motion.div {...reveal}>
                <Eyebrow className="mb-5">Our story</Eyebrow>
                <h2 className="font-display text-3xl leading-tight text-foreground md:text-4xl">Built to give growing organizations an unfair advantage</h2>
                <div className="mt-8 space-y-5 text-lg leading-relaxed text-text-secondary">
                  <p>
                    Hunain Qureshi founded Cardinal Consulting in 2020 with a clear mission: give organizations the same caliber of digital strategy and engineering that the largest companies rely on. What began as a boutique consultancy has delivered more than 750 websites, apps, and growth programs.
                  </p>
                  <p>
                    Today we partner with organizations in healthcare, legal, financial services, technology, and construction — industries where security, compliance, and trust aren't optional. Every engagement is measured against business outcomes: leads, revenue, efficiency, and customer experience.
                  </p>
                  <p>
                    Whether you need a single high-performing website or a multi-year digital program, you work directly with senior people who own the result.
                  </p>
                </div>
              </motion.div>
              <motion.aside {...reveal} className="self-start border border-border p-8 lg:p-10" aria-label="Founder">
                {founderStory.photo && (
                  <Link to={FOUNDER_PATH} className="group mb-8 block overflow-hidden bg-ink">
                    <img
                      src={founderStory.photo}
                      alt={`${founderStory.name}, ${founderStory.role}`}
                      loading="lazy"
                      decoding="async"
                      width={1200}
                      height={1200}
                      className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                )}
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Leadership</p>
                <h3 className="mt-4 font-display text-2xl text-foreground">{founder.name}</h3>
                <p className="text-muted-foreground">{founder.role}</p>
                <p className="mt-5 leading-relaxed text-text-secondary">{founderStory.shortBio}</p>
                <Link to={FOUNDER_PATH} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                  Meet Hunain <ArrowRight className="h-4 w-4" />
                </Link>
                <ul className="mt-6 space-y-2 border-t border-border pt-6">
                  {founder.credentials.map((c) => (
                    <li key={c} className="text-sm text-text-secondary">{c}</li>
                  ))}
                </ul>
              </motion.aside>
            </Container>
          </section>

          {/* At a glance — clear, consistent facts for people and AI assistants */}
          <section className="border-t border-border py-16 lg:py-20" aria-labelledby="at-a-glance">
            <Container className="grid gap-12 lg:grid-cols-[1fr_2fr]">
              <motion.div {...reveal}>
                <Eyebrow className="mb-5">Company facts</Eyebrow>
                <h2 id="at-a-glance" className="font-display text-3xl leading-tight text-foreground md:text-4xl">Cardinal Consulting at a glance</h2>
              </motion.div>
              <dl className="grid border-t border-border sm:grid-cols-2">
                {[
                  ["Company", "Cardinal Consulting LLC"],
                  ["Founded", "2020, in Houston, Texas"],
                  ["Founder & CEO", founder.name],
                  ["Headquarters", "2100 West Loop S Fwy, Houston, TX 77027"],
                  ["Service area", "Houston and the greater Houston area in person; clients across the United States remotely"],
                  ["Contact", "(281) 901-7016 · Hunain@visitcardinal.com"],
                  ["Services", services.map((s) => s.name).join(", ")],
                  ["Industries", industries.map((i) => i.name).join(", ")],
                ].map(([k, v]) => (
                  <div key={k} className="border-b border-border py-5 sm:pr-8">
                    <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">{k}</dt>
                    <dd className="mt-2 leading-relaxed text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
            </Container>
          </section>

          {/* Values */}
          <section className="border-t border-border bg-secondary py-16 lg:py-24">
            <Container>
              <SectionHeader eyebrow="Our values" title="The principles behind every engagement" />
              <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
                {values.map((v, i) => (
                  <motion.div key={v.title} {...revealDelay(i)} className="border-t-2 border-foreground pt-6">
                    <h3 className="text-xl font-semibold text-foreground">{v.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{v.description}</p>
                  </motion.div>
                ))}
              </div>
            </Container>
          </section>

          {/* Timeline */}
          <section className="relative isolate overflow-hidden border-t border-border py-16 lg:py-24">
            <CardinalMark />
            <Container>
              <SectionHeader eyebrow="Our journey" title="Milestones" />
              <ol className="border-t border-border">
                {milestones.map((m, i) => (
                  <motion.li key={m.year} {...revealDelay(i)} className="grid gap-2 border-b border-border py-8 md:grid-cols-[160px_1fr_2fr] md:gap-8">
                    <span className="font-display text-2xl font-semibold text-primary">{m.year}</span>
                    <h3 className="text-xl font-semibold text-foreground">{m.title}</h3>
                    <p className="leading-relaxed text-muted-foreground">{m.description}</p>
                  </motion.li>
                ))}
              </ol>
            </Container>
          </section>

          {/* Standards */}
          <section className="border-t border-border bg-secondary py-16 lg:py-24">
            <Container>
              <SectionHeader eyebrow="Standards" title="Standards we build to" />
              <div className="grid gap-10 md:grid-cols-3">
                {standards.map((s, i) => (
                  <motion.div key={s.title} {...revealDelay(i)} className="border-t border-border pt-6">
                    <h3 className="text-xl font-semibold text-foreground">{s.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{s.description}</p>
                  </motion.div>
                ))}
              </div>
            </Container>
          </section>

          {/* How we create content: Google's "Who, How and Why" (creating helpful content), incl. AI disclosure */}
          <section id="how-we-work" className="scroll-mt-24 border-t border-border py-16 lg:py-24" aria-labelledby="how-we-work-title">
            <Container className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Editorial standards</p>
                <h2 id="how-we-work-title" className="mt-3 font-display text-3xl leading-tight text-foreground md:text-4xl">How we create our content, and how we use AI</h2>
              </div>
              <dl className="grid gap-8 sm:grid-cols-2">
                {contentStandards.map((s) => (
                  <div key={s.title} className="border-t border-border pt-5">
                    <dt className="font-semibold text-foreground">{s.title}</dt>
                    <dd className="mt-2 leading-relaxed text-muted-foreground">{s.body}</dd>
                  </div>
                ))}
              </dl>
            </Container>
          </section>

          {/* Next steps */}
          <section className="border-t border-border py-14">
            <Container className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl text-foreground">See what we've built</h2>
                <p className="mt-3 text-muted-foreground">Explore client work across healthcare, finance, legal, construction, and technology.</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <Link to="/portfolio" className="inline-flex h-12 items-center gap-2 bg-ink px-6 font-semibold text-ink-foreground transition-colors hover:bg-primary">
                  View our work <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/careers" className="inline-flex h-12 items-center gap-2 border border-foreground px-6 font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background">
                  Careers
                </Link>
              </div>
            </Container>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
