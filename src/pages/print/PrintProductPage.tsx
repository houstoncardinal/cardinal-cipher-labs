// /print/:slug — one print product: what it is, options, live prices, specs and a way into the
// designer with the chosen options. Pre-rendered for search; live prices load after mount.
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Palette, ShieldCheck, Truck, Upload } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductArt } from "@/components/print/mockups";
import { siteConfig } from "@/lib/seo-config";
import { generateBreadcrumbSchema } from "@/lib/schema-generators";
import { closestSelection, fromLabel, fromPrice, getPrintProduct, isAvailable, money, printProducts, variantKey, type PrintProduct, type Selection } from "@/lib/print/catalog";
import { usePrice, useShopConfig, useVariants } from "@/lib/print/api";
import { cn } from "@/lib/utils";
import NotFound from "../NotFound";
import { PRINT_FAQS } from "./PrintShop";

export default function PrintProductPage() {
  const { slug } = useParams();
  const product = getPrintProduct(slug);
  if (!product) return <NotFound />;
  return <ProductView key={product.slug} product={product} />;
}

function ProductView({ product }: { product: PrintProduct }) {
  const variants = useVariants(product.slug);
  const { data: config } = useShopConfig();
  const disabled = config?.disabled.includes(product.slug);
  const [selection, setSelection] = useState<Selection>(product.defaults);
  const valid = useMemo(() => {
    if (!variants.data) return null;
    return variants.data[variantKey(product, selection)] ? selection : closestSelection(product, variants.data, selection);
  }, [product, selection, variants.data]);
  const price = usePrice(product.slug, valid);
  const url = `${siteConfig.url}${product.path}`;
  const from = fromPrice(product);
  const designHref = `${product.path}/design${valid ? `?${new URLSearchParams(valid).toString()}` : ""}`;

  const faqs = [
    { q: `What sizes and options are available for ${product.name.toLowerCase()}?`, a: product.options.map((o) => `${o.label}: ${o.values.map((v) => v.label).join(", ")}.`).join(" ") },
    ...PRINT_FAQS.slice(0, 5),
  ];
  const schemas = [
    generateBreadcrumbSchema([
      { name: "Home", url: siteConfig.url },
      { name: "Print shop", url: `${siteConfig.url}/print` },
      { name: product.name, url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: `Custom ${product.name}`,
      description: product.seoDescription,
      url,
      brand: { "@type": "Brand", name: siteConfig.name },
      ...(from
        ? {
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "USD",
              lowPrice: from.price.toFixed(2),
              availability: "https://schema.org/InStock",
              url,
              seller: { "@id": `${siteConfig.url}#organization` },
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
  const related = printProducts.filter((p) => p.slug !== product.slug && (p.group === product.group || p.group === "cards")).slice(0, 3);

  return (
    <>
      <SEOHead title={product.seoTitle} description={product.seoDescription} url={url} schemas={schemas} keywords={[`custom ${product.name.toLowerCase()}`, `${product.name.toLowerCase()} printing`, "print online"]} />
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-[72px]">
          <section className="border-b border-border">
            <Container className="pb-14 pt-10 lg:pb-20 lg:pt-12">
              <Breadcrumbs items={[{ label: "Print shop", href: "/print" }, { label: product.name }]} />
              <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="lg:sticky lg:top-24 lg:self-start">
                  <div className="overflow-hidden rounded-3xl border border-border">
                    <ProductArt slug={product.slug} />
                  </div>
                  <ul className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-muted-foreground">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /> {h}
                      </li>
                    ))}
                  </ul>
                </motion.div>

                <div>
                  <h1 className="font-display text-4xl leading-tight text-foreground md:text-5xl">Custom {product.name.toLowerCase()}</h1>
                  <p className="mt-4 text-lg leading-relaxed text-text-secondary">{product.description}</p>
                  <p className="mt-5 text-base font-semibold text-foreground">{fromLabel(product)}</p>

                  {disabled ? (
                    <p className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">This product isn't available to order right now. Please check back soon or contact us.</p>
                  ) : (
                    <div className="mt-8 space-y-5 rounded-2xl border border-border p-5 sm:p-6">
                      {product.options.map((o) => {
                        const swatches = o.values.some((v) => v.swatch);
                        return (
                          <fieldset key={o.key}>
                            <legend className="mb-2 flex w-full justify-between text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                              {o.label}
                              {swatches && <span className="font-medium normal-case tracking-normal text-foreground">{o.values.find((v) => v.id === (valid ?? selection)[o.key])?.label}</span>}
                            </legend>
                            <div className="flex flex-wrap gap-2">
                              {o.values.map((v) => {
                                const on = (valid ?? selection)[o.key] === v.id;
                                const ok = !variants.data || isAvailable(product, variants.data, valid ?? selection, o.key, v.id);
                                return swatches ? (
                                  <button
                                    key={v.id}
                                    type="button"
                                    title={v.label}
                                    aria-label={v.label}
                                    aria-pressed={on}
                                    onClick={() => setSelection({ ...(valid ?? selection), [o.key]: v.id })}
                                    className={cn("h-8 w-8 rounded-full border border-black/15", on && "ring-2 ring-primary ring-offset-2", !ok && "opacity-40")}
                                    style={{ background: v.swatch }}
                                  />
                                ) : (
                                  <button
                                    key={v.id}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setSelection({ ...(valid ?? selection), [o.key]: v.id })}
                                    className={cn(
                                      "rounded-md border px-3 py-1.5 text-sm transition-colors",
                                      on ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40",
                                      !ok && !on && "border-dashed text-muted-foreground",
                                    )}
                                  >
                                    {v.label}
                                  </button>
                                );
                              })}
                            </div>
                          </fieldset>
                        );
                      })}

                      <div className="border-t border-border pt-5">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Price</p>
                        {price.isLoading || !valid ? (
                          <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Getting live prices…
                          </p>
                        ) : price.data?.pricing === "unit" ? (
                          <p className="text-2xl font-semibold tabular-nums">
                            {money(price.data.unitPrice ?? 0)} <span className="text-sm font-normal text-muted-foreground">each</span>
                          </p>
                        ) : price.data ? (
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {price.data.tiers
                              .filter((t) => [10, 25, 50, 100, 250, 500, 1000, 1, 5].includes(t.quantity) || price.data!.tiers.length <= 8)
                              .slice(0, 8)
                              .map((t) => (
                                <div key={t.quantity} className="rounded-lg border border-border px-2.5 py-2">
                                  <p className="text-xs text-muted-foreground">{t.quantity.toLocaleString()}</p>
                                  <p className="font-semibold tabular-nums">{money(t.price)}</p>
                                </div>
                              ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">{price.error ? (price.error as Error).message : fromLabel(product)}</p>
                        )}
                        <p className="mt-2 text-xs text-muted-foreground">Shipping is calculated at checkout.</p>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Link to={designHref} className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">
                          <Palette className="h-4 w-4" aria-hidden /> Start designing
                        </Link>
                        <Link to={designHref} className="inline-flex h-12 items-center justify-center gap-2 border border-border px-5 font-semibold hover:bg-muted">
                          <Upload className="h-4 w-4" aria-hidden /> Upload artwork
                        </Link>
                      </div>
                    </div>
                  )}

                  <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-primary" aria-hidden /> Every order is checked by our team before printing
                    </li>
                    <li className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-primary" aria-hidden /> Printed in the US and shipped with tracking
                    </li>
                  </ul>
                </div>
              </div>
            </Container>
          </section>

          <section className="py-14 lg:py-20">
            <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <h2 className="font-display text-3xl text-foreground">Good to know</h2>
                <p className="mt-4 text-muted-foreground">
                  Want it designed for you?{" "}
                  <Link to="/services/graphic-design" className="font-semibold text-primary hover:underline">
                    Our designers can help
                  </Link>
                  .
                </p>
              </div>
              <Accordion type="single" collapsible className="border-t border-border">
                {faqs.map((f, i) => (
                  <AccordionItem key={f.q} value={`f${i}`}>
                    <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-base leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Container>
          </section>

          <section className="border-t border-border bg-secondary py-14 lg:py-20">
            <Container>
              <div className="mb-8 flex items-end justify-between gap-4">
                <h2 className="font-display text-3xl text-foreground">You might also need</h2>
                <Link to="/print" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                  All products <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-3">
                {related.map((p) => (
                  <Link key={p.slug} to={p.path} className="group overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg">
                    <ProductArt slug={p.slug} />
                    <div className="p-4">
                      <p className="font-semibold text-foreground group-hover:text-primary">{p.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{fromLabel(p)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Container>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
