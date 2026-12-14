import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, ChevronDown, Clock, Info, LayoutGrid, Mail, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { serviceGroups, services } from "@/lib/services-catalog";
import { industries } from "@/lib/industries";
import { houstonLinks } from "@/lib/landing-pages";
import { PRINT_SHOP_PUBLIC } from "@/lib/features";
import { ScrollProgress } from "@/components/site/motion";
import { ThemeToggle } from "@/components/site/ThemeToggle";

type PanelId = "services" | "industries" | "company";

// Primary nav stays short; secondary pages live under "Company"
const simpleLinks = [
  ...(PRINT_SHOP_PUBLIC ? [{ label: "Print shop", href: "/print" }] : []),
  { label: "Pricing", href: "/pricing" },
];
const companyLinks = [
  { label: "About", href: "/about", icon: Info, blurb: "Who we are and how we work" },
  { label: "Portfolio", href: "/portfolio", icon: LayoutGrid, blurb: "Websites and apps we've built for clients" },
  { label: "Insights", href: "/blog", icon: BookOpen, blurb: "Guides on web, SEO, AI and growth" },
  { label: "Contact", href: "/contact", icon: Mail, blurb: "Start a conversation with our team" },
];
// Houston pages that aren't already in the industries list
const industryHrefs = new Set(industries.map((i) => i.href));
const houstonSpecialties = houstonLinks.filter((l) => !industryHrefs.has(l.href));
const PANEL_LABEL: Record<PanelId, string> = { services: "Services", industries: "Industries", company: "Company" };
const PANEL_ROOT: Record<PanelId, string[]> = {
  services: ["/services"],
  industries: ["/industry", "/houston-"],
  company: companyLinks.map((l) => l.href),
};

/** Brand wordmark. The white version is for dark backgrounds (footer, dark bands). */
/** Brand wordmark: full color on light surfaces, white on dark ones (footer, dark theme). */
export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  const img = "h-7 w-auto sm:h-[30px]";
  return (
    <Link to="/" className={cn("flex shrink-0 items-center", className)} aria-label="Cardinal Consulting home">
      {inverted ? (
        <img src="/brand/cardinal-consulting-logo-white.png" alt="Cardinal Consulting" width={1200} height={138} decoding="async" className={img} />
      ) : (
        <>
          <img src="/brand/cardinal-consulting-logo.png" alt="Cardinal Consulting" width={1200} height={138} decoding="async" fetchPriority="high" className={cn(img, "dark:hidden")} />
          <img src="/brand/cardinal-consulting-logo-white.png" alt="" aria-hidden width={1200} height={138} decoding="async" className={cn(img, "hidden dark:block")} />
        </>
      )}
    </Link>
  );
}

/** One menu link: a clear label with a short description underneath. */
function MenuLink({ href, title, blurb, onNavigate }: { href: string; title: string; blurb?: string; onNavigate: () => void }) {
  return (
    <li>
      <Link to={href} onClick={onNavigate} className="group -mx-3 block rounded-[6px] px-3 py-2 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none">
        <span className="block text-[15px] font-medium leading-snug text-foreground group-hover:text-primary">{title}</span>
        {blurb && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{blurb}</span>}
      </Link>
    </li>
  );
}

