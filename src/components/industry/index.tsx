// Industry pages with their own art direction. Any landing page not listed here (the Houston hub,
// small business) keeps the shared landing layout.
import type { LandingPage } from "@/lib/landing-pages";
import { IndustryShell, type IndustryTheme } from "./kit";
import { medical } from "./themes/medical";
import { legal } from "./themes/legal";
import { financial } from "./themes/financial";
import { technology } from "./themes/technology";
import { ai } from "./themes/ai";
import { construction } from "./themes/construction";
import { restaurant } from "./themes/restaurant";
import { realestate } from "./themes/realestate";
import { ecommerce } from "./themes/ecommerce";

const THEMES: Record<string, IndustryTheme> = {
  "/houston-medical-website-design": medical,
  "/houston-law-firm-website-design": legal,
  "/industry/financial": financial,
  "/industry/technology": technology,
  "/industry/ai-automation": ai,
  "/industry/construction": construction,
  "/houston-restaurant-website-design": restaurant,
  "/houston-real-estate-website-design": realestate,
  "/houston-ecommerce-website-design": ecommerce,
};

export const hasIndustryTheme = (path: string) => path in THEMES;

export function IndustryPage({ page }: { page: LandingPage }) {
  return <IndustryShell page={page} theme={THEMES[page.path]} />;
}
