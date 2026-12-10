# Cardinal Consulting: Google Search playbook

Written 2026-12-09, after reading Google's Search Central documentation in full (about 150 pages: fundamentals, crawling and indexing, ranking and appearance, every structured-data type, monitoring, ecommerce and international). It complements [SEO-MASTERPLAN.md](SEO-MASTERPLAN.md), which covers the local and off-site work (Business Profile, reviews, citations, links). This file covers what Google itself says, how the site measures up, and what to do next, for visitcardinal.com and for the client sites Cardinal builds.

---

## 1. What Google actually rewards

These are the points the documentation returns to again and again.

1. **Useful, original content made for people.** Google calls this the biggest influence on rankings. It asks three questions of every page:
   - Who made it? A byline linking to a real bio.
   - How was it made? First-hand testing, evidence, and disclosure of AI use where a reader would wonder.
   - Why does it exist? To help people who arrive directly, not mainly to rank.
2. **Search-first content is the main risk.** All of these are named spam: pages mass-produced for keyword variations ("scaled content abuse"), near-identical city pages that funnel to one page ("doorways"), lists of cities ("keyword stuffing"), and changing dates to look fresh.
3. **Ranking is a set of named systems, not a checklist.** The ones that matter for Cardinal:
   - **Helpful content:** now part of core ranking.
   - **Reviews:** first-party opinion and comparison content.
   - **Passage ranking:** individual sections can rank, so clear headings matter.
   - **Original content:** Google prefers the source of information over pages that cite it.
   - **Link analysis and PageRank:** still part of the core systems.
   - **Site diversity:** usually no more than two results from one site.
   - **Page experience:** Core Web Vitals are the only part used directly in ranking.
4. **Google discovers pages through links.** Every important page needs at least one crawlable `<a href>` link with descriptive anchor text. Sitemaps are a hint; `<priority>` and `<changefreq>` are ignored; `<lastmod>` is used only if it is consistently accurate.
5. **Structured data earns visible features, not rankings.** It must describe content people can see on the page. Many features are now gone:
   - FAQ rich results ended May 7, 2026.
   - HowTo and the sitelinks search box were retired.
   - Course info, practice problems, learning video and estimated salary were removed in 2025–2026.
   - Star ratings are not shown for reviews a business publishes about itself.
   - Fake or undisclosed incentivized reviews break a guideline added July 2026.
6. **AI Overviews and AI Mode are ordinary SEO.** Google says "AEO" and "GEO" are SEO, and there is no special markup.
   - It says llms.txt, content "chunking", and rewriting pages for AI do nothing for Google.
   - To be cited, a page must be indexed and eligible to show a snippet. The site must also be included in the "Search generative AI" setting in Search Console.
   - What helps is the same as everywhere else: unique first-hand content, accurate facts, clear headings, and good images.
7. **Business identity comes from verified sources.** These are a verified Business Profile, Organization markup with a logo of at least 112×112, a verified Search Console property, and consistent details across the web.
8. **Patience is built in.** Changes take days to months to show. After a core update, wait a week after the rollout ends before comparing. Recovering from a site-wide quality problem can take months.

---

## 2. Where visitcardinal.com stands

### Already in line with Google

| Area | Status |
|---|---|
| Rendering | Every public page is pre-built HTML, the approach Google recommends over dynamic rendering. |
| Status codes | Unknown URLs return a real 404. Old URLs redirect server-side with 301s from `_redirects`. |
| Host | `http://` and non-www both 301 to `https://www.` HSTS preload is on. |
| robots.txt | Served as plain text, with valid groups, a sitemap line, and AI crawlers explicitly allowed. |
| Canonicals | One per page, in the HTML, pointing to www. |
| Authorship | Blog posts have a visible byline linking to the founder page, plus Person schema. |
| Titles and descriptions | Unique per page, with the brand at the end. |
| Robots meta | `max-image-preview:large` is set, which Discover needs. |
| Review page | `/review` is noindex and shows every review site to every client (no review gating). |
| Snippets in AI | No `nosnippet` anywhere, so pages can be quoted in AI Overviews. |

### Fixed today (2026-12-09)

