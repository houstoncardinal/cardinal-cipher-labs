// /print — the print shop: design online (or upload artwork) and order business cards, flyers,
// posters, apparel and more, printed by our production partner and shipped across the US.
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, MousePointerClick, Package, Palette, ShieldCheck, Truck, Upload } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SEOHead } from "@/components/SEOHead";
import { Container, Eyebrow, reveal, revealDelay } from "@/components/site/primitives";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductArt } from "@/components/print/mockups";
import { siteConfig } from "@/lib/seo-config";
import { generateBreadcrumbSchema, generateWebPageSchema } from "@/lib/schema-generators";
import { GROUPS, fromLabel, printProducts } from "@/lib/print/catalog";
import { useShopConfig } from "@/lib/print/api";
import { useCart } from "@/lib/print/cart";

export const PRINT_FAQS = [
  {
    q: "Can I upload my own design?",
    a: "Yes. In the designer you can upload a logo, photo or finished artwork and place it, or fill the whole piece with it. For cards, flyers and posters you can also attach a print-ready PDF.",
  },
  {
    q: "What file should I upload?",
    a: "PNG or JPG images at 300 dpi at their printed size, or a PDF with 4 mm (about 1/8 in) bleed on every side. The designer warns you if an image is too small to print sharply or text is too close to the edge.",
  },
  {
    q: "Does someone check my order before it prints?",
    a: "Yes. Every order is reviewed by our team before it goes to production. If something looks off (a low-resolution image, text in the trim area), we contact you before printing.",
  },
  {
    q: "How long does delivery take?",
    a: "Most orders are produced in 2–4 business days and arrive in about 1–2 weeks with standard shipping. Express shipping is offered at checkout with the exact delivery estimate for your address.",
  },
  {
    q: "Where do you ship?",
    a: "Anywhere in the United States. Orders are printed at production facilities in the US and shipped straight to your address.",
  },
  {
    q: "Is there a minimum order?",
    a: "No. Apparel, mugs and wall art start at one piece. Business cards, postcards and greeting cards start at 10, and flyers at one copy.",
  },
  {
    q: "Can you design it for me?",
    a: "Yes. Our graphic design team designs flyers, cards, apparel and more, priced per piece. Send us the brief and we'll set up print-ready files for you.",
  },
];

