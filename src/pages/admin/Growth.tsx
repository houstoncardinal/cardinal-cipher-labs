import { useEffect, useState, type ReactNode } from 'react';
import { Check, Copy, ExternalLink, Star, Link2, MapPin, Search } from 'lucide-react';
import { siteConfig } from '@/lib/seo-config';
import { caseStudies } from '@/lib/case-studies';
import { cn } from '@/lib/utils';

/**
 * Search growth toolkit: the off-site work that decides local rankings (reviews, client credit
 * links, consistent business listings), with copy-ready text so every listing matches exactly.
 */

const REVIEW_URL = `${siteConfig.url}/review`;
const { contact } = siteConfig;
const ADDRESS = `${contact.address.streetAddress}, ${contact.address.addressLocality}, ${contact.address.addressRegion} ${contact.address.postalCode}`;

const NAP = [
  `Name: ${siteConfig.name}`,
  `Address: ${ADDRESS}`,
  `Phone: ${contact.formattedPhone}`,
  `Website: ${siteConfig.url}`,
  `Email: ${contact.email}`,
  'Primary category: Website designer',
  'Other categories: Internet marketing service; Software company',
  `Description: ${siteConfig.name} is a Houston web design and app development company in Uptown near the Galleria. We design and build custom websites, mobile apps and AI automations, and run SEO and digital marketing for businesses across Greater Houston. Websites from $3,500.`,
].join('\n');

const reviewEmail = (first = '[first name]') =>
  `Hi ${first},\n\nThank you again for trusting us with your project. If you have two minutes, would you share your honest experience in a review? It helps other Houston businesses decide who to work with:\n\n${REVIEW_URL}\n\nThank you,\nHunain\n${siteConfig.name} · ${contact.formattedPhone}`;
const reviewText = `Thanks again for working with us! If you have 2 minutes, an honest review would mean a lot: ${REVIEW_URL} - Hunain, ${siteConfig.name}`;

const CREDIT_HTML = `<a href="${siteConfig.url}" target="_blank" rel="noopener">Website by ${siteConfig.name}</a>`;

/** Listings, most important first. Each must show the exact same name, address and phone. */
const LISTINGS = [
  { id: 'gbp', name: 'Google Business Profile', url: 'https://business.google.com/', note: 'Live and linked from the site (mapsUrl + review link set 2026-12-14). It has 0 reviews; the Houston map pack median is ~36. Consider trimming the name to "Cardinal Consulting": keywords in the name break Google’s guidelines and risk suspension.' },
  { id: 'bing', name: 'Bing Places', url: 'https://www.bingplaces.com/', note: 'Import from Google once verified. Feeds Bing, Copilot and ChatGPT search.' },
  { id: 'apple', name: 'Apple Business Connect', url: 'https://businessconnect.apple.com/', note: 'Apple Maps and Siri.' },
  { id: 'linkedin', name: 'LinkedIn company page', url: 'https://www.linkedin.com/company/setup/new/', note: 'Link it from Hunain’s profile too.' },
  { id: 'clutch', name: 'Clutch', url: 'https://clutch.co/get-listed', note: 'Its Houston list sits on page 1 for "web design houston"; ask 3–5 clients for verified Clutch reviews.' },
  { id: 'manifest', name: 'The Manifest', url: 'https://themanifest.com/', note: 'Clutch’s sister site; its Houston SEO list ranks on page 1 for "seo company houston".' },
  { id: 'semrush', name: 'Semrush Agency Partners', url: 'https://www.semrush.com/agencies/', note: 'Its "Best SEO Companies in Houston" list ranks on page 1 for "seo company houston".' },
  { id: 'yelp', name: 'Yelp for Business', url: 'https://biz.yelp.com/', note: '' },
  { id: 'bbb', name: 'Better Business Bureau', url: 'https://www.bbb.org/get-listed', note: '' },
  { id: 'designrush', name: 'DesignRush', url: 'https://www.designrush.com/agency/get-listed', note: '' },
  { id: 'goodfirms', name: 'GoodFirms', url: 'https://www.goodfirms.co/', note: '' },
  { id: 'upcity', name: 'UpCity', url: 'https://upcity.com/', note: '' },
  { id: 'nextdoor', name: 'Nextdoor (fix existing)', url: 'https://business.nextdoor.com/', note: 'Currently shows (281) 901-4692 and cardinalhouston.com: correct both.' },
  { id: 'facebook', name: 'Facebook page details', url: 'https://www.facebook.com/1853073011682492', note: 'Check address, phone and website match exactly.' },
  { id: 'ghp', name: 'Greater Houston Partnership', url: 'https://www.houston.org/', note: 'Membership listing + local link.' },
  { id: 'chamber', name: 'Uptown / Houston West Chamber', url: 'https://www.houstonwestchamber.org/', note: 'Member directory listing.' },
];

