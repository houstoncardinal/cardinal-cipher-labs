// Blog article types. Article text lives in the blog-*.ts modules and is loaded per page
// (blog-content.ts); listings, sitemaps and dates use the lightweight index (blog-data.ts).
import type { BlogVisual } from "@/components/blog/ArticleVisual";

/** "news": timely analysis, marked up as NewsArticle and listed in news-sitemap.xml */
export type ArticleFormat = "guide" | "news";

export type CoverMotif = "scorecard" | "compare" | "rank" | "bars" | "pins" | "flow" | "chart" | "spark" | "shield";

export interface BlogArticle {
  slug: string;
  /** Defaults to "guide" */
  format?: ArticleFormat;
  title: string;
  /** Shorter title for search results when `title` runs past ~60 characters */
  seoTitle?: string;
  excerpt: string;
  /** Search snippet when `excerpt` runs past ~160 characters */
  seoDescription?: string;
  category: string;
  pillar: string;
  priority: number;
  author: string;
  date: string;
  /** Exact publication time with time zone (ISO 8601), e.g. "2026-12-13T07:00:00-06:00". News articles should set it. */
  publishedAt?: string;
  readTime: string;
  featured: boolean;
  keywords: string[];
  /** Service or landing page this article supports (used for the CTA and contact pre-fill) */
  relatedService?: string;
  sources?: { label: string; url: string }[];
  /** Share image + article cover: a short headline and a graphic motif (see scripts/blog-covers.mjs) */
  cover?: { kicker: string; motif: CoverMotif };
  /** "Key takeaways" box at the top of the article */
  takeaways?: string[];
  /** Shown at the end of the article and emitted as FAQPage structured data */
  faqs?: { question: string; answer: string }[];
  /** Last substantive update, if after `date` */
  updated?: string;
  /**
   * The main topics, as schema.org `about` entities. Link each to its Wikidata page so search
   * engines and AI systems know exactly which concept the article covers (verify the ID first).
   */
  about?: { name: string; sameAs: string }[];
  content: {
    sections: BlogSection[];
    cta: string;
  };
}

export interface BlogSection {
  heading: string;
  /** Paragraphs separated by blank lines */
  body: string;
  highlight?: string;
  bullets?: string[];
  /** An animated graphic shown after the body */
  visual?: BlogVisual;
}

export interface BlogPillar {
  id: string;
  name: string;
  description: string;
}

/** Fields every listing needs: kept in the generated index so pages don't ship article text. */
export const META_KEYS = ["slug", "format", "title", "seoTitle", "excerpt", "seoDescription", "category", "pillar", "priority", "author", "date", "publishedAt", "updated", "readTime", "featured", "relatedService", "cover"] as const;

export type BlogArticleMeta = Pick<BlogArticle, (typeof META_KEYS)[number]> & {
  /** Module that holds the full article, relative to src/lib, without extension */
  source: string;
};
