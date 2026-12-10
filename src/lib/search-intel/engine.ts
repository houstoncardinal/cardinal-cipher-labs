// The insights engine: turns synced Search Console, Analytics, crawl, speed and indexing data
// into a ranked list of problems, opportunities and wins, each with concrete steps to fix.
// Pure functions with no browser or server dependencies: used by the Netlify sync function and
// by the /admin Site health tools.
import type {
  CrawlSnapshot,
  Ga4Snapshot,
  GaMetrics,
  GscSnapshot,
  InsightDraft,
  InspectionSnapshot,
  Metrics,
  Severity,
  SpeedSnapshot,
} from "./types";

export const BRAND = /cardinal/i;
const AI_SOURCE = /chatgpt|openai|perplexity|gemini|bard|copilot|claude\.ai|anthropic|you\.com|phind|deepseek|meta\.ai/i;

/** Typical organic click-through rate by position (conservative industry averages). */
export function expectedCtr(position: number) {
  const curve = [0.27, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.017];
  const p = Math.max(1, Math.round(position));
  if (p <= 10) return curve[p - 1];
  if (p <= 20) return 0.01;
  return 0.003;
}

export const pct = (n: number, digits = 1) => `${(n * 100).toFixed(n > 0 && n < 0.01 ? 2 : digits)}%`;
export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
export const pos = (n: number) => n.toFixed(1);
export const change = (cur: number, prev: number) => (prev ? (cur - prev) / prev : cur ? 1 : 0);
export function pathOf(url: string) {
  try {
    const u = new URL(url);
    return u.pathname + u.search || "/";
  } catch {
    return url;
  }
}
const perMonth = (n28: number) => Math.round((n28 * 30) / 28);
const sev = (impact: number, high: number, medium: number): Severity => (impact >= high ? "high" : impact >= medium ? "medium" : "low");
const slug = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim().slice(0, 160);

