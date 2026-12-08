import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, ExternalLink, Flame, Globe2, Linkedin, Mail, MapPin, Phone, Radio, Search, UserCheck, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { VisitorJourney, INTENT_PAGE } from '@/components/admin/VisitorJourney';
import { logActivity, timeAgo } from '@/lib/admin';
import { siteConfig } from '@/lib/seo-config';
import { cn } from '@/lib/utils';

type Visitor = Tables<'visitors'>;
type View = { visitor_id: string; path: string };

const RANGES = [
  { label: '24 hours', days: 1 },
  { label: '7 days', days: 7 },
  { label: '30 days', days: 30 },
];
const SEGMENTS = ['All', 'Companies', 'Identified', 'High intent', 'Returning', 'On site now'] as const;
type Segment = (typeof SEGMENTS)[number];
const LIVE_MS = 5 * 60 * 1000;

const isLive = (v: Visitor) => Date.now() - new Date(v.last_seen).getTime() < LIVE_MS;
const host = (u?: string | null) => {
  if (!u) return null;
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
};
const sourceOf = (v: Visitor) => (v.utm_source ? `${v.utm_source}${v.utm_campaign ? ` · ${v.utm_campaign}` : ''}` : host(v.first_referrer) ?? 'Direct');
const place = (v: Visitor) => [v.city, v.region, v.country && v.country !== 'United States' ? v.country : null].filter(Boolean).join(', ');
/** A network that belongs to the organization itself (not a home/mobile ISP or a cloud/VPN service). */
const orgNetwork = (v: Visitor) => v.network_type === 'business' || v.network_type === 'education' || v.network_type === 'government';
const NETWORK_LABEL: Record<string, string> = {
  business: 'Company network',
  education: 'School network',
  government: 'Government network',
  isp: 'Home or mobile internet',
  hosting: 'Cloud, VPN or proxy',
};
const companyOf = (v: Visitor) => v.company || (orgNetwork(v) ? v.organization : null);
const displayName = (v: Visitor) => v.name || companyOf(v) || 'Anonymous visitor';
const favicon = (domain?: string | null) => (domain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64` : null);
const companyDomain = (v: Visitor) => v.company_domain || (orgNetwork(v) ? v.organization_domain : null);
const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

function useVisitors(days: number) {
  return useQuery({
    queryKey: ['visitors', days],
    refetchInterval: 30_000,
    queryFn: async () => {
      const since = new Date(Date.now() - days * 86_400_000).toISOString();
      const [visitors, views] = await Promise.all([
        supabase.from('visitors').select('*').gte('last_seen', since).order('last_seen', { ascending: false }).limit(1000),
        supabase.from('page_views').select('visitor_id, path').gte('created_at', since).limit(10000),
      ]);
      if (visitors.error) throw visitors.error;
      return { visitors: (visitors.data ?? []) as Visitor[], views: (views.data ?? []) as View[] };
    },
  });
}

function Badge({ children, tone = 'muted' }: { children: React.ReactNode; tone?: 'muted' | 'primary' | 'green' | 'amber' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-semibold',
        tone === 'primary' && 'border-primary/30 bg-primary/10 text-primary',
        tone === 'green' && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        tone === 'amber' && 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
        tone === 'muted' && 'border-border text-muted-foreground',
      )}
    >
      {children}
    </span>
  );
}

function VisitorDetail({ visitor, intentPages, onClose }: { visitor: Visitor; intentPages: string[]; onClose: () => void }) {
  const qc = useQueryClient();
  const [notes, setNotes] = useState(visitor.notes ?? '');
  const update = useMutation({
    mutationFn: async (patch: Partial<Visitor>) => {
      const { error } = await supabase.from('visitors').update(patch).eq('id', visitor.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['visitors'] }),
  });
  const addLead = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from('leads')
        .insert({
          name: visitor.name || visitor.company || 'Website visitor',
          email: visitor.email!,
          phone: visitor.phone,
          company: visitor.company,
          form_name: 'visitor-identification',
          source_page: visitor.last_page,
          landing_page: visitor.first_page,
          referrer: visitor.first_referrer,
          utm_source: visitor.utm_source,
          utm_medium: visitor.utm_medium,
          utm_campaign: visitor.utm_campaign,
          message: [visitor.job_title && `Title: ${visitor.job_title}`, visitor.linkedin_url && `LinkedIn: ${visitor.linkedin_url}`, `Added from Visitors (${visitor.identity_source === 'provider' ? `identified by ${visitor.provider_name ?? 'provider'}` : 'website form'}).`]
            .filter(Boolean)
            .join('\n'),
        })
        .select('id')
        .single();
      if (error) throw error;
      await supabase.from('visitors').update({ lead_id: data.id }).eq('id', visitor.id);
      await logActivity('created', 'lead', data.id, { from: 'visitors', visitor: visitor.id });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitors'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  const firstName = (visitor.name ?? '').split(' ')[0] || 'there';
  const mail = visitor.email
    ? `mailto:${visitor.email}?subject=${encodeURIComponent(`Quick question from ${siteConfig.name}`)}&body=${encodeURIComponent(`Hi ${firstName},\n\n`)}`
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5">
        {isLive(visitor) && <Badge tone="green"><Radio className="h-3 w-3" /> On site now</Badge>}
        {visitor.identity_source && <Badge tone="primary"><UserCheck className="h-3 w-3" /> {visitor.identity_source === 'form' ? 'Identified by form' : `Identified by ${visitor.provider_name ?? 'provider'}`}</Badge>}
        {intentPages.length > 0 && <Badge tone="amber"><Flame className="h-3 w-3" /> High intent</Badge>}
        {visitor.visit_count > 1 && <Badge>Returning · {visitor.visit_count} visits</Badge>}
      </div>

      {(visitor.email || visitor.phone || visitor.linkedin_url) && (
        <div className="grid grid-cols-3 gap-2">
          {mail && (
            <a href={mail} className="flex h-11 items-center justify-center gap-2 border border-foreground bg-foreground text-sm font-semibold text-background">
              <Mail className="h-4 w-4" /> Email
            </a>
          )}
          {visitor.phone && (
            <a href={`tel:${visitor.phone.replace(/[^\d+]/g, '')}`} className="flex h-11 items-center justify-center gap-2 border border-border text-sm font-semibold text-foreground hover:bg-secondary">
              <Phone className="h-4 w-4" /> Call
            </a>
          )}
          {visitor.linkedin_url && (
            <a href={visitor.linkedin_url} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 border border-border text-sm font-semibold text-foreground hover:bg-secondary">
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
          )}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-5 text-sm">
        {[
          ['Name', visitor.name],
          ['Title', visitor.job_title],
          ['Company', visitor.company],
          ['Email', visitor.email],
          ['Phone', visitor.phone],
          ['Company website', visitor.company_domain],
          ['Network', [visitor.organization, visitor.network_type ? NETWORK_LABEL[visitor.network_type] : null].filter(Boolean).join(' · ')],
          ['Network website', visitor.organization_domain],
          ['Location', place(visitor)],
          ['Device', [visitor.device, visitor.os, visitor.browser].filter(Boolean).join(' · ')],
          ['Source', sourceOf(visitor)],
          ['First page', visitor.first_page],
          ['First seen', new Date(visitor.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })],
          ['Page views', String(visitor.pageview_count)],
          ['Intent pages', intentPages.join(', ')],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="break-words font-medium text-foreground">{v}</dd>
            </div>
          ))}
      </dl>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-5">
        {visitor.lead_id ? (
          <Link to="/admin/leads" className="inline-flex h-10 items-center gap-2 border border-border px-4 text-sm font-semibold text-foreground hover:bg-secondary">
            <UserCheck className="h-4 w-4 text-primary" /> In your leads
          </Link>
        ) : visitor.email ? (
          <button
            type="button"
            onClick={() => addLead.mutate()}
            disabled={addLead.isPending}
            className="inline-flex h-10 items-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" /> {addLead.isPending ? 'Adding…' : 'Add to leads'}
          </button>
        ) : null}
        {(['new', 'contacted', 'ignored'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => update.mutate({ status: s })}
            className={cn('h-10 border px-3 text-sm font-medium capitalize', visitor.status === s ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground')}
          >
            {s}
          </button>
        ))}
      </div>
      {addLead.isError && <p className="text-sm text-destructive">Couldn't add this lead. Try again.</p>}

      <div>
        <label htmlFor="visitor-notes" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Notes</label>
        <textarea
          id="visitor-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => notes !== (visitor.notes ?? '') && update.mutate({ notes: notes || null })}
          className="mt-2 w-full resize-none border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
          placeholder="Who is this, what did you send, what's next…"
        />
      </div>

      <div className="border-t border-border pt-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Browsing journey</p>
        <VisitorJourney
          visitorId={visitor.identity_source === 'provider' ? null : visitor.id}
          emptyText={visitor.identity_source === 'provider' ? `Identified by ${visitor.provider_name ?? 'your provider'} on ${visitor.last_page ?? 'your site'}.` : 'No page views recorded.'}
        />
      </div>
      <button type="button" onClick={onClose} className="text-sm text-muted-foreground underline underline-offset-2">Close</button>
    </div>
  );
}

export function AdminVisitors() {
  const [days, setDays] = useState(7);
  const [segment, setSegment] = useState<Segment>('All');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [hideHosting, setHideHosting] = useState(true);
  const { data, isLoading, error } = useVisitors(days);

  const intentByVisitor = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const v of data?.views ?? []) {
      if (!INTENT_PAGE.test(v.path)) continue;
      if (!m.has(v.visitor_id)) m.set(v.visitor_id, new Set());
      m.get(v.visitor_id)!.add(v.path);
    }
    return m;
  }, [data]);

  // Cloud/VPN/proxy traffic is mostly bots and privacy relays; hidden unless asked for (or identified)
  const all = (data?.visitors ?? []).filter((v) => !hideHosting || v.network_type !== 'hosting' || v.identity_source);
  const highIntent = (v: Visitor) => intentByVisitor.has(v.id) || v.pageview_count >= 6 || v.visit_count >= 3;
  const shown = all.filter((v) => {
    if (segment === 'Identified' && !v.identity_source) return false;
    if (segment === 'High intent' && !highIntent(v)) return false;
    if (segment === 'Returning' && v.visit_count < 2) return false;
    if (segment === 'On site now' && !isLive(v)) return false;
    if (segment === 'Companies' && !companyOf(v)) return false;
    if (q.trim()) {
      const hay = [v.name, v.email, v.company, v.organization, v.organization_domain, v.job_title, v.city, v.region, v.last_page, v.first_page, v.utm_campaign, v.utm_source].join(' ').toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });
  const open = all.find((v) => v.id === openId) ?? null;

  /** Visitors grouped by company: identified companies and organizations' own networks. */
  const companies = useMemo(() => {
    const m = new Map<string, { name: string; domain: string | null; visitors: Visitor[]; views: number; intent: Set<string>; last: string; places: Set<string> }>();
    for (const v of shown) {
      const name = companyOf(v);
      if (!name) continue;
      const domain = companyDomain(v);
      const key = (domain ?? name).toLowerCase();
      const c = m.get(key) ?? { name, domain, visitors: [], views: 0, intent: new Set<string>(), last: v.last_seen, places: new Set<string>() };
      c.visitors.push(v);
      c.views += v.pageview_count;
      intentByVisitor.get(v.id)?.forEach((p) => c.intent.add(p));
      if (v.last_seen > c.last) c.last = v.last_seen;
      if (place(v)) c.places.add(place(v));
      m.set(key, c);
    }
    return [...m.values()].sort((x, y) => (y.last > x.last ? 1 : -1));
  }, [shown, intentByVisitor]);

  const kpis = [
    { label: 'On site now', value: all.filter(isLive).length },
    { label: `Visitors · ${RANGES.find((r) => r.days === days)?.label}`, value: all.length },
    { label: 'Identified', value: all.filter((v) => v.identity_source).length },
    { label: 'Companies', value: new Set(all.map((v) => (companyDomain(v) ?? companyOf(v) ?? '').toLowerCase()).filter(Boolean)).size },
    { label: 'High intent', value: all.filter(highIntent).length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">Everyone browsing your website, what they looked at, and who they are once identified. Updates every 30 seconds.</p>
        <div className="flex border border-border bg-background p-0.5">
          {RANGES.map((r) => (
            <button key={r.days} type="button" onClick={() => setDays(r.days)} className={cn('px-3 py-1.5 text-sm font-medium', days === r.days ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.label} className="border border-border bg-background p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{k.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-foreground">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {SEGMENTS.map((s) => (
            <button key={s} type="button" onClick={() => setSegment(s)} className={cn('border px-3 py-1.5 text-sm font-medium', segment === s ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground')}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={hideHosting} onChange={(e) => setHideHosting(e.target.checked)} className="h-4 w-4 accent-primary" />
          Hide cloud &amp; VPN traffic
        </label>
        <label className="flex h-10 items-center gap-2 border border-border bg-background px-3 lg:w-72">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, company, city, page…" className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />
        </label>
        </div>
      </div>

      <div className="border border-border bg-background">
        {error ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Couldn't load visitors. Make sure the visitor_intelligence migration has run.</p>
        ) : isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading visitors…</p>
        ) : segment === 'Companies' ? (
          companies.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <Building2 className="h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-medium text-foreground">No companies identified yet</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">Companies appear when someone browses from their organization's own network, or when a visitor is identified by a form or provider.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {companies.map((c) => (
                <li key={c.domain ?? c.name}>
                  <button type="button" onClick={() => { setSegment('All'); setQ(c.domain ?? c.name); }} className="flex w-full items-start gap-4 p-4 text-left hover:bg-secondary/50">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden border border-border bg-background">
                      {favicon(c.domain) ? <img src={favicon(c.domain)!} alt="" className="h-6 w-6" loading="lazy" /> : <Building2 className="h-4 w-4 text-muted-foreground" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-foreground">{c.name}</span>
                        {c.visitors.some(isLive) && <Badge tone="green"><Radio className="h-3 w-3" /> Live</Badge>}
                        {c.visitors.some((v) => v.identity_source) && <Badge tone="primary">Identified people</Badge>}
                        {(c.intent.size > 0 || c.views >= 6) && <Badge tone="amber"><Flame className="h-3 w-3" /> Intent</Badge>}
                      </div>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {c.domain && <a href={`https://${c.domain}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="underline-offset-2 hover:underline">{c.domain}</a>}
                        {c.places.size > 0 && ` · ${[...c.places].slice(0, 2).join(' / ')}`}
                      </p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {c.visitors.length} visitor{c.visitors.length === 1 ? '' : 's'} · {c.views} page view{c.views === 1 ? '' : 's'}
                        {c.intent.size > 0 && ` · viewed ${[...c.intent].slice(0, 3).join(', ')}`}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(c.last)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center">
            <Globe2 className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-medium text-foreground">No visitors here yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Page views appear within seconds of someone opening your website.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {shown.map((v) => {
              const name = displayName(v);
              const intent = intentByVisitor.get(v.id);
              return (
                <li key={v.id}>
                  <button type="button" onClick={() => setOpenId(v.id)} className="flex w-full items-start gap-4 p-4 text-left hover:bg-secondary/50">
                    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center text-sm font-semibold', v.identity_source ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground')}>
                      {v.identity_source ? initials(name) : favicon(companyDomain(v)) ? <img src={favicon(companyDomain(v))!} alt="" className="h-6 w-6" loading="lazy" /> : companyOf(v) ? <Building2 className="h-4 w-4" /> : <Globe2 className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-foreground">{name}</span>
                        {isLive(v) && <Badge tone="green"><Radio className="h-3 w-3" /> Live</Badge>}
                        {v.identity_source && <Badge tone="primary">{v.identity_source === 'form' ? 'Form' : v.provider_name ?? 'Identified'}</Badge>}
                        {highIntent(v) && <Badge tone="amber"><Flame className="h-3 w-3" /> Intent</Badge>}
                        {v.lead_id && <Badge>Lead</Badge>}
                        {v.status === 'contacted' && <Badge>Contacted</Badge>}
                      </div>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {[v.job_title, v.identity_source && v.company !== name ? v.company : null].filter(Boolean).join(' · ') ||
                          (v.organization && v.organization !== name ? `${v.organization}${v.network_type === 'isp' ? ' (home/mobile)' : ''}` : orgNetwork(v) ? NETWORK_LABEL[v.network_type!] : '')}
                        {place(v) && (
                          <span className="ml-1 inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {place(v)}
                          </span>
                        )}
                      </p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {sourceOf(v)} · {v.pageview_count} page{v.pageview_count === 1 ? '' : 's'} · {v.visit_count} visit{v.visit_count === 1 ? '' : 's'}
                        {intent ? ` · viewed ${[...intent].slice(0, 3).join(', ')}` : v.last_page ? ` · last on ${v.last_page}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(v.last_seen)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <details className="border border-border bg-background p-5 text-sm">
        <summary className="cursor-pointer font-semibold text-foreground">How visitors get identified</summary>
        <div className="mt-3 space-y-3 text-muted-foreground">
          <p>
            <strong className="text-foreground">Automatically:</strong> every visitor is tracked anonymously (pages, source, approximate location, device). When someone submits any form on the site, they're identified and their whole browsing history is attached to the lead.
          </p>
          <p>
            <strong className="text-foreground">Company networks:</strong> when someone browses from their organization's own network (an office, hospital, school or agency rather than home or mobile internet), the visitor shows that organization and appears under <em>Companies</em>. Network data comes from IPinfo. It identifies the organization, not the individual, and people working from home show as home internet.
          </p>
          <p>
            <strong className="text-foreground">Person-level identification</strong> (names of visitors who never fill out a form) requires a third-party identification provider with its own identity data. Point the provider's webhook at:
          </p>
          <code className="block break-all bg-secondary px-3 py-2 text-foreground">{`${siteConfig.url}/.netlify/functions/visitor-webhook?secret=YOUR_VISITOR_WEBHOOK_SECRET&provider=ProviderName`}</code>
          <p>
            Check the provider's own compliance terms, keep your privacy policy current, and only email identified visitors in ways the CAN-SPAM Act and your provider's terms allow.
            <a href="/privacy-policy" target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-1 underline">
              Privacy policy <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </details>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {open && (
            <>
              <SheetHeader className="mb-6 text-left">
                <SheetTitle className="font-display text-2xl">{displayName(open)}</SheetTitle>
                <SheetDescription>
                  {[open.job_title, open.company, place(open)].filter(Boolean).join(' · ') || 'Anonymous visitor'} · last seen {timeAgo(open.last_seen)}
                </SheetDescription>
              </SheetHeader>
              <VisitorDetail key={open.id} visitor={open} intentPages={[...(intentByVisitor.get(open.id) ?? [])]} onClose={() => setOpenId(null)} />
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
