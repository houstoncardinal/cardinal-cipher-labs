import type { LucideIcon } from "lucide-react";
import { Brain, Building2, Cpu, HardHat, Home, Scale, ShoppingBag, Stethoscope, UtensilsCrossed } from "lucide-react";

export interface Industry {
  name: string;
  href: string;
  icon: LucideIcon;
  blurb: string;
  description: string;
  /** Accent hue as HSL components ("174 62% 34%"), light and dark theme; shared by the menu and homepage tiles */
  accent: string;
  accentDark: string;
}

export const industries: Industry[] = [
  { name: "Healthcare", href: "/houston-medical-website-design", icon: Stethoscope, blurb: "Practice websites & patient experience", description: "Medical practice websites with clear provider pages, appointment requests, accessible design, and privacy-conscious forms.", accent: "174 62% 34%", accentDark: "174 60% 56%" },
  { name: "Legal", href: "/houston-law-firm-website-design", icon: Scale, blurb: "Law firm websites & client intake", description: "Law firm websites with practice-area pages, attorney bios, and intake forms, built with bar advertising rules in mind.", accent: "38 78% 40%", accentDark: "40 85% 62%" },
  { name: "Financial Services", href: "/industry/financial", icon: Building2, blurb: "Secure, credible digital experiences", description: "Websites for accounting firms, advisors, lenders, and fintech, with content workflows built around compliance review.", accent: "152 55% 32%", accentDark: "152 55% 56%" },
  { name: "Technology & SaaS", href: "/industry/technology", icon: Cpu, blurb: "Product marketing & engineering", description: "Marketing sites, pricing and security pages, documentation, and web applications for technology companies.", accent: "230 68% 52%", accentDark: "230 85% 72%" },
  { name: "AI & Automation Companies", href: "/industry/ai-automation", icon: Brain, blurb: "Positioning, demos & trust", description: "Websites that explain AI products clearly, show them working, and make accurate, defensible claims.", accent: "272 58% 48%", accentDark: "272 70% 72%" },
  { name: "Construction", href: "/industry/construction", icon: HardHat, blurb: "Project portfolios & bid requests", description: "Websites for contractors and trades with project portfolios, bid requests, and service-area pages.", accent: "24 85% 46%", accentDark: "28 90% 64%" },
  { name: "E-commerce & Online Sales", href: "/houston-ecommerce-website-design", icon: ShoppingBag, blurb: "Stores, wholesale & subscriptions", description: "Shopify, WooCommerce and custom stores for brands, retailers and wholesalers, with a checkout built to convert and operations that sync.", accent: "8 82% 50%", accentDark: "10 90% 66%" },
  { name: "Restaurants & Hospitality", href: "/houston-restaurant-website-design", icon: UtensilsCrossed, blurb: "Menus, ordering, rooms & events", description: "Websites for restaurants, bars, hotels, venues and caterers, with direct ordering, reservations and event inquiries.", accent: "14 68% 40%", accentDark: "22 80% 62%" },
  { name: "Real Estate", href: "/houston-real-estate-website-design", icon: Home, blurb: "Listings & lead capture", description: "Websites for agents, brokerages and property managers, with listings, neighborhood guides and lead capture.", accent: "205 62% 38%", accentDark: "205 70% 64%" },
];