// ── Search Console ───────────────────────────────────────────────────────────────────────────────
export function gscInsights(d: GscSnapshot, tracked: string[] = []): InsightDraft[] {
  const out: InsightDraft[] = [];
  const tracked_ = new Set(tracked.map(slug));
  const topPageFor = new Map<string, { page: string } & Metrics>();
  for (const r of d.queryPages) {
    const cur = topPageFor.get(r.query);
    if (!cur || r.impressions > cur.impressions) topPageFor.set(r.query, r);
  }
  const pageOf = (q: string) => topPageFor.get(q)?.page ?? null;

  // Site-wide trend (28 days vs the 28 before)
  const { cur, prev } = d.totals;
  const clicksChange = change(cur.clicks, prev.clicks);
  if (prev.clicks >= 20 && clicksChange <= -0.2) {
    out.push({
      key: "gsc:trend:clicks-down",
      category: "problem",
      kind: "traffic-drop",
      severity: clicksChange <= -0.4 ? "critical" : "high",
      title: `Clicks from Google are down ${pct(-clicksChange, 0)}`,
      detail: `${fmt(cur.clicks)} clicks in the last 28 days vs ${fmt(prev.clicks)} the 28 days before. Impressions ${change(cur.impressions, prev.impressions) >= 0 ? "rose" : "fell"} ${pct(Math.abs(change(cur.impressions, prev.impressions)), 0)} and average position moved from ${pos(prev.position)} to ${pos(cur.position)}.`,
      fix: [
        "Open the Pages section below and sort by change to see which pages lost the most.",
        "Run Index coverage in Site health to make sure the important pages are still indexed.",
        "Check Search Console for manual actions and security issues.",
        "Review anything deployed in the last 4 weeks: titles, redirects, robots.txt, noindex tags, removed pages.",
      ],
      metrics: { clicks: cur.clicks, prevClicks: prev.clicks, change: clicksChange },
      impact: prev.clicks - cur.clicks,
    });
  } else if (prev.clicks >= 10 && clicksChange >= 0.2) {
    out.push({
      key: "gsc:trend:clicks-up",
      category: "win",
      kind: "traffic-growth",
      severity: "info",
      title: `Clicks from Google are up ${pct(clicksChange, 0)}`,
      detail: `${fmt(cur.clicks)} clicks in the last 28 days vs ${fmt(prev.clicks)} the 28 days before.`,
      fix: ["See which queries and pages grew in Search performance and double down: add internal links to the winners and expand them."],
      metrics: { clicks: cur.clicks, prevClicks: prev.clicks, change: clicksChange },
    });
  }

  // Sudden drop: last 7 days vs the 7 before
  if (d.daily.length >= 14) {
    const last = d.daily.slice(-7).reduce((s, r) => s + r.clicks, 0);
    const before = d.daily.slice(-14, -7).reduce((s, r) => s + r.clicks, 0);
    if (before >= 10 && last <= before * 0.6) {
      out.push({
        key: "gsc:trend:sudden-drop",
        category: "problem",
        kind: "sudden-drop",
        severity: "critical",
        title: `Sudden drop: clicks fell ${pct(1 - last / before, 0)} in the last week`,
        detail: `${fmt(last)} clicks in the latest 7 days vs ${fmt(before)} the week before. Drops this fast usually mean a technical problem, a lost page or a Google update.`,
        fix: [
          "Run Index coverage and the Site audit in Site health right away.",
          "Check robots.txt, the sitemap and that key pages return 200 and are not set to noindex.",
          "Check Search Console for manual actions, security issues and crawl errors.",
          "Compare with Google's ranking update history (status.search.google.com) for the same dates.",
        ],
        metrics: { last7: last, prev7: before },
        impact: before - last,
      });
    }
  }

  // Low CTR on page one
  const lowCtr = d.queries
    .filter((q) => q.position <= 10 && q.impressions >= 40 && q.ctr < expectedCtr(q.position) * 0.5)
    .map((q) => ({ q, impact: perMonth(q.impressions * (expectedCtr(q.position) - q.ctr)) }))
    .filter((x) => x.impact >= 2)
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 15);
  for (const { q, impact } of lowCtr) {
    const page = pageOf(q.query);
    out.push({
      key: `gsc:low-ctr:${slug(q.query)}`,
      category: "opportunity",
      kind: "low-ctr",
      severity: sev(impact, 20, 6),
      title: `Few people click your result for “${q.query}”`,
      detail: `You show on page one (position ${pos(q.position)}) and appear ${fmt(perMonth(q.impressions))} times a month, but only ${pct(q.ctr)} click. Results at that position typically get about ${pct(expectedCtr(q.position), 0)}.`,
      fix: [
        `Rewrite the title tag${page ? ` of ${pathOf(page)}` : ""} to lead with the words people search: “${q.query}”, plus a clear benefit (price, speed, location).`,
        "Rewrite the meta description as a promise and a call to action, about 150 characters.",
        "Search the query yourself: if ads, a map pack or AI answers push you down, compete with your Google Business Profile and FAQ content.",
        "Re-check in 2 to 4 weeks; Google needs a recrawl to show the new title.",
      ],
      page,
      query: q.query,
      metrics: { impressions: q.impressions, clicks: q.clicks, ctr: q.ctr, position: q.position },
      impact,
    });
  }

  // Striking distance: positions 8–20
  const flaggedLowCtr = new Set(lowCtr.map((x) => x.q.query));
  const striking = d.queries
    .filter((q) => q.position > 7.5 && q.position <= 20 && q.impressions >= 20 && !flaggedLowCtr.has(q.query))
    .map((q) => ({ q, impact: perMonth(q.impressions * Math.max(0, 0.1 - q.ctr)) }))
    .filter((x) => x.impact >= 2 || tracked_.has(slug(x.q.query)))
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 12);
  for (const { q, impact } of striking) {
    const page = pageOf(q.query);
    const isTracked = tracked_.has(slug(q.query));
    out.push({
      key: `gsc:striking:${slug(q.query)}`,
      category: "opportunity",
      kind: "striking-distance",
      severity: isTracked ? "high" : sev(impact, 25, 8),
      title: `Close to the top: “${q.query}” is at position ${pos(q.position)}`,
      detail: `${fmt(perMonth(q.impressions))} impressions a month. Moving into the top 3 could add about ${fmt(impact)} clicks a month${isTracked ? ". This is one of your tracked keywords" : ""}.`,
      fix: [
        `Add a section${page ? ` to ${pathOf(page)}` : ""} that answers “${q.query}” directly, with the phrase in an H2 and a short, factual answer first.`,
        "Add 2 to 3 internal links to that page from related pages, using anchor text close to the query.",
        "Refresh the page: newer examples, prices, FAQs and an updated date.",
        "Earn one or two relevant links or mentions (client sites, local directories, partners).",
      ],
      page,
      query: q.query,
      metrics: { impressions: q.impressions, clicks: q.clicks, ctr: q.ctr, position: q.position },
      impact,
    });
  }

  // Tracked keywords
  for (const k of tracked) {
    const q = d.queries.find((r) => slug(r.query) === slug(k));
    if (!q) {
      out.push({
        key: `gsc:keyword:${slug(k)}`,
        category: "opportunity",
        kind: "keyword-missing",
        severity: "medium",
        title: `Not ranking yet for “${k}”`,
        detail: "This tracked keyword had no impressions in the last 28 days (or it's outside the top 500 queries).",
        fix: [
          `Make sure one page clearly targets “${k}” in its title, H1, first paragraph and URL.`,
          "Link to that page from the homepage and related service pages.",
          "Strengthen local signals: Google Business Profile, reviews, and consistent listings (see Search growth).",
        ],
        query: k,
      });
    } else if (q.position <= 3) {
      out.push({
        key: `gsc:keyword:${slug(k)}`,
        category: "win",
        kind: "keyword-top3",
        severity: "info",
        title: `Top 3 for “${k}” (position ${pos(q.position)})`,
        detail: `${fmt(q.clicks)} clicks and ${fmt(q.impressions)} impressions in the last 28 days.`,
        fix: ["Protect it: keep the page fresh, fast and well linked, and keep earning reviews."],
        query: k,
        page: pageOf(q.query),
        metrics: { position: q.position, clicks: q.clicks, impressions: q.impressions },
      });
    }
  }

  // Declining pages
  const declining = d.pages
    .filter((p) => p.prev && p.prev.clicks >= 8 && p.clicks <= p.prev.clicks * 0.7 && p.prev.clicks - p.clicks >= 5)
    .sort((a, b) => b.prev!.clicks - b.clicks - (a.prev!.clicks - a.clicks))
    .slice(0, 12);
  for (const p of declining) {
    const was = p.prev!;
    const lost = was.clicks - p.clicks;
    const slipped = p.position - was.position >= 1.5;
    const demand = !slipped && p.impressions <= was.impressions * 0.7;
    const why = slipped
      ? `Rankings slipped from ${pos(was.position)} to ${pos(p.position)}.`
      : demand
        ? `Impressions fell from ${fmt(was.impressions)} to ${fmt(p.impressions)} at a similar position, so fewer people searched.`
        : `Fewer people clicked: CTR went from ${pct(was.ctr)} to ${pct(p.ctr)}.`;
    out.push({
      key: `gsc:declining:${pathOf(p.page)}`,
      category: "problem",
      kind: "page-decline",
      severity: sev(lost, 30, 10),
      title: `${pathOf(p.page)} lost ${pct(1 - p.clicks / was.clicks, 0)} of its Google clicks`,
      detail: `${fmt(was.clicks)} → ${fmt(p.clicks)} clicks (28 days vs the 28 before). ${why}`,
      fix: slipped
        ? [
            "Search its main queries and study what now outranks you: depth, freshness, format.",
            "Update the page with fuller answers, current examples and an updated date.",
            "Inspect the URL in Site health to confirm it's indexed with the right canonical.",
            "Add internal links to it from newer pages.",
          ]
        : demand
          ? ["Check Google Trends for seasonality.", "Broaden the page to cover related searches people still make.", "Promote it through other channels while demand is low."]
          : ["Check how Google shows your title and description now; rewrite them if they were changed or truncated.", "Look for new ads, map packs or AI answers above you and respond with richer content."],
      page: p.page,
      metrics: { clicks: p.clicks, prevClicks: was.clicks, position: p.position, prevPosition: was.position },
      impact: perMonth(lost),
    });
  }

  // Rising queries
  const rising = d.queries
    .filter((q) => (!q.prev || q.prev.impressions < 5) && q.impressions >= 15 && !BRAND.test(q.query))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10);
  for (const q of rising) {
    out.push({
      key: `gsc:rising:${slug(q.query)}`,
      category: "opportunity",
      kind: "rising-query",
      severity: q.impressions >= 60 ? "medium" : "low",
      title: `New search demand: “${q.query}”`,
      detail: `${fmt(q.impressions)} impressions in the last 28 days and almost none before. You're at position ${pos(q.position)}.`,
      fix: [
        "If no page answers this search directly, add a section or write a focused article for it.",
        "Use the exact wording in a heading and link to it from a related page.",
      ],
      query: q.query,
      page: pageOf(q.query),
      metrics: { impressions: q.impressions, position: q.position },
      impact: perMonth(q.impressions * 0.05),
    });
  }

  // Cannibalization: two or more of your pages compete for one query
  const byQuery = new Map<string, ({ page: string } & Metrics)[]>();
  for (const r of d.queryPages) byQuery.set(r.query, [...(byQuery.get(r.query) ?? []), r]);
  const cannibal = [...byQuery.entries()]
    .map(([query, rows]) => {
      const total = rows.reduce((s, r) => s + r.impressions, 0);
      const competing = rows.filter((r) => r.impressions >= 10 && r.impressions / total >= 0.2).sort((a, b) => b.impressions - a.impressions);
      return { query, total, competing };
    })
    .filter((x) => x.total >= 30 && x.competing.length >= 2 && !BRAND.test(x.query))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
  for (const c of cannibal) {
    const best = [...c.competing].sort((a, b) => a.position - b.position)[0];
    out.push({
      key: `gsc:cannibal:${slug(c.query)}`,
      category: "problem",
      kind: "cannibalization",
      severity: c.total >= 200 ? "high" : "medium",
      title: `${c.competing.length} of your pages compete for “${c.query}”`,
      detail: `Google splits ${fmt(c.total)} impressions between ${c.competing.map((r) => `${pathOf(r.page)} (#${pos(r.position)})`).join(", ")}. Splitting signals usually keeps both lower.`,
      fix: [
        `Pick one page to rank (likely ${pathOf(best.page)}) and make it the clear match: query in the title and H1.`,
        "On the other pages, link to it with the query as anchor text and shift their focus to a different angle.",
        "If the pages say the same thing, merge them and 301-redirect the weaker one.",
      ],
      query: c.query,
      page: best.page,
      metrics: { impressions: c.total, pages: c.competing.map((r) => pathOf(r.page)).join("\n") },
      impact: perMonth(c.total * 0.03),
    });
  }

  // Pages that show but never get clicked
  for (const p of d.pages.filter((p) => p.impressions >= 100 && p.clicks === 0 && p.position <= 15).slice(0, 8)) {
    out.push({
      key: `gsc:zero-click:${pathOf(p.page)}`,
      category: "opportunity",
      kind: "zero-clicks",
      severity: "medium",
      title: `${pathOf(p.page)} gets impressions but zero clicks`,
      detail: `${fmt(p.impressions)} impressions at position ${pos(p.position)} in the last 28 days, and no clicks.`,
      fix: [
        "Check which queries it shows for (Search performance → Pages) and whether the page really answers them.",
        "Rewrite its title and description for those queries, or retarget the page.",
      ],
      page: p.page,
      metrics: { impressions: p.impressions, position: p.position },
      impact: perMonth(p.impressions * expectedCtr(p.position) * 0.5),
    });
  }

  // Mobile vs desktop
  const mobile = d.devices.find((r) => r.device === "MOBILE");
  const desktop = d.devices.find((r) => r.device === "DESKTOP");
  if (mobile && desktop && mobile.impressions >= 50 && desktop.impressions >= 50) {
    if (mobile.position - desktop.position >= 3 || mobile.ctr < desktop.ctr * 0.5) {
      out.push({
        key: "gsc:device-gap",
        category: "problem",
        kind: "mobile-gap",
        severity: "medium",
        title: "You perform worse on phones than on computers",
        detail: `Mobile: position ${pos(mobile.position)}, CTR ${pct(mobile.ctr)}. Desktop: position ${pos(desktop.position)}, CTR ${pct(desktop.ctr)}.`,
        fix: [
          "Run Speed & Core Web Vitals (mobile) in Site health and fix the slowest pages first.",
          "Check the key pages on a real phone: text size, tap targets, pop-ups and layout shifts.",
        ],
        metrics: { mobilePosition: mobile.position, desktopPosition: desktop.position, mobileCtr: mobile.ctr, desktopCtr: desktop.ctr },
      });
    }
  }

  // Sitemaps
  if (!d.sitemaps.length) {
    out.push({
      key: "gsc:sitemap:none",
      category: "problem",
      kind: "sitemap",
      severity: "high",
      title: "No sitemap submitted to Search Console",
      detail: "Google finds new and updated pages faster with a sitemap.",
      fix: ["In Search Console → Sitemaps, submit https://www.visitcardinal.com/sitemap.xml."],
    });
  }
  for (const s of d.sitemaps) {
    const stale = s.lastDownloaded && Date.now() - new Date(s.lastDownloaded).getTime() > 14 * 86_400_000;
    if (s.errors || s.warnings || stale) {
      out.push({
        key: `gsc:sitemap:${s.path}`,
        category: "problem",
        kind: "sitemap",
        severity: s.errors ? "high" : "medium",
        title: s.errors ? `Sitemap has ${s.errors} error${s.errors > 1 ? "s" : ""}` : s.warnings ? `Sitemap has ${s.warnings} warning${s.warnings > 1 ? "s" : ""}` : "Google hasn't read your sitemap in 2+ weeks",
        detail: `${s.path} · ${s.submitted} URLs submitted${s.lastDownloaded ? ` · last read ${new Date(s.lastDownloaded).toLocaleDateString("en-US")}` : ""}.`,
        fix: ["Open the sitemap report in Search Console for the exact errors.", "Make sure every URL in it returns 200, is canonical and isn't noindexed.", "Resubmit the sitemap after fixing."],
        metrics: { errors: s.errors, warnings: s.warnings, submitted: s.submitted },
      });
    }
  }

  // Biggest winners
  const winners = d.queries
    .filter((q) => !BRAND.test(q.query) && q.prev && q.clicks >= 5 && q.clicks >= q.prev.clicks * 1.5 && q.clicks - q.prev.clicks >= 3)
    .sort((a, b) => b.clicks - b.prev!.clicks - (a.clicks - a.prev!.clicks))
    .slice(0, 5);
  for (const q of winners) {
    out.push({
      key: `gsc:winner:${slug(q.query)}`,
      category: "win",
      kind: "query-growth",
      severity: "info",
      title: `“${q.query}” is growing: ${fmt(q.prev!.clicks)} → ${fmt(q.clicks)} clicks`,
      detail: `Position ${pos(q.prev!.position)} → ${pos(q.position)}.`,
      fix: ["Keep momentum: link to the ranking page from more pages and expand it with related questions."],
      query: q.query,
      page: pageOf(q.query),
      metrics: { clicks: q.clicks, prevClicks: q.prev!.clicks },
    });
  }

  return out;
}