1. **Fake freshness.** The sitemap's `<lastmod>` and the `dateModified` in page and service schema used to be the build date, so every deploy claimed every page had changed. Both now come from [src/lib/page-dates.ts](../src/lib/page-dates.ts), which holds real dates seeded from git history. Blog posts use their own `updated` or `date`.
   - **Rule:** bump a page's date only when its main content, structured data or links change.
   - The FAQ schema's invented `dateCreated` was also removed.
2. **Sitemap cleanup.** Removed `<priority>`, which Google ignores, and `<image:title>`, which is deprecated.
3. **Start pages linked from the site.** The `/start/*` pages were each linked only from their own service page. Pricing now links all five ("How getting started works"). Every Houston and industry landing page now links to its matching start page.
4. **City list.** The same 24-place list appeared on seven Houston pages, and a 16-city sentence appeared in every footer.
   - The list now appears only on `/houston-web-design`, the hub.
   - The other Houston pages keep the address block and link to the hub.
   - The footer now says "Serving greater Houston, plus clients nationwide."
   - The cities remain in `areaServed` structured data, which is fine because markup isn't visible text.

### Fixed in round two (2026-12-09)

| Gap | What changed |
|---|---|
| **The main JavaScript file was 1.88 MB; Googlebot reads only the first 2 MB of each file** | Article text now loads per page. [blog-content.ts](../src/lib/blog-content.ts) fetches it, and a small generated index ([scripts/blog-index.mjs](../scripts/blog-index.mjs)) feeds listings, sitemaps and dates. The main file is **1.30 MB** and no longer grows with each post. Pages are still pre-rendered with the full text, and hydration was tested with no mismatches. |
| **Placeholder testimonials and fake ratings in code** | Deleted: the 10 template testimonials and the "4.9 / 203" rating in [seo-config.ts](../src/lib/seo-config.ts), the per-service "4.9 (89 reviews)" ratings in services-catalog.ts, and the unused award and partner-badge lists. [schema-generators.tsx](../src/lib/schema-generators.tsx) went from about 2,000 lines of mostly unused markup (including "#1 web design company" claims) to the 4 functions the site uses. The service-page markup is rebuilt to describe only what's on the page. None of the deleted items had been published (SEOHead stripped them), but they can't leak now. |
| **The site name is shared with other firms** | WebSite `alternateName` is now `["Cardinal", "visitcardinal.com"]`, with the domain as the last fallback, per Google's site-names guide. |
| **Blog posts had one cover image** | Every post now has 16:9, 4:3 and 1:1 covers (1200 px wide), produced by [scripts/blog-covers.mjs](../scripts/blog-covers.mjs) and listed in each article's structured data. |
| **ProfilePage on the founder page** | Already in place: `/about/hunain-qureshi` emits ProfilePage plus Person. |
| **`/admin` was blocked in robots.txt** | It now sends `X-Robots-Tag: noindex, nofollow` (netlify.toml) and isn't blocked for regular crawlers, so Google can see the noindex. AI crawlers stay blocked from it. Sign-in still protects it. |
| **Who, How and Why disclosure** | A new "How we create our content, and how we use AI" section on [/about](../src/pages/About.tsx) (`#how-we-work`). Every article's author box links to it. |

### Still open

| # | Item | Why | Who |
|---|---|---|---|
| 1 | **Search Console** | Every Google diagnostic needs it, as does the "Search generative AI" setting. | You: verify a Domain property and submit the sitemap |
| 2 | **Confirm the founder bio** | The bio on /about and in Person markup says "Stanford MS in Computer Science", "15+ years" and lists certifications, and the site says "750+ projects delivered". These came from the original 2025 template. Google treats false credentials as deception, so keep only what's true. | You: confirm or correct |
| 3 | **Houston website pricing report** | Needs real data. There are only 5 leads so far, and the calculator doesn't save its estimates. Publishing invented numbers would defeat the purpose. Option: start recording anonymous calculator estimates now, and publish once there are about 50 or more. | Decide |
| 4 | **Restaurant case study** | `/houston-restaurant-website-design` is the only industry page without a real project. | When you have one |
| 5 | **JobPosting** | Only on a separate page per real open role. | When you hire |
| 6 | **FAQPage markup** | No longer produces rich results but does no harm. Keep the visible FAQs. | Optional |

---

## 3. The plan

