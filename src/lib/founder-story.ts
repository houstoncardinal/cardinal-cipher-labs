// Hunain Qureshi's professional profile. Used by the founder page (/about/hunain-qureshi),
// the About page, the Houston landing pages and blog author bios.
import { Code2, PenTool, Server, Smartphone, type LucideIcon } from "lucide-react";

export const FOUNDER_PATH = "/about/hunain-qureshi";

export const founder = {
  name: "Hunain Qureshi",
  role: "Founder & CEO, Cardinal Consulting",
  photo: "/team/hunain-qureshi.jpg" as string | undefined,
  /** Verified professional profiles, emitted as schema.org sameAs */
  linkedin: "https://www.linkedin.com/in/hunain-m-qureshi/",
  /** One line under the name on the founder page */
  headline: "Hunain builds systems for businesses: the applications that run the work, the virtual infrastructure they run on, and the design that makes it all feel like one company.",
  /** Author box, landing pages, structured data */
  shortBio:
    "Hunain Qureshi founded Cardinal Consulting in Houston in 2020. He builds systems for businesses: custom web and mobile applications, the virtualized infrastructure they run on, and the graphic design that ties them together.",
  facts: [
    { label: "Based in", value: "Houston, TX" },
    { label: "Founded", value: "Cardinal Consulting, 2020" },
    { label: "Focus", value: "Systems & applications" },
  ],
  quote: "Most businesses don't need another tool. They need one system that brings customers in, runs the work and keeps running.",
};

export type Discipline = { icon: LucideIcon; title: string; body: string; covers: string[]; href: string; cta: string };

/** The four disciplines, designed and built as one system. */
export const disciplines: Discipline[] = [
  {
    icon: Code2,
    title: "Systems",
    body: "Connected business systems with the website at the front: lead capture, CRM, booking and the integrations and automations that move data between them.",
    covers: ["Custom websites & platforms", "Integrations & automation", "Technical SEO"],
    href: "/services/web-development",
    cta: "Web development",
  },
  {
    icon: Smartphone,
    title: "Applications",
    body: "Web and mobile applications that run the work: client portals, dashboards, scheduling and internal tools that replace spreadsheets and manual steps.",
    covers: ["iOS, Android & web apps", "Portals & dashboards", "Internal tools"],
    href: "/services/mobile-apps",
    cta: "App development",
  },
  {
    icon: Server,
    title: "Virtualization",
    body: "The environments those systems run on: virtual servers, containers and cloud hosting, set up to be secure, backed up and easy to scale.",
    covers: ["Virtual machines & containers", "Cloud hosting & migration", "Backups, monitoring & security"],
    href: "/services/technical-consulting",
    cta: "Cloud & infrastructure",
  },
  {
    icon: PenTool,
    title: "Graphic design",
    body: "Brand identity and interface design that make the site and the app feel like the same company, from the logo to the last button on the screen.",
    covers: ["Logos & brand systems", "Flyers, brochures & ads", "UX/UI design"],
    href: "/services/graphic-design",
    cta: "Graphic design",
  },
];

/** How he runs a build. */
export const principles = [
  { title: "Systems before screens", body: "Every project starts by mapping how customers find you, what they do next and what your team does after. The design follows the system." },
  { title: "One build, one team", body: "Design, development and infrastructure happen side by side, so what you approve is what ships, with nothing lost between vendors." },
  { title: "Fixed scope, in writing", body: "Price, deliverables and timeline are agreed before work begins. You always know what you're getting and when." },
  { title: "Built to keep working", body: "Maintainable code on secure, monitored, backed-up infrastructure, so the system keeps running and growing long after launch." },
];