// ── Google Analytics 4 ───────────────────────────────────────────────────────────────────────────
const convRate = (m: GaMetrics) => (m.sessions ? m.keyEvents / m.sessions : 0);

export function ga4Insights(d: Ga4Snapshot): InsightDraft[] {
  const out: InsightDraft[] = [];
  const { cur, prev } = d.totals;

  const s = change(cur.sessions, prev.sessions);
  if (prev.sessions >= 30 && Math.abs(s) >= 0.2) {
    out.push({
      key: "ga4:trend:sessions",
      category: s < 0 ? "problem" : "win",
      kind: s < 0 ? "traffic-drop" : "traffic-growth",
      severity: s < 0 ? (s <= -0.4 ? "high" : "medium") : "info",
      title: `Website visits ${s < 0 ? "down" : "up"} ${pct(Math.abs(s), 0)}`,
      detail: `${fmt(cur.sessions)} visits in the last 28 days vs ${fmt(prev.sessions)} before. See Website traffic → Channels for where the change came from.`,
      fix: s < 0 ? ["Compare channels to find the source of the drop (organic, direct, referral, social).", "If organic fell, check the Search Console insights for the cause."] : ["Find the channel that grew and invest more in it."],
      metrics: { sessions: cur.sessions, prevSessions: prev.sessions },
      impact: s < 0 ? prev.sessions - cur.sessions : null,
    });
  }

  const organic = d.channels.find((c) => c.channel === "Organic Search");
  if (organic?.prev && organic.prev.sessions >= 20) {
    const o = change(organic.sessions, organic.prev.sessions);
    if (o <= -0.25) {
      out.push({
        key: "ga4:trend:organic",
        category: "problem",
        kind: "organic-drop",
        severity: "high",
        title: `Visits from Google search down ${pct(-o, 0)}`,
        detail: `${fmt(organic.sessions)} organic visits vs ${fmt(organic.prev.sessions)} the 28 days before.`,
        fix: ["Open Search performance to find the pages and queries that lost clicks.", "Run Index coverage in Site health."],
        metrics: { sessions: organic.sessions, prevSessions: organic.prev.sessions },
        impact: organic.prev.sessions - organic.sessions,
      });
    }
  }

  // Conversion tracking
  const leadEvent = d.events.find((e) => e.event === "generate_lead");
  if (cur.keyEvents === 0 && leadEvent && leadEvent.count > 0) {
    out.push({
      key: "ga4:tracking:key-event",
      category: "problem",
      kind: "tracking",
      severity: "high",
      title: "Leads aren't counted as conversions in Google Analytics",
      detail: `The site sent ${fmt(leadEvent.count)} “generate_lead” events in the last 28 days, but none are marked as key events, so GA4 and Google Ads can't see which pages and channels bring leads.`,
      fix: ["In GA4 → Admin → Data display → Events, turn on “Mark as key event” for generate_lead.", "Conversions start counting from that moment; re-sync in a few days."],
      metrics: { events: leadEvent.count },
    });
  } else if (!leadEvent && cur.sessions >= 150) {
    out.push({
      key: "ga4:tracking:no-leads",
      category: "problem",
      kind: "tracking",
      severity: "medium",
      title: "No lead events recorded in 28 days",
      detail: `${fmt(cur.sessions)} visits and no “generate_lead” events. Either nobody submitted a form, or form tracking stopped working.`,
      fix: ["Submit a test lead on the contact page and check GA4 → Reports → Realtime for generate_lead.", "Compare with the Leads page in this admin."],
    });
  }

  // Landing pages
  const siteEr = cur.sessions ? cur.engagedSessions / cur.sessions : 0;
  const siteConv = convRate(cur);
  for (const p of d.landingPages.filter((p) => p.sessions >= 20 && p.engagementRate < Math.min(0.45, siteEr * 0.7)).slice(0, 10)) {
    out.push({
      key: `ga4:engagement:${p.page}`,
      category: "problem",
      kind: "low-engagement",
      severity: p.sessions >= 100 ? "high" : "medium",
      title: `Visitors leave ${p.page === "/" ? "your homepage" : p.page} quickly`,
      detail: `Only ${pct(p.engagementRate, 0)} of ${fmt(p.sessions)} visits are engaged (site average ${pct(siteEr, 0)}).`,
      fix: [
        "Make the first screen match why people arrived: the search they made or the ad they clicked.",
        "Put a clear next step above the fold (call, quote, book).",
        "Check its mobile speed in Site health; slow pages lose visitors before they load.",
      ],
      page: p.page,
      metrics: { sessions: p.sessions, engagementRate: p.engagementRate, siteRate: siteEr },
      impact: Math.round(p.sessions * (siteEr - p.engagementRate)),
    });
  }
  if (cur.keyEvents > 0) {
    for (const p of d.landingPages.filter((p) => p.sessions >= 40 && p.keyEvents === 0).slice(0, 8)) {
      out.push({
        key: `ga4:no-conversions:${p.page}`,
        category: "opportunity",
        kind: "no-conversions",
        severity: p.sessions >= 150 ? "high" : "medium",
        title: `${p.page === "/" ? "Your homepage" : p.page} gets traffic but no leads`,
        detail: `${fmt(p.sessions)} visits in 28 days and no key events. At your site's average rate (${pct(siteConv)}), it would bring about ${(p.sessions * siteConv).toFixed(1)} leads.`,
        fix: [
          "Add a relevant call to action in the content and at the end (quote, call, free consultation).",
          "Link to the matching service page and pricing.",
          "Show proof near the CTA: results, client logos, reviews.",
        ],
        page: p.page,
        metrics: { sessions: p.sessions },
        impact: Math.round(p.sessions * siteConv * 10) / 10,
      });
    }
    for (const p of d.landingPages.filter((p) => p.keyEvents >= 2 && convRate(p) >= siteConv * 2).slice(0, 5)) {
      out.push({
        key: `ga4:converter:${p.page}`,
        category: "win",
        kind: "top-converter",
        severity: "info",
        title: `${p.page} converts at ${pct(convRate(p))}`,
        detail: `${fmt(p.keyEvents)} leads from ${fmt(p.sessions)} visits, ${(convRate(p) / (siteConv || 1)).toFixed(1)}× your site average.`,
        fix: ["Send more traffic here: internal links from popular pages, ads, and social posts.", "Copy what works on this page to similar pages."],
        page: p.page,
        metrics: { sessions: p.sessions, keyEvents: p.keyEvents },
      });
    }
  }

  // Broken pages people hit
  for (const n of d.notFound.filter((n) => n.views >= 2).slice(0, 10)) {
    out.push({
      key: `ga4:404:${n.path}`,
      category: "problem",
      kind: "not-found",
      severity: n.views >= 20 ? "high" : n.views >= 5 ? "medium" : "low",
      title: `Visitors hit a missing page: ${n.path}`,
      detail: `${fmt(n.views)} views of the “Page not found” screen at this address in 28 days.`,
      fix: [
        `Add a 301 redirect from ${n.path} to the closest live page (scripts/prerender.mjs writes the _redirects file).`,
        "Find and fix the link that points there (old ads, emails, other sites, or a typo in your own pages).",
      ],
      page: n.path,
      metrics: { views: n.views },
      impact: n.views,
    });
  }

  // AI assistants
  const ai = d.sources.filter((r) => AI_SOURCE.test(r.source));
  const aiSessions = ai.reduce((s, r) => s + r.sessions, 0);
  if (aiSessions > 0) {
    out.push({
      key: "ga4:ai-referrals",
      category: "win",
      kind: "ai-referrals",
      severity: "info",
      title: `AI assistants sent ${fmt(aiSessions)} visits`,
      detail: `From ${ai.map((r) => `${r.source} (${fmt(r.sessions)})`).join(", ")} in the last 28 days.`,
      fix: ["Keep pages that get cited factual and up to date: prices, services, locations and FAQs.", "Note which pages they land on and strengthen those."],
      metrics: { sessions: aiSessions },
    });
  } else if (cur.sessions >= 200) {
    out.push({
      key: "ga4:ai-referrals",
      category: "opportunity",
      kind: "ai-referrals",
      severity: "low",
      title: "No visits from AI assistants yet",
      detail: "ChatGPT, Perplexity, Gemini and Copilot didn't send visits in the last 28 days.",
      fix: [
        "Make sure Bing Places and Bing Webmaster Tools are set up (ChatGPT and Copilot search use Bing).",
        "Publish clear, quotable facts: services, prices, locations, founder and FAQs.",
        "Earn mentions on lists and directories AI tools read (Clutch, local business lists).",
      ],
    });
  }

  // Mobile engagement
  const m = d.devices.find((r) => r.device === "mobile");
  const dt = d.devices.find((r) => r.device === "desktop");
  if (m && dt && m.sessions >= 30 && dt.sessions >= 30 && m.engagementRate < dt.engagementRate * 0.75) {
    out.push({
      key: "ga4:mobile-engagement",
      category: "problem",
      kind: "mobile-gap",
      severity: "medium",
      title: "Phone visitors engage much less than desktop visitors",
      detail: `Engaged: ${pct(m.engagementRate, 0)} on mobile vs ${pct(dt.engagementRate, 0)} on desktop.`,
      fix: ["Test your top landing pages on a phone: speed, layout, pop-ups, tap targets.", "Run Speed & Core Web Vitals (mobile) in Site health."],
      metrics: { mobile: m.engagementRate, desktop: dt.engagementRate },
    });
  }

  return out;
}

