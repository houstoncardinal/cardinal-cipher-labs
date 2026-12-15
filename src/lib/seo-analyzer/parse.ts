// Turns a page's HTML (rendered by Firecrawl, or raw from the server probe) into the facts the
// analysis engine checks. Runs in the browser with DOMParser.
import type { PageFacts, PageRole, RawPage } from "./types";

const GENERIC = new Set(["click here", "here", "read more", "learn more", "more", "this", "link", "this page", "go", "continue", "details", "see more", "view more"]);

export const normalize = (u: string) => {
  try {
    const x = new URL(u);
    x.hash = "";
    const path = x.pathname.replace(/\/index\.html?$/i, "/").replace(/(.)\/$/, "$1");
    return `${x.protocol}//${x.hostname.toLowerCase()}${path}${x.search}`;
  } catch {
    return u;
  }
};
export const bareHost = (h: string) => h.toLowerCase().replace(/^www\./, "");

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** Flesch reading ease (0–100, higher is easier). */
function flesch(text: string) {
  const sentences = text.split(/[.!?]+\s/).filter((s) => s.trim().split(/\s+/).length > 2);
  const words = text.split(/\s+/).filter((w) => /[a-z]/i.test(w));
  if (words.length < 80 || !sentences.length) return null;
  const syllables = words.reduce((n, w) => {
    const v = w.toLowerCase().replace(/[^a-z]/g, "").replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
    return n + Math.max(1, v?.length ?? 1);
  }, 0);
  const score = 206.835 - 1.015 * (words.length / sentences.length) - 84.6 * (syllables / words.length);
  return Math.round(Math.max(0, Math.min(100, score)));
}

