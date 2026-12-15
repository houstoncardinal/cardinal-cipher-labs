import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { ServicePageLayout } from "@/components/services/ServicePageLayout";
import { GraphicDesignPage } from "@/components/services/GraphicDesignPage";
import { SeoServicePage } from "@/components/services/seo/SeoServicePage";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { HoustonClassicLayout, IndustryClassicLayout } from "@/components/services/ClassicLandingLayouts";
import { IndustryPage, hasIndustryTheme } from "@/components/industry";
import { services } from "@/lib/services-catalog";
import { landingPages } from "@/lib/landing-pages";
import { startPages } from "@/lib/start-pages";
import { StartLandingLayout } from "@/components/start/StartLandingLayout";
import { caseStudies } from "@/lib/case-studies";
import { articles as blogArticles } from "@/lib/blog-data";
import { redirects } from "@/lib/redirects";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { useAuth } from "@/contexts/AuthContext";
import { PRINT_SHOP_PUBLIC } from "@/lib/features";
import About from "./pages/About";
import FounderStory from "./pages/FounderStory";
import PortfolioPage from "./pages/PortfolioPage";
import CaseStudyPage from "./pages/CaseStudyPage";
import ContactPage from "./pages/ContactPage";
import Blog from "./pages/Blog";
import BlogArticle from "./pages/BlogArticle";
import Careers from "./pages/Careers";
import Pricing from "./pages/Pricing";
import ServicesPage from "./pages/ServicesPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import WebsiteCostCalculator from "./pages/WebsiteCostCalculator";
import SeoAuditTool from "./pages/SeoAuditTool";
import ReviewPage from "./pages/ReviewPage";
import PrintShop from "./pages/print/PrintShop";
import PrintProductPage from "./pages/print/PrintProductPage";
import { printProducts } from "@/lib/print/catalog";

// Client-only print shop pages (designer, cart, order status): loaded on demand, served from app.html.
const PrintDesigner = lazy(() => import("./pages/print/PrintDesigner"));
const PrintCart = lazy(() => import("./pages/print/PrintCart"));
const PrintOrder = lazy(() => import("./pages/print/PrintOrder"));

// The admin app is loaded on demand so public pages never download it.
const AdminLogin = lazy(() => import("./pages/admin/Login").then((m) => ({ default: m.AdminLogin })));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard").then((m) => ({ default: m.AdminDashboard })));
const AdminClients = lazy(() => import("./pages/admin/Clients").then((m) => ({ default: m.AdminClients })));
const AdminProjects = lazy(() => import("./pages/admin/Projects").then((m) => ({ default: m.AdminProjects })));
const AdminDocuments = lazy(() => import("./pages/admin/Documents").then((m) => ({ default: m.AdminDocuments })));
const AdminActivityLogs = lazy(() => import("./pages/admin/ActivityLogs").then((m) => ({ default: m.AdminActivityLogs })));
const AdminSEOSchemas = lazy(() => import("./pages/admin/SEOSchemas").then((m) => ({ default: m.AdminSEOSchemas })));
const AdminLeads = lazy(() => import("./pages/admin/Leads").then((m) => ({ default: m.AdminLeads })));
const AdminServices = lazy(() => import("./pages/admin/Services").then((m) => ({ default: m.AdminServices })));
const AdminVisitors = lazy(() => import("./pages/admin/Visitors").then((m) => ({ default: m.AdminVisitors })));
const AdminGrowth = lazy(() => import("./pages/admin/Growth").then((m) => ({ default: m.AdminGrowth })));
const AdminAnalytics = lazy(() => import("./pages/admin/Analytics").then((m) => ({ default: m.AdminAnalytics })));
const AdminInsights = lazy(() => import("./pages/admin/Insights").then((m) => ({ default: m.AdminInsights })));
const AdminSearchPerformance = lazy(() => import("./pages/admin/SearchPerformance").then((m) => ({ default: m.AdminSearchPerformance })));
const AdminTraffic = lazy(() => import("./pages/admin/Traffic").then((m) => ({ default: m.AdminTraffic })));
const AdminSiteHealth = lazy(() => import("./pages/admin/SiteHealth").then((m) => ({ default: m.AdminSiteHealth })));
const AdminSeoAnalyzer = lazy(() => import("./pages/admin/SeoAnalyzer").then((m) => ({ default: m.AdminSeoAnalyzer })));
const AdminConnections = lazy(() => import("./pages/admin/Connections").then((m) => ({ default: m.AdminConnections })));
const AdminPrintOrders = lazy(() => import("./pages/admin/PrintOrders").then((m) => ({ default: m.AdminPrintOrders })));
const AdminPrintSettings = lazy(() => import("./pages/admin/PrintSettings").then((m) => ({ default: m.AdminPrintSettings })));
const AdminLayout = lazy(() => import("@/components/admin/AdminLayout").then((m) => ({ default: m.AdminLayout })));

