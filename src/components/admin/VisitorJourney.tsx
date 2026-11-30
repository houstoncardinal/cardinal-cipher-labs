import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

export type PageView = { path: string; title: string | null; created_at: string; session_id: string; referrer: string | null; utm_source: string | null; utm_campaign: string | null };

/** Pages that signal buying intent (pricing, estimates, contact, campaign landing pages). */
export const INTENT_PAGE = /^\/(pricing|website-cost-calculator|contact|start\/)/;

export function usePageViews(visitorId?: string | null) {
  return useQuery({
    queryKey: ['page-views', visitorId],
    enabled: !!visitorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('page_views')
        .select('path, title, created_at, session_id, referrer, utm_source, utm_campaign')
        .eq('visitor_id', visitorId!)
        .order('created_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      return (data ?? []) as PageView[];
    },
  });
}

const fmt = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
};

/** Page-by-page browsing history, newest visit first, grouped by session. */
export function VisitorJourney({ visitorId, emptyText = 'No page views recorded.' }: { visitorId?: string | null; emptyText?: string }) {
  const { data: views = [], isLoading, error } = usePageViews(visitorId);
  if (!visitorId) return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  if (isLoading) return <p className="text-sm text-muted-foreground">Loading journey…</p>;
  if (error) return <p className="text-sm text-muted-foreground">Couldn't load page views.</p>;
  if (!views.length) return <p className="text-sm text-muted-foreground">{emptyText}</p>;

  const sessions: { id: string; views: PageView[] }[] = [];
  for (const v of views) {
    const s = sessions.find((x) => x.id === v.session_id);
    if (s) s.views.push(v);
    else sessions.push({ id: v.session_id, views: [v] });
  }

  return (
    <div className="space-y-5">
      {sessions.map((s, i) => {
        const ordered = [...s.views].reverse();
        const first = ordered[0];
        const source = first.utm_source ? `${first.utm_source}${first.utm_campaign ? ` · ${first.utm_campaign}` : ''}` : first.referrer ? host(first.referrer) : 'Direct';
        return (
          <div key={s.id}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Visit {sessions.length - i} · {fmt(first.created_at)} · from {source}
            </p>
            <ol className="relative space-y-2 border-l border-border pl-4">
              {ordered.map((v, k) => (
                <li key={`${v.created_at}-${k}`} className="relative">
                  <span className={cn('absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-background', INTENT_PAGE.test(v.path) ? 'bg-primary' : 'bg-muted-foreground/40')} />
                  <p className="text-sm font-medium text-foreground">{v.path}</p>
                  <p className="text-xs text-muted-foreground">
                    {v.title ? `${v.title.replace(/ \| Cardinal Consulting$/, '')} · ` : ''}
                    {new Date(v.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