// ── Site audit (crawl) ───────────────────────────────────────────────────────────────────────────
type Rule = { id: string; severity: Severity; category?: "problem" | "opportunity"; title: (n: number) => string; detail: string; fix: string[] };

export function crawlInsights(c: CrawlSnapshot): InsightDraft[] {
  const out: InsightDraft[] = [];
  const hits = new Map<string, string[]>();
  const hit = (rule: string, path: string) => hits.set(rule, [...(hits.get(rule) ?? []), path]);
  const norm = (u: string) => u.replace(/\/$/, "").replace(/^https?:\/\/(www\.)?/, "");

  const titles = new Map<string, string[]>();
  const descs = new Map<string, string[]>();
  for (const p of c.pages) {
    const path = pathOf(p.url);
    if (p.status !== 200) {
      hit("status", `${path} (${p.status || "no response"})`);
      continue;
    }
    if (p.robots && /noindex/i.test(p.robots)) hit("noindex", path);
    if (!p.title) hit("no-title", path);
    else {
      if (p.title.length > 65) hit("long-title", path);
      if (p.title.length < 25) hit("short-title", path);
      titles.set(p.title, [...(titles.get(p.title) ?? []), path]);
    }
    if (!p.description) hit("no-desc", path);
    else {
      if (p.description.length > 165) hit("long-desc", path);
      if (p.description.length < 70) hit("short-desc", path);
      descs.set(p.description, [...(descs.get(p.description) ?? []), path]);
    }
    if (p.h1.length === 0) hit("no-h1", path);
    if (p.h1.length > 1) hit("multi-h1", path);
    if (!p.canonical) hit("no-canonical", path);
    else if (norm(p.canonical) !== norm(p.url)) hit("canonical-elsewhere", `${path} → ${pathOf(p.canonical)}`);
    if (p.words < 250) hit("thin", `${path} (${p.words} words)`);
    if (p.imagesMissingAlt > 0) hit("alt", `${path} (${p.imagesMissingAlt})`);
    if (!p.schemaTypes.length) hit("no-schema", path);
  }
  for (const [, paths] of titles) if (paths.length > 1) paths.forEach((p) => hit("dup-title", p));
  for (const [, paths] of descs) if (paths.length > 1) paths.forEach((p) => hit("dup-desc", p));
  for (const b of c.brokenLinks) hit("broken-link", `${pathOf(b.url)} (${b.status || "no response"}) ← ${b.from.slice(0, 3).map(pathOf).join(", ")}`);

  const RULES: Rule[] = [
    { id: "status", severity: "critical", title: (n) => `${n} sitemap page${n > 1 ? "s don't" : " doesn't"} load (not 200)`, detail: "Pages listed in your sitemap must return 200. Errors waste crawl budget and drop the pages from Google.", fix: ["Restore the page or 301-redirect it to the closest live page.", "Remove it from the sitemap if it's gone for good."] },
    { id: "noindex", severity: "critical", title: (n) => `${n} sitemap page${n > 1 ? "s are" : " is"} set to noindex`, detail: "These pages tell Google not to index them, but the sitemap asks Google to index them.", fix: ["Remove the noindex tag if the page should rank.", "Otherwise remove it from the sitemap."] },
    { id: "broken-link", severity: "high", title: (n) => `${n} broken internal link${n > 1 ? "s" : ""}`, detail: "Links on your pages point to addresses that don't load.", fix: ["Update each link to the correct page, or add a 301 redirect from the old address."] },
    { id: "canonical-elsewhere", severity: "high", title: (n) => (n > 1 ? `${n} pages point their canonical somewhere else` : "1 page points its canonical somewhere else"), detail: "A canonical to another URL tells Google to index that one instead. Fine for true duplicates, harmful for pages that should rank.", fix: ["Make each page's canonical its own URL unless it's a deliberate duplicate.", "If it is a duplicate, remove it from the sitemap."] },
    { id: "no-title", severity: "high", title: (n) => `${n} page${n > 1 ? "s have" : " has"} no title tag`, detail: "The title is the headline Google shows in results.", fix: ["Add a unique title of 50 to 60 characters with the page's main keyword first."] },
    { id: "dup-title", severity: "medium", title: (n) => `${n} pages share a title with another page`, detail: "Duplicate titles make pages compete with each other and look identical in results.", fix: ["Give every page a unique title that says what's different about it."] },
    { id: "no-desc", severity: "medium", title: (n) => `${n} page${n > 1 ? "s have" : " has"} no meta description`, detail: "Without one, Google picks a snippet from the page, which often converts worse.", fix: ["Write a 140 to 160 character description with a benefit and a call to action."] },
    { id: "dup-desc", severity: "medium", title: (n) => `${n} pages share a meta description`, detail: "Duplicate descriptions are usually ignored by Google and don't sell each page.", fix: ["Write a unique description per page."] },
    { id: "no-h1", severity: "medium", title: (n) => `${n} page${n > 1 ? "s have" : " has"} no H1 heading`, detail: "The H1 tells visitors and Google what the page is about.", fix: ["Add one H1 that matches the page's main search intent."] },
    { id: "no-canonical", severity: "medium", title: (n) => `${n} page${n > 1 ? "s have" : " has"} no canonical tag`, detail: "Canonicals prevent duplicate versions (with tracking parameters, trailing slashes) from splitting signals.", fix: ["Add a self-referencing canonical tag (SEOHead does this when given a path)."] },
    { id: "long-title", severity: "low", title: (n) => `${n} title${n > 1 ? "s are" : " is"} longer than 65 characters`, detail: "Google cuts long titles off around 600 pixels, hiding the end.", fix: ["Shorten to 50 to 60 characters, keyword first, brand last."] },
    { id: "short-title", severity: "low", title: (n) => `${n} title${n > 1 ? "s are" : " is"} very short`, detail: "Short titles leave out keywords and reasons to click.", fix: ["Expand to 50 to 60 characters: keyword, benefit, location or brand."] },
    { id: "long-desc", severity: "low", title: (n) => `${n} meta description${n > 1 ? "s are" : " is"} longer than 165 characters`, detail: "Long descriptions get cut off in results.", fix: ["Trim to about 155 characters, with the key message first."] },
    { id: "short-desc", severity: "low", title: (n) => `${n} meta description${n > 1 ? "s are" : " is"} under 70 characters`, detail: "Short descriptions waste space that could earn the click.", fix: ["Expand to 140 to 160 characters."] },
    { id: "multi-h1", severity: "low", title: (n) => `${n} page${n > 1 ? "s have" : " has"} more than one H1`, detail: "Several H1s blur the page's main topic.", fix: ["Keep one H1; make the others H2s."] },
    { id: "thin", severity: "low", category: "opportunity", title: (n) => `${n} page${n > 1 ? "s have" : " has"} under 250 words`, detail: "Thin pages rarely rank for competitive searches.", fix: ["Add genuinely useful content: process, pricing, examples, FAQs, local details."] },
    { id: "alt", severity: "low", title: (n) => `${n} page${n > 1 ? "s have" : " has"} images without alt text`, detail: "Alt text helps accessibility and image search.", fix: ["Describe each meaningful image in a short alt attribute; use alt=\"\" for decorative ones."] },
    { id: "no-schema", severity: "low", category: "opportunity", title: (n) => `${n} page${n > 1 ? "s have" : " has"} no structured data`, detail: "Structured data helps Google and AI assistants understand the page.", fix: ["Add WebPage + BreadcrumbList at minimum; Service, Article or LocalBusiness where they fit."] },
  ];
  for (const r of RULES) {
    const pages = hits.get(r.id);
    if (!pages?.length) continue;
    out.push({
      key: `crawl:${r.id}`,
      category: r.category ?? "problem",
      kind: r.id,
      severity: r.severity,
      title: r.title(pages.length),
      detail: r.detail,
      fix: r.fix,
      page: pages.length === 1 ? pages[0].split(" ")[0] : null,
      metrics: { count: pages.length, pages: pages.slice(0, 60).join("\n") },
      impact: null,
    });
  }
  return out;
}