/** A column of links under a small heading. */
function MenuGroup({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-3 text-[13px] font-semibold text-muted-foreground">{title}</p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

/** Slim bar along the bottom of every menu: the overview link on the left, the team on the right. */
function MenuFooter({ link, onNavigate }: { link?: { label: string; href: string }; onNavigate: () => void }) {
  return (
    <div className="flex items-center justify-between border-t border-border bg-secondary px-10 py-3.5 text-[14px]">
      {link ? (
        <Link to={link.href} onClick={onNavigate} className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary">
          {link.label} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-6">
        <a href="tel:281-901-7016" className="inline-flex items-center gap-2 font-medium text-foreground hover:text-primary">
          <Phone className="h-4 w-4 text-muted-foreground" /> (281) 901-7016
        </a>
        <Link to="/contact" onClick={onNavigate} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
          Start a project <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function ServicesPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <>
      <div className="grid grid-cols-4 gap-10 px-10 py-8">
        {serviceGroups.map((g) => (
          <MenuGroup key={g.group} title={g.title}>
            {services
              .filter((s) => s.group === g.group)
              .map((s) => (
                <MenuLink key={s.slug} href={s.path} title={s.name} blurb={s.menuBlurb} onNavigate={onNavigate} />
              ))}
          </MenuGroup>
        ))}
      </div>
      <MenuFooter link={{ label: "View all services", href: "/services" }} onNavigate={onNavigate} />
    </>
  );
}

function IndustriesPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <>
      <div className="grid grid-cols-4 gap-10 px-10 py-8">
        <MenuGroup title="Industries" className="col-span-2">
          <div className="grid grid-cols-2 gap-x-10">
            {industries.map((ind) => (
              <MenuLink key={ind.href} href={ind.href} title={ind.name} blurb={ind.blurb} onNavigate={onNavigate} />
            ))}
          </div>
        </MenuGroup>
        <MenuGroup title="Houston" className="col-span-2 border-l border-border pl-10">
          <div className="grid grid-cols-2 gap-x-10">
            {houstonSpecialties.map((l) => (
              <MenuLink key={l.href} href={l.href} title={l.label} onNavigate={onNavigate} />
            ))}
          </div>
        </MenuGroup>
      </div>
      <MenuFooter onNavigate={onNavigate} />
    </>
  );
}

function CompanyPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <>
      <div className="grid grid-cols-4 gap-10 px-10 py-8">
        <MenuGroup title="Company" className="col-span-2">
          <div className="grid grid-cols-2 gap-x-10">
            {companyLinks.map((l) => (
              <MenuLink key={l.href} href={l.href} title={l.label} blurb={l.blurb} onNavigate={onNavigate} />
            ))}
          </div>
        </MenuGroup>
        <div className="col-span-2 border-l border-border pl-10">
          <p className="mb-3 text-[13px] font-semibold text-muted-foreground">Start a project</p>
          <p className="max-w-sm text-[15px] leading-relaxed text-foreground">Book a free consultation. You'll get a written plan and a fixed price before any work begins.</p>
          <p className="mt-3 flex items-center gap-2 text-[13px] text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> Weekdays, 9 AM to 6 PM Central
          </p>
        </div>
      </div>
      <MenuFooter onNavigate={onNavigate} />
    </>
  );
}

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openPanel, setOpenPanel] = useState<PanelId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<PanelId | null>(null);
  const closeTimer = useRef<number>();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenPanel(null);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenPanel(null);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = (id: PanelId) => {
    window.clearTimeout(closeTimer.current);
    setOpenPanel(id);
  };
  const scheduleClose = () => {
    closeTimer.current = window.setTimeout(() => setOpenPanel(null), 120);
  };

  const isActive = (href: string) => location.pathname === href || location.pathname.startsWith(`${href}/`);

  const navLinkClass = (active: boolean) =>
    cn(
      "relative inline-flex h-[72px] items-center gap-1.5 text-[15px] font-semibold tracking-[-0.005em] transition-colors",
      "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform",
      active ? "text-primary after:scale-x-100" : "text-foreground hover:text-primary",
    );

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b bg-background transition-shadow",
          isScrolled || openPanel ? "border-border shadow-[0_1px_0_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]" : "border-transparent",
        )}
        onMouseLeave={scheduleClose}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between px-6 lg:px-10">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-8 xl:flex 2xl:gap-9">
            {(["services", "industries"] as PanelId[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-expanded={openPanel === id}
                aria-controls={`panel-${id}`}
                onMouseEnter={() => open(id)}
                onClick={() => setOpenPanel(openPanel === id ? null : id)}
                className={navLinkClass(openPanel ? openPanel === id : PANEL_ROOT[id].some((r) => location.pathname.startsWith(r)))}
              >
                {PANEL_LABEL[id]}
                <ChevronDown className={cn("h-3.5 w-3.5 opacity-60 transition-transform", openPanel === id && "rotate-180")} />
              </button>
            ))}
            {simpleLinks.map((l) => (
              <Link key={l.href} to={l.href} onMouseEnter={scheduleClose} className={navLinkClass(!openPanel && isActive(l.href))}>
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              aria-expanded={openPanel === "company"}
              aria-controls="panel-company"
              onMouseEnter={() => open("company")}
              onClick={() => setOpenPanel(openPanel === "company" ? null : "company")}
              className={navLinkClass(openPanel ? openPanel === "company" : companyLinks.some((l) => isActive(l.href)))}
            >
              Company
              <ChevronDown className={cn("h-3.5 w-3.5 opacity-60 transition-transform", openPanel === "company" && "rotate-180")} />
            </button>
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            <ThemeToggle />
            <a
              href="tel:281-901-7016"
              aria-label="Call (281) 901-7016"
              className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <Phone className="h-4 w-4" />
              <span className="pointer-events-none absolute right-0 top-full mt-2 whitespace-nowrap bg-ink px-3 py-1.5 text-xs font-medium text-ink-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                (281) 901-7016
              </span>
            </a>
            <Link
              to="/contact"
              className="group ml-2 inline-flex h-10 items-center gap-2 whitespace-nowrap bg-ink px-5 text-sm font-semibold text-ink-foreground transition-colors hover:bg-primary"
            >
              Start a project <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 xl:hidden">
          <Link
            to="/contact"
            className="mr-1 hidden h-9 items-center gap-1.5 whitespace-nowrap bg-ink px-4 text-sm font-semibold text-ink-foreground transition-colors hover:bg-primary md:inline-flex"
          >
            Start a project <ArrowRight className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="-mr-2 p-2 text-foreground"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          </div>
        </div>

        <ScrollProgress />

        {/* Desktop mega panels */}
        <AnimatePresence>
          {openPanel && (
            <motion.div
              id={`panel-${openPanel}`}
              key={openPanel}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              onMouseEnter={() => open(openPanel)}
              className="absolute inset-x-0 top-full hidden border-y border-border bg-background shadow-[0_32px_64px_-24px_rgba(15,23,42,0.28)] xl:block"
            >
              <div className="mx-auto w-full max-w-[1280px] px-10">
                <div className="overflow-hidden border-x border-border">
                {openPanel === "services" ? (
                  <ServicesPanel onNavigate={() => setOpenPanel(null)} />
                ) : openPanel === "industries" ? (
                  <IndustriesPanel onNavigate={() => setOpenPanel(null)} />
                ) : (
                  <CompanyPanel onNavigate={() => setOpenPanel(null)} />
                )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Dim the page behind an open mega menu so the menu stands out */}
      <AnimatePresence>
        {openPanel && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setOpenPanel(null)}
            className="fixed inset-x-0 bottom-0 top-[72px] z-40 hidden bg-ink/25 xl:block"
          />
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-background xl:hidden"
          >
            <nav aria-label="Mobile" className="px-6 py-6">
              {(["services", "industries"] as PanelId[]).map((id) => (
                <div key={id} className="border-b border-border">
                  <button
                    type="button"
                    onClick={() => setMobileSection(mobileSection === id ? null : id)}
                    aria-expanded={mobileSection === id}
                    className="flex w-full items-center justify-between py-4 text-left text-lg font-medium text-foreground"
                  >
                    {id === "services" ? "Services" : "Industries"}
                    <ChevronDown className={cn("h-5 w-5 transition-transform", mobileSection === id && "rotate-180")} />
                  </button>
                  {mobileSection === id && (
                    <ul className="space-y-3 pb-5">
                      {(id === "services"
                        ? [{ label: "All services", href: "/services" }, ...services.map((s) => ({ label: s.name, href: s.path }))]
                        : [...industries.map((i) => ({ label: i.name, href: i.href })), ...houstonSpecialties]
                      ).map((item) => (
                        <li key={item.href}>
                          <Link to={item.href} className="block text-text-secondary hover:text-primary">{item.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {simpleLinks.map((l) => (
                <Link key={l.href} to={l.href} className="block border-b border-border py-4 text-lg font-medium text-foreground">
                  {l.label}
                </Link>
              ))}
              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Company</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {companyLinks.map((l) => (
                  <Link key={l.href} to={l.href} className="flex items-center gap-2.5 border border-border px-3.5 py-3 text-[15px] font-medium text-foreground">
                    <l.icon className="h-4 w-4 text-primary" /> {l.label}
                  </Link>
                ))}
              </div>
              <div className="mt-8 space-y-3">
                <Link to="/contact" className="flex h-12 items-center justify-center gap-2 bg-ink font-semibold text-ink-foreground">
                  Start a project <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="tel:281-901-7016" className="flex h-12 items-center justify-center gap-2 border border-border font-medium text-foreground">
                  <Phone className="h-4 w-4" /> (281) 901-7016
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
