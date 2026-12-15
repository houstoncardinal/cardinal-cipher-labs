// Turns a finished report into what a business owner needs to act: a written summary, a
// prioritized roadmap (impact × effort), effort labels and a Google-style search preview.
import { CATEGORIES } from "./analyze";
import type { Issue, Report, Severity } from "./types";

export type Effort = "quick" | "moderate" | "involved";
export const EFFORT_LABEL: Record<Effort, string> = { quick: "Quick fix", moderate: "A few hours", involved: "Bigger project" };

/** How much work each check usually takes to fix. Anything unlisted counts as moderate. */
const EFFORT: Record<string, Effort> = {
  "robots-missing": "quick", "robots-blocks-all": "quick", "sitemap-not-declared": "quick", "redirected-urls": "quick", noindex: "quick", "x-robots-noindex": "quick",
  "canonical-multiple": "quick", "canonical-offsite": "quick", "http-redirect": "quick", "host-duplicate": "quick", "lang-missing": "quick", "title-missing": "quick",
  "title-long": "quick", "title-short": "quick", "title-duplicate": "quick", "desc-missing": "quick", "desc-length": "quick", "desc-duplicate": "quick", "h1-missing": "quick",
  "h1-multiple": "quick", "h1-duplicate": "quick", charset: "quick", "kw-gaps": "quick", "broken-links": "quick", "generic-anchors": "quick", "empty-anchors": "quick",
  "internal-nofollow": "quick", "schema-invalid": "quick", "schema-org": "quick", "schema-nap": "quick", "schema-sameas": "quick", viewport: "quick", "no-compression": "quick",
  "ai-bots-blocked": "quick", "llms-txt": "quick", "img-alt": "quick", "img-lazy": "quick", "mixed-content": "quick", hsts: "quick", "no-contact": "quick", "no-privacy": "quick",
  "no-tel": "quick", "og-missing": "quick", "twitter-card": "quick",
  "stale-site": "involved", "url-hygiene": "involved", "kw-no-target": "involved", thin: "involved", readability: "involved", "dup-content": "involved", "heavy-html": "involved",
  "many-scripts": "involved", "slow-server": "involved", "psi-perf": "involved", "cwv-lcp": "involved", "cwv-inp": "involved", "js-content": "involved", "serp-depth": "involved",
};
export const effortOf = (i: Issue): Effort => EFFORT[i.id] ?? "moderate";