// ── Speed & Core Web Vitals ──────────────────────────────────────────────────────────────────────
export function speedInsights(s: SpeedSnapshot): InsightDraft[] {
  const out: InsightDraft[] = [];
  for (const r of s.results) {
    if (r.error) continue;
    const path = pathOf(r.url);
    const label = `${path} (${r.strategy})`;
    const f = r.field;
    const failing: string[] = [];
    if (f?.lcp && f.lcp > 2500) failing.push(`LCP ${(f.lcp / 1000).toFixed(1)}s (good ≤ 2.5s)`);
    if (f?.inp && f.inp > 200) failing.push(`INP ${Math.round(f.inp)}ms (good ≤ 200ms)`);
    if (f?.cls != null && f.cls > 0.1) failing.push(`CLS ${f.cls.toFixed(2)} (good ≤ 0.1)`);
    const perf = r.scores.performance;
    const steps = [
      ...r.opportunities.slice(0, 4).map((o) => `${o.title}${o.savingsMs ? ` (saves ~${(o.savingsMs / 1000).toFixed(1)}s)` : ""}`),
      "Re-run the check after deploying to confirm the improvement.",
    ];
    if (failing.length) {
      out.push({
        key: `psi:cwv:${r.strategy}:${path}`,
        category: "problem",
        kind: "core-web-vitals",
        severity: f?.lcp && f.lcp > 4000 ? "critical" : "high",
        title: `Core Web Vitals failing on ${label}`,
        detail: `Real-user data${f?.origin ? " (whole site)" : ""}: ${failing.join(", ")}. Core Web Vitals are a Google ranking signal and directly affect conversions.`,
        fix: steps,
        page: path,
        metrics: { lcp: f?.lcp ?? null, inp: f?.inp ?? null, cls: f?.cls ?? null, performance: perf ?? null },
      });
    } else if (perf != null && perf < 0.9) {
      out.push({
        key: `psi:perf:${r.strategy}:${path}`,
        category: perf < 0.5 ? "problem" : "opportunity",
        kind: "performance",
        severity: perf < 0.5 ? "high" : "medium",
        title: `${label} scores ${Math.round(perf * 100)}/100 for speed`,
        detail: "Lab test from Lighthouse. Faster pages keep more visitors and convert better.",
        fix: steps,
        page: path,
        metrics: { performance: perf, lcp: r.lab?.lcp ?? null, tbt: r.lab?.tbt ?? null, cls: r.lab?.cls ?? null },
      });
    } else if (perf != null && perf >= 0.9 && f && !failing.length) {
      out.push({
        key: `psi:win:${r.strategy}:${path}`,
        category: "win",
        kind: "performance",
        severity: "info",
        title: `${label} is fast: ${Math.round(perf * 100)}/100 and passing Core Web Vitals`,
        detail: "Keep it that way: watch image sizes and third-party scripts.",
        fix: [],
        page: path,
        metrics: { performance: perf },
      });
    }
    if (r.scores.seo != null && r.scores.seo < 0.9) {
      out.push({
        key: `psi:seo:${r.strategy}:${path}`,
        category: "problem",
        kind: "lighthouse-seo",
        severity: "medium",
        title: `${label} scores ${Math.round(r.scores.seo * 100)}/100 on Lighthouse SEO`,
        detail: "Lighthouse found basic SEO problems (crawlability, tags, links or mobile).",
        fix: ["Open PageSpeed Insights for this URL and fix each failed SEO audit."],
        page: path,
      });
    }
  }
  return out;
}

