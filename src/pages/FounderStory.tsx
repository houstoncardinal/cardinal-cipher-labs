import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container, Eyebrow, reveal, revealDelay } from "@/components/site/primitives";
import { siteConfig } from "@/lib/seo-config";
import { disciplines, founder, FOUNDER_PATH, principles } from "@/lib/founder-story";
import { getCaseStudies } from "@/lib/case-studies";

const EASE = [0.16, 1, 0.3, 1] as const;
const WORK = getCaseStudies(["cwx", "axiomio", "hda-studio"]);

/** Hunain Qureshi's professional profile: what he builds and how. */
export default function FounderStory() {
  const url = `${siteConfig.url}${FOUNDER_PATH}`;

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.url}#person-hunain-qureshi`,
    name: founder.name,
    url,
    jobTitle: "Founder & CEO",
    description: founder.shortBio,
    worksFor: { "@id": `${siteConfig.url}#organization` },
    homeLocation: { "@type": "City", name: "Houston", containedInPlace: { "@type": "State", name: "Texas" } },
    knowsAbout: ["Systems design", "Application development", "Web development", "Mobile app development", "Virtualization", "Cloud infrastructure", "Graphic design", "Brand identity design", "UX/UI design"],
    ...(founder.photo ? { image: `${siteConfig.url}${founder.photo}` } : {}),
    sameAs: [founder.linkedin],
  };
  const schemas = [
    { "@context": "https://schema.org", "@type": "ProfilePage", "@id": `${url}#webpage`, url, name: `${founder.name}, Founder of Cardinal Consulting`, mainEntity: { "@id": person["@id"] }, about: { "@id": person["@id"] } },
    person,
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "About", item: `${siteConfig.url}/about` },
        { "@type": "ListItem", position: 3, name: founder.name, item: url },
      ],
    },
  ];

  return (
    <>
      <SEOHead
        title="Hunain Qureshi, Founder of Cardinal Consulting"
        description="Hunain Qureshi, founder of Cardinal Consulting in Houston, builds systems for businesses: custom applications, virtualized infrastructure and graphic design."
        url={url}
        image={founder.photo ? `${siteConfig.url}${founder.photo}` : undefined}
        keywords={["Hunain Qureshi", "Hunain Qureshi Cardinal Consulting", "Cardinal Consulting founder", "Houston systems developer", "Houston app developer"]}
        schemas={schemas}
      />
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          {/* ── Profile ─────────────────────────────────────────────────── */}
          <section className="relative isolate overflow-hidden border-b border-border pt-[72px]">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(hsl(var(--border))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border))_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_80%_40%,#000_10%,transparent_60%)]"
            />
            <Container className="grid items-center gap-12 py-14 md:grid-cols-[1fr_auto] md:gap-16 lg:py-24">
              <div className="max-w-2xl">
                <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
                  <Link to="/" className="hover:text-foreground">Home</Link>
                  <span className="mx-1.5">/</span>
                  <Link to="/about" className="hover:text-foreground">About</Link>
                  <span className="mx-1.5">/</span>
                  <span className="text-foreground">{founder.name}</span>
                </nav>
                {/* Phones: a small headshot here instead of the framed portrait */}
                {founder.photo && (
                  <div className="mb-6 flex items-center gap-4 md:hidden">
                    <img src={founder.photo} alt={`${founder.name}, ${founder.role}`} width={1200} height={1200} className="h-16 w-16 object-cover object-[50%_20%] ring-1 ring-border ring-offset-2 ring-offset-background" />
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5 text-primary" /> Houston, Texas</span>
                  </div>
                )}
                <Eyebrow className="mb-5">Founder & CEO, Cardinal Consulting</Eyebrow>
                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                  className="font-display text-5xl leading-[1.02] tracking-tight text-foreground md:text-6xl"
                >
                  {founder.name}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.8, ease: EASE }}
                  className="mt-6 text-xl leading-relaxed text-text-secondary md:text-[1.4rem] md:leading-[1.55]"
                >
                  {founder.headline}
                </motion.p>
                <motion.dl
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.8 }}
                  className="mt-10 grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
                >
                  {founder.facts.map((f) => (
                    <div key={f.label} className="py-4 sm:px-5 sm:first:pl-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{f.label}</dt>
                      <dd className="mt-1 font-medium text-foreground">{f.value}</dd>
                    </div>
                  ))}
                </motion.dl>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link to="/contact" className="inline-flex h-12 items-center gap-2 bg-ink px-6 font-semibold text-ink-foreground transition-colors hover:bg-primary">
                    Work with Hunain <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/portfolio" className="inline-flex h-12 items-center gap-2 border border-border px-6 font-semibold text-foreground transition-colors hover:border-foreground">
                    See the work
                  </Link>
                  <a href={founder.linkedin} target="_blank" rel="me noopener noreferrer" className="inline-flex h-12 items-center gap-2 border border-border px-6 font-semibold text-foreground transition-colors hover:border-foreground">
                    LinkedIn
                  </a>
                </div>
              </div>

              {/* Portrait: compact, framed, offset accent */}
              {founder.photo && (
                <motion.figure
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.9, ease: EASE }}
                  className="hidden w-60 md:block lg:w-72"
                >
                  <div className="relative">
                    <span aria-hidden className="absolute -bottom-3 -right-3 h-full w-full border border-primary/40" />
                    <img
                      src={founder.photo}
                      alt={`${founder.name}, ${founder.role}`}
                      width={1200}
                      height={1200}
                      loading="eager"
                      decoding="async"
                      className="relative aspect-[4/5] w-full bg-secondary object-cover object-[50%_20%]"
                    />
                  </div>
                  <figcaption className="mt-6 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary" /> Houston, Texas
                  </figcaption>
                </motion.figure>
              )}
            </Container>
          </section>

          {/* ── What he builds: three disciplines, one system ──────────── */}
          <section className="bg-secondary py-16 lg:py-24" aria-labelledby="disciplines">
            <Container>
              <motion.div {...reveal} className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-16">
                <div>
                  <Eyebrow className="mb-5">What he builds</Eyebrow>
                  <h2 id="disciplines" className="font-display text-3xl leading-tight text-foreground md:text-5xl">Four disciplines, one system</h2>
                </div>
                <p className="text-lg leading-relaxed text-text-secondary">
                  Most businesses hire separate vendors for the website, the apps, the servers and the brand, then spend months making the pieces fit. Hunain designs and builds them as one system from the start.
                </p>
              </motion.div>

              <div className="relative mt-14">
                {/* The connection between the three: drawn behind the icons on wide screens */}
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 1.2, ease: EASE }}
                  className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px origin-left bg-primary/40 xl:block"
                />
                <ol className="grid gap-x-5 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
                  {disciplines.map((d, i) => (
                    <motion.li key={d.title} {...revealDelay(i)} className="flex">
                      <div className="flex w-full flex-col">
                        <span className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center bg-ink text-ink-foreground ring-8 ring-secondary">
                          <d.icon className="h-6 w-6" />
                        </span>
                        <div className="-mt-7 flex flex-1 flex-col border border-border bg-background px-7 pb-7 pt-12">
                          <h3 className="text-center font-display text-2xl font-semibold text-foreground">{d.title}</h3>
                          <p className="mt-3 leading-relaxed text-text-secondary">{d.body}</p>
                          <ul className="mt-6 space-y-2 border-t border-border pt-5 text-sm text-foreground">
                            {d.covers.map((c) => (
                              <li key={c} className="flex items-center gap-2.5">
                                <span aria-hidden className="h-1.5 w-1.5 bg-primary" /> {c}
                              </li>
                            ))}
                          </ul>
                          <Link to={d.href} className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-primary hover:underline">
                            {d.cta} <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </div>
            </Container>
          </section>

          {/* ── How he works ───────────────────────────────────────────── */}
          <section className="py-16 lg:py-24" aria-labelledby="approach">
            <Container className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
              <motion.div {...reveal}>
                <Eyebrow className="mb-5">How he works</Eyebrow>
                <h2 id="approach" className="font-display text-3xl leading-tight text-foreground md:text-5xl">A clear plan, then a system that holds up</h2>
                <figure className="mt-10 border-l-2 border-primary pl-6">
                  <blockquote className="font-display text-2xl leading-snug text-foreground">“{founder.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm text-muted-foreground">{founder.name}</figcaption>
                </figure>
              </motion.div>
              <ol className="divide-y divide-border border-y border-border">
                {principles.map((p, i) => (
                  <motion.li key={p.title} {...revealDelay(i)} className="grid gap-2 py-7 sm:grid-cols-[3rem_1fr]">
                    <span className="font-display text-sm font-semibold tabular-nums text-primary">0{i + 1}</span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-foreground">{p.title}</h3>
                      <p className="mt-2 leading-relaxed text-text-secondary">{p.body}</p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </Container>
          </section>

          {/* ── Selected work ──────────────────────────────────────────── */}
          <section className="border-t border-border py-16 lg:py-24" aria-labelledby="work">
            <Container>
              <motion.div {...reveal} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <Eyebrow className="mb-5">Selected work</Eyebrow>
                  <h2 id="work" className="font-display text-3xl leading-tight text-foreground md:text-5xl">Recent builds</h2>
                </div>
                <Link to="/portfolio" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                  All projects <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <div className="mt-12 grid gap-8 md:grid-cols-3">
                {WORK.map((c, i) => (
                  <motion.div key={c.slug} {...revealDelay(i)}>
                    <Link to={c.detail ? `/portfolio/${c.slug}` : "/portfolio"} className="group block">
                      <div className="overflow-hidden border border-border bg-secondary">
                        <img src={c.image} alt={`${c.client} website by Cardinal Consulting`} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                      </div>
                      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{c.industry}</p>
                      <h3 className="mt-1.5 flex items-center gap-1.5 font-display text-xl font-semibold text-foreground group-hover:text-primary">
                        {c.client} <ArrowUpRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                      </h3>
                      <p className="mt-2 text-sm text-text-secondary">{c.tags.join(" · ")}</p>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </Container>
          </section>

          {/* ── CTA ────────────────────────────────────────────────────── */}
          <section className="ink-island bg-ink py-16 text-ink-foreground lg:py-20">
            <Container className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl leading-tight md:text-4xl">Have a system to build?</h2>
                <p className="mt-4 text-lg text-ink-muted">Tell us what your business needs to run better. You'll get a reply within 24 hours and a fixed-price plan in writing.</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link to="/contact" className="inline-flex h-12 items-center gap-2 bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-white hover:text-ink">
                  Start a project <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/about" className="inline-flex h-12 items-center gap-2 border border-white/25 px-6 font-semibold transition-colors hover:border-white">
                  About Cardinal
                </Link>
              </div>
            </Container>
          </section>
        </main>
        <Footer showCta={false} />
      </div>
    </>
  );
}