/** Hand-built pages. Service, landing, case-study and blog pages come from their data files. */
const staticPages: { path: string; element: JSX.Element }[] = [
  { path: "/", element: <Index /> },
  { path: "/services", element: <ServicesPage /> },
  { path: "/about", element: <About /> },
  { path: "/about/hunain-qureshi", element: <FounderStory /> },
  { path: "/portfolio", element: <PortfolioPage /> },
  { path: "/contact", element: <ContactPage /> },
  { path: "/blog", element: <Blog /> },
  { path: "/careers", element: <Careers /> },
  { path: "/pricing", element: <Pricing /> },
  { path: "/website-cost-calculator", element: <WebsiteCostCalculator /> },
  { path: "/seo-audit", element: <SeoAuditTool /> },
  { path: "/review", element: <ReviewPage /> },
  { path: "/privacy-policy", element: <PrivacyPolicy /> },
  { path: "/terms-of-service", element: <TermsOfService /> },
  ...(PRINT_SHOP_PUBLIC ? [{ path: "/print", element: <PrintShop /> }] : []),
];

/** Pre-rendered but kept out of the sitemap (carry noindex). */
export const noindexPaths = new Set<string>(["/review"]);

/** Every public URL: drives build-time pre-rendering and sitemap.xml. */
export const publicPaths: string[] = [
  ...staticPages.map((p) => p.path),
  ...services.map((s) => s.path),
  ...landingPages.map((p) => p.path),
  ...startPages.map((p) => p.path),
  ...caseStudies.filter((c) => c.detail).map((c) => `/portfolio/${c.slug}`),
  ...blogArticles.map((a) => `/blog/${a.slug}`),
  ...(PRINT_SHOP_PUBLIC ? printProducts.map((p) => p.path) : []),
];

export { redirects };

function AdminLoading() {
  return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading…</div>;
}

/**
 * The print shop while it is hidden (PRINT_SHOP_PUBLIC = false): visitors get the 404 page;
 * signed-in admins see the shop with a preview notice. Renders the 404 page until the session
 * check finishes, so the pre-rendered 404 hydrates without a mismatch.
 */
function PrintGate({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (PRINT_SHOP_PUBLIC) return children;
  if (loading || !user) return <NotFound />;
  return (
    <>
      {children}
      <div role="status" className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ink-foreground shadow-lg">
        Admin preview: the print shop is hidden from the public
      </div>
    </>
  );
}

function ServiceBySlug() {
  const { slug } = useParams();
  const service = services.find((s) => s.slug === slug);
  if (!service) return <NotFound />;
  // À la carte services get the visual price-list page
  if (service.menu) return <GraphicDesignPage service={service} />;
  // SEO has its own sections and the free analyzer built in
  if (service.slug === "seo-analytics") return <SeoServicePage service={service} />;
  return <ServicePageLayout service={service} />;
}

export function AppRoutes() {
  return (
    <Routes>
      {staticPages.map((p) => <Route key={p.path} path={p.path} element={p.element} />)}
      {landingPages.map((p) => (
        <Route
          key={p.path}
          path={p.path}
          element={hasIndustryTheme(p.path) ? <IndustryPage page={p} /> : p.kind === "houston" ? <HoustonClassicLayout page={p} /> : <IndustryClassicLayout page={p} />}
        />
      ))}
      {startPages.map((p) => (
        <Route key={p.path} path={p.path} element={<StartLandingLayout page={p} />} />
      ))}
      {Object.entries(redirects).map(([from, to]) => (
        <Route key={from} path={from} element={<Navigate to={to} replace />} />
      ))}
      <Route path="/services/:slug" element={<ServiceBySlug />} />
      <Route path="/portfolio/:slug" element={<CaseStudyPage />} />
      <Route path="/blog/:slug" element={<BlogArticle />} />
      {!PRINT_SHOP_PUBLIC && <Route path="/print" element={<PrintGate><PrintShop /></PrintGate>} />}
      <Route path="/print/cart" element={<PrintGate><Suspense fallback={<AdminLoading />}><PrintCart /></Suspense></PrintGate>} />
      <Route path="/print/order/:id" element={<PrintGate><Suspense fallback={<AdminLoading />}><PrintOrder /></Suspense></PrintGate>} />
      <Route path="/print/:slug" element={<PrintGate><PrintProductPage /></PrintGate>} />
      <Route path="/print/:slug/design" element={<PrintGate><Suspense fallback={<AdminLoading />}><PrintDesigner /></Suspense></PrintGate>} />

      <Route path="/admin/login" element={<Suspense fallback={<AdminLoading />}><AdminLogin /></Suspense>} />
      <Route
        path="/admin"
        element={
          // Every admin page requires a signed-in admin session (PIN login); otherwise → /admin/login
          <ProtectedRoute>
            <Suspense fallback={<AdminLoading />}><AdminLayout /></Suspense>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="leads" element={<AdminLeads />} />
        <Route path="visitors" element={<AdminVisitors />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="growth" element={<AdminGrowth />} />
        <Route path="insights" element={<AdminInsights />} />
        <Route path="search" element={<AdminSearchPerformance />} />
        <Route path="traffic" element={<AdminTraffic />} />
        <Route path="site-health" element={<AdminSiteHealth />} />
        <Route path="seo-analyzer" element={<AdminSeoAnalyzer />} />
        <Route path="connections" element={<AdminConnections />} />
        <Route path="print-orders" element={<AdminPrintOrders />} />
        <Route path="print-settings" element={<AdminPrintSettings />} />
        <Route path="clients" element={<AdminClients />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="documents" element={<AdminDocuments />} />
        <Route path="seo-schemas" element={<AdminSEOSchemas />} />
        <Route path="activity" element={<AdminActivityLogs />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
