// Build step 3 of 3 (see "build" in package.json):
//   1. vite build                 → client bundle in dist/
//   2. vite build --ssr ...       → server renderer in dist-ssr/
//   3. node scripts/prerender.mjs → static HTML for every public route + sitemap.xml
//
// Each route is written as dist/<path>.html (Netlify serves /about from about.html),
// with its own <title>, meta description, canonical, Open Graph tags and JSON-LD.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
// The generated Supabase client reads localStorage when imported; give Node an inert stand-in.
const memoryStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
globalThis.localStorage ??= memoryStorage;
globalThis.sessionStorage ??= memoryStorage;

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const { render, publicPaths, noindexPaths, redirects, services, landingPages, startPages, caseStudies, articles, homeFaqs, siteConfig, pageUpdated, preload, printProducts, printFromLabel, PRINT_SHOP_PUBLIC } = await import(
  pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href
);
// One canonical origin for canonicals, sitemaps and llms.txt (siteConfig.url in src/lib/seo-config.ts).
const SITE = siteConfig.url;

const SEO_BLOCK = /<!--seo-start-->[\s\S]*?<!--seo-end-->/;

function page(url) {
  const { html, head } = render(url);
  if (!head.includes("<title")) throw new Error("no <title> rendered");
  return template.replace(SEO_BLOCK, head).replace("<!--app-html-->", html);
}

function outFile(url) {
  return url === "/" ? path.join(dist, "index.html") : path.join(dist, `${url.replace(/^\//, "")}.html`);
}

// Un-rendered shell for client-only routes (admin) — see the generated _redirects below.
fs.writeFileSync(path.join(dist, "app.html"), template.replace("<!--app-html-->", ""));

let ok = 0;
const failed = [];
for (const url of [...new Set(publicPaths)]) {
  const file = outFile(url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try {
    await preload(url);
    fs.writeFileSync(file, page(url));
    ok++;
  } catch (err) {
    // Never break the deploy: fall back to the client-rendered shell for this URL.
    fs.writeFileSync(file, template.replace("<!--app-html-->", ""));
    failed.push(`${url} — ${err.message}`);
  }
}

// Real 404 page (Netlify serves dist/404.html with a 404 status for unknown URLs)
fs.writeFileSync(path.join(dist, "404.html"), page("/__404__"));

// sitemap.xml — indexable pages only. <lastmod> is each page's real last meaningful update
// (src/lib/page-dates.ts), never the build date: Google ignores lastmod it can't trust. No
// <priority>/<changefreq> (Google ignores both) and no <image:title> (deprecated). Case studies
// list their screenshots (image sitemap) so the work can surface in image search.
const xml = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const absolute = (src) => (/^https?:/.test(src) ? src : `${SITE}${src}`);
const images = (u) => {
  const post = articles.find((a) => `/blog/${a.slug}` === u);
  if (post) return [{ src: `/blog/covers/${post.slug}.jpg`, title: post.cover?.kicker ?? post.title }];
  const study = caseStudies.find((c) => c.detail && `/portfolio/${c.slug}` === u);
  if (!study) return [];
  return [
    { src: study.image, title: study.client },
    ...study.detail.gallery.map((g) => ({ src: g.src, title: g.alt })),
  ].filter((img, i, all) => img.src && all.findIndex((x) => x.src === img.src) === i);
};
const urls = [...new Set(publicPaths)]
  .filter((u) => !noindexPaths.has(u))
  .map((u) => {
    const imgs = images(u)
      .map((img) => `\n    <image:image><image:loc>${xml(absolute(img.src))}</image:loc></image:image>`)
      .join("");
    return `  <url>\n    <loc>${xml(SITE + u)}</loc>\n    <lastmod>${pageUpdated(u)}</lastmod>${imgs}\n  </url>`;
  });
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`,
);

// news-sitemap.xml — Google News sitemaps list only articles published in the last two days.
// News-format articles qualify; the file is always written (possibly empty) so robots.txt can
// reference it permanently.
const NEWS_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;
const newsEntries = articles
  .filter((a) => a.format === "news" && Date.now() - new Date(a.publishedAt ?? `${a.date}T12:00:00Z`).getTime() <= NEWS_WINDOW_MS)
  .map(
    (a) =>
      `  <url>\n    <loc>${xml(`${SITE}/blog/${a.slug}`)}</loc>\n    <news:news>\n      <news:publication><news:name>Cardinal Consulting</news:name><news:language>en</news:language></news:publication>\n      <news:publication_date>${a.publishedAt ?? a.date}</news:publication_date>\n      <news:title>${xml(a.title)}</news:title>\n    </news:news>\n  </url>`,
  );
fs.writeFileSync(
  path.join(dist, "news-sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${newsEntries.join("\n")}\n</urlset>\n`,
);

// Netlify _redirects — generated from src/lib/redirects.ts so it can never drift from the app
const redirectLines = Object.entries(redirects).map(([from, to]) => `${from.padEnd(52)} ${to.padEnd(44)} 301`);
fs.writeFileSync(
  path.join(dist, "_redirects"),
  [
    "# GENERATED by scripts/prerender.mjs from src/lib/redirects.ts — edit that file, not this one.",
    "# Public pages are pre-rendered; unknown URLs fall through to /404.html with a real 404.",
    "",
    "# Pages that share a name with a folder of sub-pages",
    "/services       /services.html    200",
    "/blog           /blog.html        200",
    "/portfolio      /portfolio.html   200",
    // The print shop's rules only exist while it is public (src/lib/features.ts); hidden, /print
    // URLs fall through to the 404 page, where signed-in admins can still preview it.
    ...(PRINT_SHOP_PUBLIC
      ? [
          "/print          /print.html       200",
          "",
          "# Client-only print shop pages: designer, cart and order status (not pre-rendered, noindex)",
          "/print/cart              /app.html  200",
          "/print/order/*           /app.html  200",
          "/print/:slug/design      /app.html  200",
        ]
      : []),
    "",
    "# Client-only admin dashboard (not pre-rendered, not indexed)",
    "/admin          /app.html         200",
    "/admin/*        /app.html         200",
    "",
    "# Permanent redirects",
    ...redirectLines,
    "/industries/*                                        /industry/:splat                             301",
    "",
  ].join("\n"),
);