const TOOLS = [
  { name: 'Google Search Console', url: 'https://search.google.com/search-console' },
  { name: 'Bing Webmaster Tools', url: 'https://www.bing.com/webmasters' },
  { name: 'Rich Results Test', url: `https://search.google.com/test/rich-results?url=${encodeURIComponent(`${siteConfig.url}/houston-web-design`)}` },
  { name: 'Rich Results Test (Houston SEO)', url: `https://search.google.com/test/rich-results?url=${encodeURIComponent(`${siteConfig.url}/houston-seo-company`)}` },
  { name: 'PageSpeed Insights', url: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(`${siteConfig.url}/houston-web-design`)}` },
  { name: 'Google Business Profile', url: 'https://business.google.com/' },
];

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
  };
  return { copied, copy };
}

function CopyButton({ id, text, label, state }: { id: string; text: string; label: string; state: ReturnType<typeof useCopy> }) {
  const done = state.copied === id;
  return (
    <button type="button" onClick={() => state.copy(id, text)} className="inline-flex h-9 items-center gap-1.5 border border-border px-3 text-sm font-medium text-foreground hover:bg-secondary">
      {done ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />} {done ? 'Copied' : label}
    </button>
  );
}

function Section({ icon: Icon, title, intro, children }: { icon: typeof Star; title: string; intro: string; children: ReactNode }) {
  return (
    <section className="border border-border bg-background">
      <header className="flex items-start gap-3 border-b border-border p-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-secondary text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground">{intro}</p>
        </div>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

const STORAGE_KEY = 'cc-admin-listings';

export function AdminGrowth() {
  const c = useCopy();
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
    } catch {
      /* ignore */
    }
  }, []);
  const toggle = (id: string) =>
    setDone((d) => {
      const next = d.includes(id) ? d.filter((x) => x !== id) : [...d, id];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  const googleReview = siteConfig.reviewLinks.find((l) => l.name === 'Google')?.url;
  const clientSites = caseStudies.filter((s) => s.url);

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Rankings for “web design Houston” and “SEO company Houston” depend on reviews, links and consistent listings as much as on the website. Work through these every week. Baseline (Dec 14, 2026): about #50 for “web design houston”, not in the top 100 for “seo company houston”, 0 Google reviews, no quality backlinks yet.
      </p>

      <Section icon={Star} title="Ask for reviews" intro="Send to every client after launch. Aim for 10 Google reviews in the first 30 days, then 2–4 a month.">
        {!googleReview && (
          <p className="mb-4 border-l-2 border-primary bg-primary/5 px-3 py-2 text-sm text-foreground">
            No Google review link yet. Once your Business Profile is verified, copy its “Ask for reviews” link into <code>reviewLinks</code> in <code>src/lib/seo-config.ts</code>. Until then the review page offers Facebook.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <code className="bg-secondary px-2 py-1.5 text-sm text-foreground">{REVIEW_URL}</code>
          <CopyButton id="review-url" text={REVIEW_URL} label="Copy link" state={c} />
          <a href="/review" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            Preview <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Email</p>
              <CopyButton id="review-email" text={reviewEmail()} label="Copy" state={c} />
            </div>
            <pre className="whitespace-pre-wrap border border-border bg-secondary/40 p-3 font-sans text-sm text-foreground">{reviewEmail()}</pre>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Text message</p>
              <CopyButton id="review-text" text={reviewText} label="Copy" state={c} />
            </div>
            <pre className="whitespace-pre-wrap border border-border bg-secondary/40 p-3 font-sans text-sm text-foreground">{reviewText}</pre>
            <p className="mt-3 text-xs text-muted-foreground">Never offer anything in exchange for a review, and never ask only happy clients: both break Google’s rules.</p>
          </div>
        </div>
      </Section>

      <Section icon={Link2} title="Client website credits" intro="A small “Website by Cardinal Consulting” link in each client’s footer is a real, relevant link. Ask permission; never require it.">
        <div className="flex flex-wrap items-center gap-3">
          <code className="break-all bg-secondary px-2 py-1.5 text-sm text-foreground">{CREDIT_HTML}</code>
          <CopyButton id="credit" text={CREDIT_HTML} label="Copy HTML" state={c} />
        </div>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {clientSites.map((s) => (
            <li key={s.slug} className="flex items-center justify-between gap-2 border border-border px-3 py-2 text-sm">
              <span className="truncate text-foreground">{s.client}</span>
              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-primary">
                Check footer <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section icon={MapPin} title="Business listings" intro="Use exactly the same name, address and phone everywhere. Tick each listing off when it’s live (saved in this browser).">
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Copy-ready business details</p>
            <CopyButton id="nap" text={NAP} label="Copy all" state={c} />
          </div>
          <pre className="whitespace-pre-wrap border border-border bg-secondary/40 p-3 font-sans text-sm text-foreground">{NAP}</pre>
        </div>
        <p className="mb-3 text-sm font-medium text-foreground">
          {done.length} of {LISTINGS.length} live
        </p>
        <ul className="divide-y divide-border border border-border">
          {LISTINGS.map((l) => {
            const on = done.includes(l.id);
            return (
              <li key={l.id} className="flex items-start gap-3 p-3">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(l.id)}
                  className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border', on ? 'border-primary bg-primary text-primary-foreground' : 'border-input')}
                  aria-label={`Mark ${l.name} as ${on ? 'not live' : 'live'}`}
                >
                  {on && <Check className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <a href={l.url} target="_blank" rel="noreferrer" className={cn('inline-flex items-center gap-1 text-sm font-semibold', on ? 'text-muted-foreground line-through' : 'text-foreground hover:text-primary')}>
                    {l.name} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {l.note && <p className="text-xs text-muted-foreground">{l.note}</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          When a profile is live, add its public URL to <code>verifiedProfiles</code> in <code>src/lib/seo-config.ts</code> so Google links it to the website.
        </p>
      </Section>

      <Section icon={Search} title="Search tools" intro="Check indexing, structured data and speed.">
        <div className="flex flex-wrap gap-2">
          {TOOLS.map((t) => (
            <a key={t.name} href={t.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary">
              {t.name} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </Section>
    </div>
  );
}
