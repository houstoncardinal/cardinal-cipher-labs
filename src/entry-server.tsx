// Build-time renderer used by scripts/prerender.mjs to turn every public route
// into static HTML, so search engines and AI crawlers get full content and the
// correct title, description, canonical and structured data without running JS.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import type { HelmetServerState } from "react-helmet-async";
import { AppProviders, AppShell } from "./App";
import { noindexPaths, publicPaths, redirects } from "./AppRoutes";

export { noindexPaths, publicPaths, redirects };
export { services, carePlans } from "./lib/services-catalog";
export { landingPages } from "./lib/landing-pages";
export { startPages } from "./lib/start-pages";
export { caseStudies } from "./lib/case-studies";
export { articles } from "./lib/blog-data";
export { homeFaqs } from "./lib/home-faqs";
export { siteConfig } from "./lib/seo-config";
export { pageUpdated } from "./lib/page-dates";
export { printProducts, fromLabel as printFromLabel } from "./lib/print/catalog";
export { PRINT_SHOP_PUBLIC } from "./lib/features";
/** Await before render(url): loads anything the page renders from on-demand modules (blog text). */
export { preloadForPath as preload } from "./lib/blog-content";

export function render(url: string) {
  const helmetContext: { helmet?: HelmetServerState } = {};
  const html = renderToString(
    <AppProviders helmetContext={helmetContext}>
      <StaticRouter location={url}>
        <AppShell />
      </StaticRouter>
    </AppProviders>,
  );
  const h = helmetContext.helmet;
  const head = h
    ? [h.title.toString(), h.meta.toString(), h.link.toString(), h.script.toString()].join("\n    ")
    : "";
  return { html, head };
}
