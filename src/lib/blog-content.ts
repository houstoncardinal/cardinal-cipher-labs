// Loads an article's full text on demand, so each article ships as its own small file instead of
// inside the JavaScript every visitor downloads.
//
// Pre-rendering (scripts/prerender.mjs) and the browser (main.tsx) both call preloadForPath()
// before rendering a /blog/<slug> page, so the text is already cached and the page renders in one
// pass: full HTML for search engines, and hydration with no mismatch for visitors.
import { useEffect, useState } from "react";
import { articles, type BlogArticle } from "./blog-data";

// Must match the `sources` list in scripts/blog-index.mjs
const modules = import.meta.glob<Record<string, unknown>>([
  "./blog-seo/*.ts",
  "./blog-legal/*.ts",
  "!./blog-seo/index.ts",
  "!./blog-legal/index.ts",
  "./blog-news.ts",
  "./blog-houston-guides.ts",
  "./blog-service-guides-build.ts",
  "./blog-service-guides-grow.ts",
  "./blog-core.ts",
]);

const cache = new Map<string, BlogArticle>();
const pending = new Map<string, Promise<BlogArticle | undefined>>();

const isArticle = (v: unknown): v is BlogArticle =>
  !!v && typeof v === "object" && typeof (v as BlogArticle).slug === "string" && !!(v as BlogArticle).content;

export function cachedArticle(slug: string | undefined) {
  return slug ? cache.get(slug) : undefined;
}

export function loadArticle(slug: string): Promise<BlogArticle | undefined> {
  const hit = cache.get(slug);
  if (hit) return Promise.resolve(hit);
  const meta = articles.find((a) => a.slug === slug);
  const load = meta && modules[`./${meta.source}.ts`];
  if (!load) return Promise.resolve(undefined);
  if (!pending.has(slug)) {
    pending.set(
      slug,
      load().then((mod) => {
        // A module can hold several articles: cache them all
        for (const value of Object.values(mod)) for (const item of Array.isArray(value) ? value : [value]) if (isArticle(item)) cache.set(item.slug, item);
        pending.delete(slug);
        return cache.get(slug);
      }),
    );
  }
  return pending.get(slug)!;
}

/** Load whatever the page at `path` needs before it renders. Resolves immediately for other pages. */
export async function preloadForPath(path: string) {
  const slug = path.match(/^\/blog\/([^/?#]+)\/?$/)?.[1];
  if (slug) await loadArticle(decodeURIComponent(slug));
}

/** The article's full text: immediately when cached, otherwise after it loads (client navigation). */
export function useArticle(slug: string | undefined) {
  const [, setLoaded] = useState(0);
  const article = cachedArticle(slug);
  useEffect(() => {
    if (!slug || cachedArticle(slug)) return;
    let live = true;
    loadArticle(slug).then(() => live && setLoaded((n) => n + 1));
    return () => {
      live = false;
    };
  }, [slug]);
  return article;
}