export type Roadmap = { now: Issue[]; next: Issue[]; later: Issue[] };
/** This week: anything critical, plus high/medium problems that are quick. Then the rest by weight. */
export function roadmap(r: Report): Roadmap {
  const out: Roadmap = { now: [], next: [], later: [] };
  const place: Record<Severity, Record<Effort, keyof Roadmap>> = {
    critical: { quick: "now", moderate: "now", involved: "now" },
    high: { quick: "now", moderate: "now", involved: "next" },
    medium: { quick: "now", moderate: "next", involved: "later" },
    low: { quick: "next", moderate: "later", involved: "later" },
  };
  for (const i of r.issues) out[place[i.severity][effortOf(i)]].push(i);
  return out;
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
/** Lowercase an area name for mid-sentence use, keeping acronyms ("AI search readiness"). */
const lower = (s: string) => s.toLowerCase().replace(/\bai\b/g, "AI").replace(/\bseo\b/g, "SEO");

/** A short, specific written summary of the results. */
export function summarize(r: Report): string[] {
  const scored = r.categories.filter((c) => c.score != null).sort((a, b) => b.score! - a.score!);
  const strong = scored.filter((c) => c.score! >= 90).slice(0, 2);
  const weak = [...scored].reverse().filter((c) => c.score! < 80).slice(0, 2);
  const critical = r.issues.filter((i) => i.severity === "critical" || i.severity === "high");
  const quick = r.issues.filter((i) => effortOf(i) === "quick" && i.severity !== "low");
  const lines: string[] = [];

  if (r.score >= 90) lines.push(`${r.domain} scores ${r.score}/100, which puts it in great technical shape. The site isn't what's holding your rankings back.`);
  else if (r.score >= 75) lines.push(`${r.domain} scores ${r.score}/100: a solid foundation with specific problems that are likely costing you rankings and leads.`);
  else lines.push(`${r.domain} scores ${r.score}/100. Several problems are working against you in search, and fixing them is the fastest way to more visibility.`);

  if (strong.length && weak.length) lines.push(`Your strongest areas are ${strong.map((c) => `${lower(c.label)} (${c.score})`).join(" and ")}; the biggest gaps are ${weak.map((c) => `${lower(c.label)} (${c.score})`).join(" and ")}.`);
  else if (weak.length) lines.push(`The biggest gaps are ${weak.map((c) => `${lower(c.label)} (${c.score})`).join(" and ")}.`);

  if (critical.length) lines.push(`${critical.length} ${critical.length === 1 ? "issue is" : "issues are"} serious enough to fix first, starting with "${critical[0].title}".`);
  if (quick.length) lines.push(`${quick.length} of the issues are quick fixes (usually under an hour each), so a meaningful part of this score can improve this week.`);

  const js = r.stats.jsDependence;
  const blocked = r.site.robots.bots.filter((b) => !b.allowed && ["OAI-SearchBot", "PerplexityBot", "Bingbot"].includes(b.bot));
  if (js && js.rendered > 150 && js.raw < js.rendered * 0.35) lines.push("Most of your content only appears after JavaScript runs, so ChatGPT, Perplexity and other AI search tools see an almost empty page.");
  else if (blocked.length) lines.push(`Your robots.txt blocks ${blocked.map((b) => b.bot).join(", ")}, which keeps you out of AI search answers.`);
  else lines.push("AI search tools like ChatGPT and Perplexity can read your content, which is a real advantage as more customers search that way.");

  if (r.keyword && r.serp) lines.push(r.serp.ownPosition ? `For "${r.keyword}" you appear at position ${r.serp.ownPosition}.` : `For "${r.keyword}" you aren't in the top ${r.serp.results.length} results yet; the comparison below shows what the sites that rank are doing.`);
  if (r.stats.pagesScanned <= 2) lines.push("We could only find one or two pages. Small sites can rank well, but each service you offer usually deserves its own page.");
  return lines;
}

/** Quick numbers for the summary strip. */
export function keyStats(r: Report) {
  const withDesc = r.stats.pagesScanned - r.stats.missingDescriptions;
  return [
    { label: "Pages checked", value: String(r.stats.pagesScanned), sub: `${r.discovered.toLocaleString()} found on the site` },
    { label: "Checks passed", value: String(r.passes.length), sub: `${r.issues.length} to fix` },
    { label: "Meta descriptions", value: `${pct(withDesc, r.stats.pagesScanned)}%`, sub: "of pages have one" },
    { label: "Structured data", value: `${pct(r.stats.withSchema, r.stats.pagesScanned)}%`, sub: "of pages are marked up" },
    { label: "Image alt text", value: `${r.stats.totalImages ? pct(r.stats.totalImages - r.stats.imagesMissingAlt, r.stats.totalImages) : 100}%`, sub: `of ${r.stats.totalImages} images` },
    { label: "Mobile speed", value: r.speed?.scores.performance != null ? String(Math.round(r.speed.scores.performance * 100)) : "n/a", sub: "PageSpeed score" },
  ];
}

export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

/** Google truncates titles around 600px and descriptions around 920px; approximate in characters. */
export function serpPreview(r: Report) {
  const home = r.pages.find((p) => {
    try {
      return new URL(p.url).pathname === "/";
    } catch {
      return false;
    }
  }) ?? r.pages[0];
  if (!home) return null;
  const cut = (s: string | null, n: number) => (s ? (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s) : null);
  let crumb = r.domain;
  try {
    const u = new URL(home.url);
    crumb = `${u.hostname}${u.pathname === "/" ? "" : u.pathname.replace(/\//g, " › ")}`;
  } catch {
    /* keep domain */
  }
  return {
    url: home.url,
    crumb,
    title: cut(home.title, 60),
    titleCut: (home.title?.length ?? 0) > 60,
    description: cut(home.description, 158),
    descMissing: !home.description,
    ogTitle: home.ogTitle ?? home.title,
    ogDescription: home.ogDescription ?? home.description,
    ogImage: home.ogImage ?? null,
  };
}