export default function PrintShop() {
  const { data: config } = useShopConfig();
  const { count } = useCart();
  const visible = printProducts.filter((p) => !config?.disabled.includes(p.slug));
  const url = `${siteConfig.url}/print`;
  const schemas = [
    generateWebPageSchema({ name: "Print shop", description: "Design and order custom business cards, flyers, posters, apparel and more online.", url, type: "CollectionPage" }),
    generateBreadcrumbSchema([
      { name: "Home", url: siteConfig.url },
      { name: "Print shop", url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: printProducts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteConfig.url}${p.path}`, name: p.name })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: PRINT_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <SEOHead
        title="Print Shop: Custom Business Cards, Flyers & Apparel"
        description="Design custom business cards, flyers, postcards, posters, T-shirts, hoodies and mugs online or upload your artwork. Every order is checked by our team, then printed and shipped."
        url={url}
        schemas={schemas}
        keywords={["custom business cards", "flyer printing", "custom t-shirts", "poster printing", "print shop online", "custom mugs"]}
      />
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-[72px]">
          {/* Hero */}
          <section className="relative overflow-hidden border-b border-border bg-secondary">
            <Container className="grid gap-10 pb-14 pt-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pb-20 lg:pt-12">
              <div>
                <Breadcrumbs items={[{ label: "Print shop" }]} />
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                  <Eyebrow className="mb-6">Print shop</Eyebrow>
                  <h1 className="font-display text-4xl leading-[1.04] text-foreground md:text-5xl lg:text-6xl">Design it here. We print it and ship it to you.</h1>
                  <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary">
                    Business cards, flyers, posters, apparel and merch. Start from a template, upload your own artwork, see live prices, and order in minutes.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href="#products" className="inline-flex h-12 items-center gap-2 bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                      Browse products <ArrowRight className="h-4 w-4" aria-hidden />
                    </a>
                    <Link to="/print/business-cards/design" className="inline-flex h-12 items-center gap-2 border border-foreground/20 bg-background px-6 font-semibold text-foreground hover:border-foreground/50">
                      Design business cards
                    </Link>
                    {count > 0 && (
                      <Link to="/print/cart" className="inline-flex h-12 items-center gap-2 px-2 font-semibold text-primary hover:underline">
                        Your cart ({count})
                      </Link>
                    )}
                  </div>
                  <ul className="mt-8 grid max-w-xl gap-x-6 gap-y-2 text-sm text-text-secondary sm:grid-cols-2">
                    {["Live prices, no minimums", "Checked by a person before printing", "Upload your artwork or use a template", "Shipped anywhere in the US"].map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden /> {t}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="grid grid-cols-2 gap-3">
                {["business-cards", "t-shirts", "posters", "mugs"].map((slug, i) => (
                  <Link key={slug} to={`/print/${slug}`} className={i % 2 ? "translate-y-6" : ""}>
                    <div className="overflow-hidden rounded-2xl border border-border shadow-sm transition-transform hover:-translate-y-1">
                      <ProductArt slug={slug} />
                    </div>
                  </Link>
                ))}
              </motion.div>
            </Container>
          </section>

          {/* How it works */}
          <section className="border-b border-border py-14 lg:py-20">
            <Container>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { icon: MousePointerClick, title: "Pick a product", body: "Choose the size, paper, finish or garment color. Prices update live." },
                  { icon: Palette, title: "Design or upload", body: "Start from a template or upload your logo, photo or print-ready PDF." },
                  { icon: ShieldCheck, title: "We check every file", body: "Our team reviews your order before it prints and reaches out if anything looks off." },
                  { icon: Truck, title: "Printed & shipped", body: "Produced in the US and delivered to your door, with tracking." },
                ].map((s, i) => (
                  <motion.div key={s.title} {...revealDelay(i)}>
                    <s.icon className="h-7 w-7 text-primary" strokeWidth={1.5} aria-hidden />
                    <p className="mt-4 font-display text-sm font-semibold text-primary">Step {i + 1}</p>
                    <h2 className="mt-1 text-xl font-semibold text-foreground">{s.title}</h2>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
                  </motion.div>
                ))}
              </div>
            </Container>
          </section>

          {/* Products */}
          <section id="products" className="scroll-mt-24 py-14 lg:py-24">
            <Container className="space-y-16">
              {GROUPS.map((g) => {
                const items = visible.filter((p) => p.group === g.id);
                if (!items.length) return null;
                return (
                  <div key={g.id}>
                    <motion.div {...reveal} className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
                      <div>
                        <h2 className="font-display text-3xl text-foreground md:text-4xl">{g.label}</h2>
                        <p className="mt-2 text-muted-foreground">{g.blurb}</p>
                      </div>
                    </motion.div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((p, i) => (
                        <motion.article key={p.slug} {...revealDelay(i)} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg">
                          <Link to={p.path} className="block overflow-hidden" tabIndex={-1} aria-hidden>
                            <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                              <ProductArt slug={p.slug} />
                            </div>
                          </Link>
                          <div className="flex flex-1 flex-col p-5">
                            <h3 className="text-lg font-semibold text-foreground">
                              <Link to={p.path} className="hover:text-primary">
                                {p.name}
                              </Link>
                            </h3>
                            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{p.tagline}</p>
                            <p className="mt-4 text-sm font-semibold text-foreground">{fromLabel(p)}</p>
                            <div className="mt-4 flex gap-2">
                              <Link to={`${p.path}/design`} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                                Design now
                              </Link>
                              <Link to={p.path} className="inline-flex h-10 items-center justify-center border border-border px-4 text-sm font-semibold hover:bg-muted">
                                Details
                              </Link>
                            </div>
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  </div>
                );
              })}
            </Container>
          </section>

          {/* Design help */}
          <section className="border-y border-border bg-ink py-14 text-ink-foreground lg:py-20">
            <Container className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <h2 className="font-display text-3xl md:text-4xl">Rather have a designer make it?</h2>
                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-foreground/80">
                  Our graphic design team creates flyers, business cards, apparel graphics and more, priced per piece. We hand you print-ready files, or set up the order here for you.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link to="/services/graphic-design" className="inline-flex h-12 items-center gap-2 bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">
                  Graphic design services <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link to="/contact?service=graphic-design" className="inline-flex h-12 items-center gap-2 border border-ink-foreground/30 px-6 font-semibold hover:border-ink-foreground/70">
                  Ask a question
                </Link>
              </div>
            </Container>
          </section>

          {/* Files + FAQ */}
          <section className="py-14 lg:py-24">
            <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <h2 className="font-display text-3xl text-foreground md:text-4xl">Questions, answered</h2>
                <div className="mt-8 space-y-5 text-sm text-muted-foreground">
                  <p className="flex gap-3">
                    <Upload className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden /> Files: PNG/JPG at 300 dpi, or PDF with 4 mm (1/8 in) bleed.
                  </p>
                  <p className="flex gap-3">
                    <Package className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden /> Shipping is calculated at checkout for your exact address, with standard and express options.
                  </p>
                </div>
              </div>
              <Accordion type="single" collapsible className="border-t border-border">
                {PRINT_FAQS.map((f, i) => (
                  <AccordionItem key={f.q} value={`f${i}`}>
                    <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-base leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Container>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
