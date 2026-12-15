import { Link } from "react-router-dom";
import { siteConfig } from "@/lib/seo-config";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Header";
import { services } from "@/lib/services-catalog";
import { industries } from "@/lib/industries";
import { houstonLinks } from "@/lib/landing-pages";
import { PRINT_SHOP_PUBLIC } from "@/lib/features";
import { Spotlight } from "@/components/site/motion";

const company = [
  { label: "About", href: "/about" },
  { label: "Our Founder", href: "/about/hunain-qureshi" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Insights", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Pricing", href: "/pricing" },
  ...(PRINT_SHOP_PUBLIC ? [{ label: "Print Shop", href: "/print" }] : []),
  { label: "Free SEO Audit", href: "/seo-audit" },
  { label: "Website Cost Calculator", href: "/website-cost-calculator" },
  { label: "Contact", href: "/contact" },
];


function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">{title}</h4>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link to={l.href} className="text-sm text-ink-foreground/80 transition-colors hover:text-ink-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** showCta=false on pages that end with their own call-to-action section. */
export function Footer({ showCta = true }: { showCta?: boolean }) {
  return (
    <footer className="bg-ink text-ink-foreground">
      {/* Closing CTA */}
      {showCta && (
      <Spotlight className="border-b border-white/10">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-tight text-ink-foreground md:text-4xl">Let's talk about what's next for your business.</h2>
            <p className="mt-4 text-ink-muted">Tell us about your goals. We respond within 24 hours.</p>
          </div>
          <Link to="/contact" className="inline-flex h-12 shrink-0 items-center gap-2 bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Contact us <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Spotlight>
      )}

      <div className="mx-auto w-full max-w-[1280px] px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <Logo inverted />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink-muted">
              Houston web design and app development company. Websites, apps, brands and growth marketing for businesses across Greater Houston and nationwide.
            </p>
            <address className="mt-6 space-y-1.5 text-sm not-italic text-ink-foreground/80">
              <p>2100 West Loop S Fwy, Suite 1110, Houston, TX 77027</p>
              <p><a href="mailto:Hunain@visitcardinal.com" className="hover:text-ink-foreground">Hunain@visitcardinal.com</a></p>
              <p><a href="tel:281-901-7016" className="hover:text-ink-foreground">(281) 901-7016</a></p>
            </address>
            <p className="mt-4 flex gap-4 text-sm">
              <a href={siteConfig.links.facebook} target="_blank" rel="noopener noreferrer me" className="text-ink-foreground/80 hover:text-ink-foreground">Facebook</a>
              <a href={siteConfig.links.instagram} target="_blank" rel="noopener noreferrer me" className="text-ink-foreground/80 hover:text-ink-foreground">Instagram</a>
            </p>
            <p className="mt-6 max-w-xs text-xs leading-relaxed text-ink-muted">
              Serving greater Houston, plus clients nationwide.
            </p>
          </div>
          <Column title="Services" links={services.map((s) => ({ label: s.name, href: s.path }))} />
          <Column title="Industries" links={industries.map((i) => ({ label: i.name, href: i.href }))} />
          <Column title="Company" links={company} />
          <Column title="Houston" links={houstonLinks} />
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-ink-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Cardinal Consulting. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-ink-foreground">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-ink-foreground">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