### Week 1: foundations

**You:**
1. **Search Console:**
   - Verify a Domain property and submit `https://www.visitcardinal.com/sitemap.xml`.
   - Check Settings → "Search generative AI" and keep the site included.
   - Turn on email alerts.
2. **Business Profile:** claim and rename the existing listing (see the masterplan, section 3).
3. **Bing Webmaster Tools:** import from Search Console. Bing feeds Copilot and ChatGPT search.

**Me:** done (see "Fixed in round two"). Rendering was checked with a Googlebot user agent in Chrome: full content, no script errors. Once Search Console is connected, repeat this with URL Inspection's live test on the home page, `/houston-web-design`, a service page, a start page and a blog post.

### Days 1–30: content Google can't get anywhere else

Google's original-content and helpful-content systems favor the source of information. Cardinal has sources nobody else has:

1. **A Houston website pricing report.**
   - Publish what Houston businesses actually ask for, using the cost-calculator selections and real quotes, anonymized and aggregated.
   - Give the numbers, the method and the date.
   - This is exactly the original-research content Google says it rewards. It is also what AI answers cite for "how much does a website cost in Houston".
2. **Real case studies on the landing pages.** Add one to each Houston industry page (law, medical, real estate, ecommerce, restaurants), with the client's permission. Show the before and after, what was built, and measured results with dates.
   - This is the "How" in Google's Who/How/Why test, and it turns those pages from generic into first-hand.
3. **A "how we work and how we use AI" note.**
   - Explain on the About page how content and sites are made, including any AI assistance and human review.
   - Link to it from blog bylines.
   - Google asks for this disclosure when readers would wonder.

### Days 30–90: grow from real data

1. **Monthly Search Console review.** Google suggests about once a month, plus after changes.
   - In Performance → Queries, find queries at positions 8–30 with impressions. Strengthen the page that ranks for each one: answer the exact question in a clearly headed section, add evidence, link to it from related pages.
   - Look for pages with impressions but low CTR, and rewrite their titles and descriptions. Google rewrites titles that are vague, stuffed or full of boilerplate.
   - Check Page indexing → "Why pages aren't indexed" and fix any soft 404s, duplicates or "Crawled – currently not indexed" pages. That last status usually means a page isn't distinct or useful enough.
2. **New pages only where data shows demand.** Write one strong page per search intent, never variants per suburb. Candidates: website redesign, Shopify development, custom software, app cost.
3. **Google Trends.** Check seasonal demand for "web design", "SEO" and "website cost" in Houston, and publish ahead of peaks.

### Months 3–12: authority and identity

- Real links and mentions from client footer credits (branded anchor, never a condition of a contract), case studies clients share, Houston press and associations, and expert quotes. See the masterplan, section 5.
- Reviews on Google and Clutch from real clients, never incentivized without disclosure.
- Keep `sameAs` in Organization and Person markup pointing to every verified profile (LinkedIn, Clutch, Business Profile).

### Ongoing rules for the site

- **One URL per idea.** Consolidate duplicates with 301s. Never point a removed page at the home page, which Google treats as a soft 404.
- **Real dates only.** Update [page-dates.ts](../src/lib/page-dates.ts) or a post's `updated` field when content genuinely changes.
- **Every new page gets real links** from its parent (service, industry or hub) and from Pricing where relevant. No orphan pages.
- **Only mark up what people can see.** No ratings without genuine reviews.
- **Images:** a descriptive filename and alt text, placed near the relevant text, served with `<img src>` (not CSS backgrounds), and at least 1200 px wide for hero and cover images.
- **Speed:** keep LCP under 2.5 s, INP under 200 ms and CLS under 0.1 on real-user data. Don't chase a perfect Lighthouse score.
- **Pop-ups:** no intrusive interstitials on mobile. Keep the chat widget and cookie notice small.

---

## 4. When traffic drops (Google's diagnosis order)