// ── Index coverage (URL Inspection) ──────────────────────────────────────────────────────────────
const COVERAGE_FIX: [RegExp, Severity, string[]][] = [
  [/unknown to google/i, "high", ["Request indexing in Search Console (URL Inspection → Request indexing).", "Link to the page from the homepage or a popular page.", "Make sure it's in the sitemap."]],
  [/discovered.*not indexed/i, "high", ["Google knows the URL but hasn't crawled it: add internal links from strong pages.", "Make the page clearly unique and substantial.", "Request indexing in Search Console."]],
  [/crawled.*not indexed/i, "high", ["Google crawled it and chose not to index it: usually too thin or too similar to another page.", "Add unique, useful content (examples, pricing, FAQs) and request indexing again."]],
  [/noindex/i, "critical", ["Remove the noindex tag if this page should rank."]],
  [/canonical/i, "high", ["Google chose a different canonical: make this page clearly distinct, or point the canonical and links to the page Google prefers."]],
  [/redirect/i, "medium", ["Replace the URL in the sitemap and internal links with its final destination."]],
  [/not found|404|soft 404/i, "critical", ["Restore the page or 301-redirect it, and remove it from the sitemap."]],
  [/blocked|robots/i, "critical", ["Unblock the page in robots.txt if it should rank."]],
  [/server error|5xx/i, "critical", ["Check the hosting logs; make sure the page returns 200 reliably."]],
];