// llms.txt — a plain-language summary for AI assistants and AI search engines,
// generated from the same data as the site so it is always accurate.
const priceLine = (svc) => {
  if (svc.menu) {
    const items = svc.menu.flatMap((c) => c.items).map((i) => `${i.name} ${i.from ? "from " : ""}$${i.price.toLocaleString("en-US")}${i.unit ? ` ${i.unit}` : ""}`);
    return `à la carte, priced per piece: ${items.join("; ")}`;
  }
  const priced = svc.tiers.filter((t) => /\d/.test(t.price));
  if (!priced.length) return "Custom quote after a free consultation";
  return svc.tiers.map((t) => `${t.name}: ${t.price}${/\d/.test(t.price) ? ` ${t.billing}` : ""}`).join("; ");
};
const houstonHub = landingPages.find((p) => p.path === "/houston-web-design");
const llms = [
  "# Cardinal Consulting — Houston Web Design & App Development",
  "",
  "> Cardinal Consulting is a Houston web design and app development company headquartered in Uptown Houston near the Galleria (founded 2020). It designs, builds, and grows digital businesses: custom websites, mobile apps, AI & automation, brand identity, UX/UI design, SEO, digital marketing, social media management, technical consulting (including fractional CTO), and website care & maintenance. It serves Houston-area businesses in person and clients across the United States remotely.",
  "",
  "## Key facts",
  "- Legal name: Cardinal Consulting LLC",
  "- Founder & CEO: Hunain Qureshi",
  "- Headquarters: 2100 West Loop S Fwy, Suite 1110, Houston, TX 77027 (Uptown / Galleria area)",
  "- Phone: (281) 901-7016",
  "- Email: Hunain@visitcardinal.com",
  `- Website: ${SITE}`,
  "- Hours: Monday–Friday, 9 AM–6 PM Central",
  "- Free consultation; replies within 24 hours; written scope, timeline, and fixed price before work begins",
  "",
  "## Web design in Houston",
  `Main page: ${SITE}/houston-web-design`,
  ...(houstonHub ? ["", houstonHub.summary, "", ...houstonHub.atAGlance.map((a) => `- ${a}`)] : []),
  "- Areas served: Downtown, Uptown / Galleria, Midtown, the Heights, Montrose, River Oaks, Memorial, Energy Corridor, Katy, Sugar Land, The Woodlands, Pearland, Cypress, Spring, Kingwood, and the rest of Greater Houston",
  "- Pricing: marketing websites from $3,500; business growth websites from $6,500; custom platforms from $15,000; care plans from $299/month",
  "",
  "## Services",
  ...services.map((svc) => `- [${svc.name}](${SITE}${svc.path}): ${svc.summary} Pricing — ${priceLine(svc)}.`),
  "",
  ...(PRINT_SHOP_PUBLIC
    ? [
        "## Print shop",
        `Design online (templates or your own artwork) and order printing shipped anywhere in the US; every order is checked by the team before it prints: ${SITE}/print`,
        ...printProducts.map((p) => `- [${p.name}](${SITE}${p.path}): ${p.tagline} ${printFromLabel(p)}.`),
        "",
      ]
    : []),
  "## Start a project",
  "Step-by-step getting-started pages: what happens after you reach out, what to have ready, packages with prices, and a short request form.",
  ...startPages.map((p) => `- [${p.eyebrow}](${SITE}${p.path}): ${p.subhead}`),
  "",
  "## Industry and Houston pages",
  ...landingPages.map((p) => `- [${p.name}](${SITE}${p.path}): ${p.summary}`),
  "",
  "## Case studies",
  ...caseStudies.filter((c) => c.detail).map((c) => `- [${c.client}](${SITE}/portfolio/${c.slug}): ${c.summary}`),
  `- Full portfolio: ${SITE}/portfolio`,
  "",
  "## Guides",
  ...articles.map((a) => `- [${a.title}](${SITE}/blog/${a.slug}): ${a.excerpt}`),
  "",
  "## Frequently asked questions",
  ...homeFaqs.flatMap((f) => [`### ${f.question}`, f.answer, ""]),
  "## More",
  `- Pricing guide: ${SITE}/pricing`,
  `- Website cost calculator (estimate by pages and features): ${SITE}/website-cost-calculator`,
  `- Free SEO audit tool (score any website on 70+ checks, including AI search readiness): ${SITE}/seo-audit`,
  `- About: ${SITE}/about`,
  `- Contact: ${SITE}/contact`,
  "",
].join("\n");
fs.writeFileSync(path.join(dist, "llms.txt"), llms);

fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });

console.log(`prerender: ${ok} pages rendered, ${urls.length} URLs in sitemap.xml`);
if (failed.length) {
  console.warn(`prerender: ${failed.length} page(s) fell back to client rendering:\n  ${failed.join("\n  ")}`);
}
