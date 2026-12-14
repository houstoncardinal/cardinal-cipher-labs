// Every article with its full text, newest guides first. Used at build time only
// (scripts/blog-index.mjs builds the listing index from it); the site never imports this file.
import type { BlogArticle } from "./blog-types";
import { houstonGuides } from "./blog-houston-guides";
import { serviceGuidesBuild } from "./blog-service-guides-build";
import { serviceGuidesGrow } from "./blog-service-guides-grow";
import { latestNews, newsArticles } from "./blog-news";
import { seoGuides } from "./blog-seo";
import { legalGuides } from "./blog-legal";
import { coreArticles } from "./blog-core";

export const allArticles: BlogArticle[] = [...latestNews, ...legalGuides, ...seoGuides, ...newsArticles, ...serviceGuidesBuild, ...serviceGuidesGrow, ...houstonGuides, ...coreArticles];