export function parsePage(raw: RawPage, role: PageRole, siteHost: string): PageFacts {
  const url = raw.url || raw.sourceURL;
  const doc = new DOMParser().parseFromString(raw.html || "", "text/html");
  const base = (() => {
    try {
      return new URL(url);
    } catch {
      return new URL(`https://${siteHost}/`);
    }
  })();
  const abs = (href: string | null) => {
    if (!href) return null;
    try {
      return new URL(href, base).href;
    } catch {
      return null;
    }
  };
  const meta = (sel: string) => doc.querySelector(sel)?.getAttribute("content")?.trim() || null;
  const robots = [meta('meta[name="robots" i]'), meta('meta[name="googlebot" i]')].filter(Boolean).join(", ") || null;

  // Structured data
  const types = new Set<string>();
  const nodes: Record<string, unknown>[] = [];
  let invalid = 0;
  const scripts = [...doc.querySelectorAll('script[type="application/ld+json" i]')];
  const collect = (node: unknown, top: boolean) => {
    if (Array.isArray(node)) node.forEach((n) => collect(n, top));
    else if (node && typeof node === "object") {
      const n = node as Record<string, unknown>;
      if (n["@type"]) {
        [n["@type"]].flat().forEach((t) => types.add(String(t)));
        if (top && nodes.length < 40) nodes.push(n);
      }
      if (n["@graph"]) collect(n["@graph"], true);
    }
  };
  scripts.forEach((s) => {
    try {
      collect(JSON.parse(s.textContent ?? ""), true);
    } catch {
      invalid++;
    }
  });

  // Headings
  const headings = [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")]
    .map((h) => ({ level: Number(h.tagName[1]), text: (h.textContent ?? "").replace(/\s+/g, " ").trim() }))
    .filter((h) => h.text);
  let skips = 0;
  headings.reduce((prev, h) => {
    if (prev && h.level > prev + 1) skips++;
    return h.level;
  }, 0);

  // Links
  const internalLinks: PageFacts["internalLinks"] = [];
  const externalLinks: PageFacts["externalLinks"] = [];
  let emptyAnchors = 0;
  const genericAnchors: string[] = [];
  let hasTel = false;
  let hasEmail = false;
  doc.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href") ?? "";
    if (href.startsWith("tel:")) return void (hasTel = true);
    if (href.startsWith("mailto:")) return void (hasEmail = true);
    if (href.startsWith("#") || href.startsWith("javascript:")) return;
    const target = abs(href);
    if (!target || !/^https?:/.test(target)) return;
    const text = ((a.textContent ?? "") + " " + (a.getAttribute("aria-label") ?? "") + " " + [...a.querySelectorAll("img[alt]")].map((i) => i.getAttribute("alt")).join(" ")).replace(/\s+/g, " ").trim();
    const nofollow = /nofollow/i.test(a.getAttribute("rel") ?? "");
    const host = bareHost(new URL(target).hostname);
    if (host === bareHost(siteHost)) {
      internalLinks.push({ href: normalize(target), text: text.slice(0, 80), nofollow });
      if (!text) emptyAnchors++;
      else if (GENERIC.has(text.toLowerCase())) genericAnchors.push(text);
    } else externalLinks.push({ href: target, nofollow });
  });

  // Images
  const imgs = [...doc.querySelectorAll("img")];
  const imgSrc = (i: Element) => i.getAttribute("src") || i.getAttribute("data-src") || i.getAttribute("srcset")?.split(/\s/)[0] || "";
  const images = {
    total: imgs.length,
    missingAlt: imgs.filter((i) => !i.hasAttribute("alt")).map((i) => abs(imgSrc(i)) ?? imgSrc(i)).slice(0, 25),
    noDimensions: imgs.filter((i) => !(i.getAttribute("width") && i.getAttribute("height")) && !/aspect-|h-\d|w-\d/.test(i.getAttribute("class") ?? "")).length,
    lazy: imgs.filter((i) => i.getAttribute("loading") === "lazy").length,
    modern: imgs.filter((i) => /\.(webp|avif)(\?|$)/i.test(imgSrc(i)) || i.closest("picture")?.querySelector('source[type*="webp"], source[type*="avif"]')).length,
    legacy: imgs.filter((i) => /\.(jpe?g|png|gif|bmp)(\?|$)/i.test(imgSrc(i)) && !i.closest("picture")).length,
  };

  // Mixed content (http resources on an https page)
  const mixed = base.protocol === "https:" ? [...doc.querySelectorAll("img[src^='http:'], script[src^='http:'], link[rel='stylesheet'][href^='http:'], iframe[src^='http:'], video[src^='http:'], audio[src^='http:'], source[src^='http:']")].map((e) => e.getAttribute("src") || e.getAttribute("href") || "").slice(0, 10) : [];

  // Scripts & styles
  const allScripts = [...doc.querySelectorAll("script:not([type='application/ld+json'])")];
  const scriptsInfo = {
    external: allScripts.filter((s) => s.getAttribute("src")).length,
    inlineBytes: allScripts.reduce((n, s) => n + Number(s.getAttribute("data-inline-bytes") ?? 0), 0),
    blockingInHead: [...doc.head.querySelectorAll("script[src]")].filter((s) => !s.hasAttribute("async") && !s.hasAttribute("defer") && s.getAttribute("type") !== "module").length,
  };

  const hasMap = !!doc.querySelector("iframe[src*='google.com/maps'], iframe[src*='maps.google'], a[href*='google.com/maps'], a[href*='maps.app.goo.gl'], a[href*='goo.gl/maps']");
  const author =
    meta('meta[name="author" i]') ||
    doc.querySelector('[rel="author"]')?.textContent?.trim() ||
    (nodes.map((n) => n.author).find(Boolean) ? "schema" : null);

  // Text
  const main = doc.querySelector("main") ?? doc.body;
  const clone = main?.cloneNode(true) as HTMLElement | undefined;
  clone?.querySelectorAll("script, style, noscript, template, svg, nav, footer, header").forEach((n) => n.remove());
  let text = (clone?.textContent ?? "").replace(/\s+/g, " ").trim();
  if (text.split(" ").length < 50) text = (doc.body?.textContent ?? "").replace(/\s+/g, " ").trim();
  const wordList = text.split(" ").filter((w) => /[a-z0-9]/i.test(w));
  // Readability from running text only: each paragraph or list item ends a sentence, so headings,
  // buttons and menus don't merge into one endless "sentence".
  const prose = [...(clone?.querySelectorAll("p, li, blockquote, dd, figcaption") ?? [])]
    .map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim())
    .filter((t) => t.split(" ").length >= 4)
    .map((t) => (/[.!?:]$/.test(t) ? t : `${t}.`))
    .join(" ");

  let depth = 0;
  try {
    depth = new URL(url).pathname.split("/").filter(Boolean).length;
  } catch {
    /* keep 0 */
  }

  return {
    url: normalize(url),
    requestedUrl: normalize(raw.sourceURL || url),
    role,
    status: raw.statusCode,
    error: raw.error,
    isHtml: !raw.contentType || /html/i.test(raw.contentType),
    title: doc.querySelector("title")?.textContent?.replace(/\s+/g, " ").trim() || null,
    description: meta('meta[name="description" i]'),
    canonicals: [...doc.querySelectorAll('link[rel="canonical" i]')].map((l) => abs(l.getAttribute("href"))).filter((x): x is string => !!x),
    robots,
    noindex: /noindex/i.test(robots ?? ""),
    nofollow: /nofollow/i.test(robots ?? ""),
    lang: doc.documentElement.getAttribute("lang"),
    viewport: meta('meta[name="viewport" i]'),
    charset: !!doc.querySelector("meta[charset], meta[http-equiv='Content-Type' i]"),
    h1: headings.filter((h) => h.level === 1).map((h) => h.text),
    headings: headings.slice(0, 80),
    headingSkips: skips,
    words: wordList.length,
    text: wordList.slice(0, 5000).join(" "),
    firstWords: wordList.slice(0, 100).join(" "),
    readability: flesch(prose.split(" ").length >= 80 ? prose : text),
    internalLinks,
    externalLinks,
    emptyAnchors,
    genericAnchors,
    images,
    schema: { types: [...types], blocks: scripts.length, invalid, nodes },
    og: { title: meta('meta[property="og:title" i]'), description: meta('meta[property="og:description" i]'), image: meta('meta[property="og:image" i]'), type: meta('meta[property="og:type" i]') },
    twitterCard: meta('meta[name="twitter:card" i]'),
    hreflang: [...doc.querySelectorAll('link[rel="alternate" i][hreflang]')].map((l) => ({ lang: l.getAttribute("hreflang") ?? "", href: abs(l.getAttribute("href")) ?? "" })),
    mixedContent: mixed,
    scripts: scriptsInfo,
    stylesheets: doc.querySelectorAll("link[rel='stylesheet']").length,
    htmlBytes: raw.htmlBytes || (raw.html ?? "").length,
    hasTel,
    hasEmail,
    hasMap,
    author,
    depth,
    textHash: wordList.length > 60 ? hash(wordList.slice(0, 400).join(" ").toLowerCase()) : "",
  };
}