1. In Performance, set the range to the last 16 months and compare year over year. This rules out seasonality. Check each search type (Web, Image, Video) separately.
2. If impressions held but clicks fell, the cause is titles, snippets or a SERP feature, not rankings.
3. Check the [Search Status Dashboard](https://status.search.google.com/) for a core or spam update. Wait until one week after the rollout ends, then compare with the week before it started.
   - **Small drop** (e.g. position 2 to 4): change nothing drastic.
   - **Large drop** (e.g. 4 to 29): run a whole-site helpful-content self-assessment and ask someone unaffiliated to judge the affected pages against the pages now outranking them.
4. Check Page indexing, Crawl stats, Manual actions and Security issues for technical or spam causes.
5. Compare the query in Google Trends. If the whole market dipped, it isn't you.
6. Never make quick fixes such as deleting elements "because they hurt SEO." Removing content is a last resort.

---

## 5. Google's view of AI search, and what to do about it

| Claim | Google's documentation |
|---|---|
| "You need llms.txt or AI-specific markup" | Google Search ignores them. Keep llms.txt for other assistants; expect nothing from Google. |
| "Split content into small chunks for AI" | Not needed. Use normal headings and complete answers. |
| "Rewrite pages for every long-tail variation" | That's scaled content abuse. |
| "Blocking Google-Extended removes you from AI Overviews" | No. Google-Extended controls Gemini training and grounding outside Search. AI Overviews and AI Mode are governed by Search indexing, snippet rules and the Search Console setting. Cardinal allows Google-Extended; keep it allowed for visibility. |
| How to measure it | The Search Console Generative AI performance report and Insights (AI Overview and AI Mode impressions, plus query groups that are trending up). |

---

## 6. The Cardinal standard for client sites

Google's own advice on hiring an SEO doubles as Cardinal's positioning. Clients should hear:
- No ranking guarantees. Google says nobody can guarantee #1.
- Every change explained.
- Read-only Search Console access requested for audits.
- Recommendations that cite Google's documentation.

Cardinal already says this in its FAQs. Make it explicit in proposals.

**Launch checklist for every client site:**
1. Pre-rendered or server-rendered HTML. Crawlable `<a href>` links. History API routes, never `#/`.
2. Real 404s, including on SPA routes. 301s for every changed URL, kept at least a year.
3. One canonical host. A self-referencing canonical in the HTML.
4. A sitemap with honest `<lastmod>` and no priority or changefreq. robots.txt with a `Sitemap:` line. Never noindex through robots.txt.
5. Unique titles with the brand at the start or end. Unique meta descriptions.
6. Organization or LocalBusiness markup (most specific type, logo at least 112 px, `sameAs`), plus WebSite name and `alternateName` on the home page and BreadcrumbList.
7. Industry-specific markup:

   | Client type | Markup |
   |---|---|
   | Ecommerce | Merchant listing, variants, return and shipping policy |
   | Clients hiring | JobPosting, one page per role |
   | Clients with recipes | Recipe |
   | Clients with videos | VideoObject on a watch page |
   | Photographers and real estate | Image license metadata |

   Never FAQ or HowTo markup sold as a feature.
8. Core Web Vitals are in the green on field data before handoff.
9. The client's Search Console and Business Profile are verified in the client's own account, with Cardinal added as a user.
10. **Migrations follow Google's site-move checklist:**
    - Map every old URL to its new one, including images and PDFs.
    - Use 301s with no chains.
    - Remove noindex and robots blocks left over from staging.
    - Submit a Change of Address for domain moves.
    - Submit the new sitemap.
    - Watch Page indexing for two months.
11. **Spanish or multilingual clients:**
    - Use a separate URL for each language.
    - Use reciprocal hreflang that includes a self-reference, plus `x-default`.
    - Use `es` or `es-US`; Google doesn't support `es-419`.
    - Never auto-redirect visitors by IP or browser language.
12. **The footer credit** reads "Website by Cardinal Consulting" (branded, never keyword anchor text) and is offered, never required by contract. Google's link-spam policy names both keyword-anchored footer links across many sites and links required by contract.

---

## 7. Things not worth time

Google says these don't affect ranking, or aren't worth chasing:
- Meta keywords.
- Exact-match domains.
- Word counts.
- Heading counts or order.
- TLD choice for a US business.
- Subdomain versus subfolder.
- A perfect Lighthouse score.
- E-E-A-T as a direct ranking factor.
- Rewriting dates.
- `rel=next/prev`.
- noarchive.
- Geo meta tags.
- `<priority>` and `<changefreq>`.
- Buying links or mentions.
