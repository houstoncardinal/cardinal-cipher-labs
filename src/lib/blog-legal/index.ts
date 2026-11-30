// Law firm series (published 2026-11-27): website design, SEO and live chat intake for law firms.
// Same editorial rules as blog-data.ts: every statistic cites a checkable source in `sources`;
// legal-ethics points cite the rule text and stay general (not legal advice); Cardinal's prices
// come from services-catalog.ts; no invented clients, results or experiences.
import type { BlogArticle } from "../blog-data";
import lawFirmWebsiteDesign from "./law-firm-website-design";
import seoForLawFirms from "./seo-for-law-firms";
import lawFirmLiveChatIntake from "./law-firm-live-chat-intake";

export const legalGuides: BlogArticle[] = [lawFirmWebsiteDesign, seoForLawFirms, lawFirmLiveChatIntake];