export function inspectionInsights(s: InspectionSnapshot): InsightDraft[] {
  const out: InsightDraft[] = [];
  const groups = new Map<string, string[]>();
  const canon: string[] = [];
  const rich: string[] = [];
  const stale: string[] = [];
  for (const r of s.results) {
    if (r.error) continue;
    const path = pathOf(r.url);
    if (r.verdict && r.verdict !== "PASS" && r.coverageState) groups.set(r.coverageState, [...(groups.get(r.coverageState) ?? []), path]);
    if (r.googleCanonical && r.userCanonical && pathOf(r.googleCanonical) !== pathOf(r.userCanonical)) canon.push(`${path} → Google uses ${pathOf(r.googleCanonical)}`);
    for (const rr of r.richResults ?? []) if (rr.verdict !== "PASS" && rr.issues.length) rich.push(`${path}: ${rr.type} (${rr.issues.slice(0, 2).join("; ")})`);
    if (r.verdict === "PASS" && r.lastCrawlTime && Date.now() - new Date(r.lastCrawlTime).getTime() > 90 * 86_400_000) stale.push(path);
  }
  for (const [state, pages] of groups) {
    const rule = COVERAGE_FIX.find(([re]) => re.test(state));
    out.push({
      key: `inspect:${state.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      category: "problem",
      kind: "not-indexed",
      severity: rule?.[1] ?? "high",
      title: `${pages.length} page${pages.length > 1 ? "s" : ""} not indexed: ${state}`,
      detail: "These pages can't appear in Google search until this is fixed.",
      fix: rule?.[2] ?? ["Open URL Inspection in Search Console for details, fix the cause, then request indexing."],
      page: pages.length === 1 ? pages[0] : null,
      metrics: { count: pages.length, pages: pages.join("\n") },
    });
  }
  if (canon.length) {
    out.push({
      key: "inspect:canonical-mismatch",
      category: "problem",
      kind: "canonical-mismatch",
      severity: "high",
      title: `Google ignores your canonical on ${canon.length} page${canon.length > 1 ? "s" : ""}`,
      detail: "Google picked a different URL as the main version than the one you declared.",
      fix: ["Make internal links, the sitemap and the canonical all point to the same URL.", "If the pages are near-duplicates, make them distinct or merge them."],
      metrics: { count: canon.length, pages: canon.join("\n") },
    });
  }
  if (rich.length) {
    out.push({
      key: "inspect:rich-results",
      category: "problem",
      kind: "rich-results",
      severity: "medium",
      title: `Structured data issues on ${rich.length} page${rich.length > 1 ? "s" : ""}`,
      detail: "Invalid structured data can't earn rich results.",
      fix: ["Test each URL in the Rich Results Test and fix the listed fields."],
      metrics: { count: rich.length, pages: rich.join("\n") },
    });
  }
  if (stale.length) {
    out.push({
      key: "inspect:stale-crawl",
      category: "opportunity",
      kind: "stale-crawl",
      severity: "low",
      title: `${stale.length} page${stale.length > 1 ? "s" : ""} not crawled in 90+ days`,
      detail: "Google rarely revisits these pages, so updates take long to show.",
      fix: ["Link to them from frequently updated pages (homepage, blog).", "Update them meaningfully and keep their sitemap lastmod accurate."],
      metrics: { count: stale.length, pages: stale.join("\n") },
    });
  }
  return out;
}

/** 0–100 health score from open findings. */
export function healthScore(items: { severity: string; category: string }[]) {
  const w: Record<string, number> = { critical: 14, high: 7, medium: 3, low: 1, info: 0 };
  const penalty = items.filter((i) => i.category === "problem").reduce((s, i) => s + (w[i.severity] ?? 0), 0);
  return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}
