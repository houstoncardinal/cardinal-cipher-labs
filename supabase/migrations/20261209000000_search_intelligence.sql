-- Search intelligence: Google Search Console + Google Analytics 4 in /admin.
--
-- * google_connection holds the OAuth connection (refresh token encrypted by the Netlify
--   functions before it is stored). No policies: only the server (service role) can read it.
-- * seo_snapshots keeps every sync's organized data, seo_metrics_daily keeps day-by-day totals
--   forever (Google only keeps 16 months), seo_insights is the managed list of problems,
--   opportunities and wins, and seo_keywords is the list of tracked keywords.
-- Safe to run more than once.

-- ── Connection (server only) ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.google_connection (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  google_email TEXT,
  refresh_token_enc TEXT NOT NULL,
  scopes TEXT,
  gsc_site TEXT,
  ga4_property TEXT,
  ga4_property_name TEXT,
  connected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_sync_at TIMESTAMP WITH TIME ZONE,
  last_sync_status TEXT,
  last_sync_error TEXT
);
ALTER TABLE public.google_connection ENABLE ROW LEVEL SECURITY;

-- ── Synced data ──────────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.seo_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  source TEXT NOT NULL CHECK (source IN ('gsc', 'ga4', 'crawl', 'pagespeed', 'inspection')),
  period_start DATE,
  period_end DATE,
  data JSONB NOT NULL
);
CREATE INDEX IF NOT EXISTS seo_snapshots_source_idx ON public.seo_snapshots (source, created_at DESC);

CREATE TABLE IF NOT EXISTS public.seo_metrics_daily (
  date DATE NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('gsc', 'ga4')),
  metrics JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  PRIMARY KEY (date, source)
);

CREATE TABLE IF NOT EXISTS public.seo_keywords (
  keyword TEXT PRIMARY KEY CHECK (char_length(keyword) BETWEEN 2 AND 120),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
INSERT INTO public.seo_keywords (keyword) VALUES
  ('web design houston'),
  ('houston web design'),
  ('website design houston'),
  ('web design company houston'),
  ('web development houston'),
  ('app development houston')
ON CONFLICT (keyword) DO NOTHING;

-- ── Insights (managed in /admin/insights) ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.seo_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,                 -- stable id of the finding, e.g. "gsc:low-ctr:web design houston"
  source TEXT NOT NULL CHECK (source IN ('gsc', 'ga4', 'crawl', 'pagespeed', 'inspection')),
  category TEXT NOT NULL CHECK (category IN ('problem', 'opportunity', 'win')),
  kind TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
  title TEXT NOT NULL,
  detail TEXT,
  fix JSONB NOT NULL DEFAULT '[]'::jsonb,   -- ordered steps
  page TEXT,
  query TEXT,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  impact NUMERIC,                           -- estimated extra clicks or visits per month
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'done', 'dismissed', 'resolved')),
  active BOOLEAN NOT NULL DEFAULT true,     -- detected in the latest check
  notes TEXT,
  first_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS seo_insights_status_idx ON public.seo_insights (status, severity);

-- ── Policies: admins only ────────────────────────────────────────────────────────────────────────
DO $$
DECLARE
  t TEXT;
  p RECORD;
BEGIN
  FOREACH t IN ARRAY ARRAY['seo_snapshots', 'seo_metrics_daily', 'seo_keywords', 'seo_insights'] LOOP
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
    END LOOP;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Admins can view %1$s" ON public.%1$I FOR SELECT TO authenticated USING (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can add %1$s" ON public.%1$I FOR INSERT TO authenticated WITH CHECK (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can update %1$s" ON public.%1$I FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can delete %1$s" ON public.%1$I FOR DELETE TO authenticated USING (public.is_admin())', t);
  END LOOP;
END $$;

-- ── Apply a check's findings ─────────────────────────────────────────────────────────────────────
-- Upserts every finding from one source and marks the rest of that source's findings as no longer
-- detected. Open findings that disappear are resolved automatically; a resolved finding that comes
-- back reopens. Your status, notes and first-seen date are never overwritten.
CREATE OR REPLACE FUNCTION public.apply_seo_insights(p_source TEXT, p_items JSONB)
RETURNS INTEGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  n INTEGER;
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'not allowed';
  END IF;

  INSERT INTO public.seo_insights AS s (key, source, category, kind, severity, title, detail, fix, page, query, metrics, impact)
  SELECT i->>'key', p_source, i->>'category', i->>'kind', i->>'severity', i->>'title', i->>'detail',
         COALESCE(i->'fix', '[]'::jsonb), i->>'page', i->>'query', COALESCE(i->'metrics', '{}'::jsonb),
         NULLIF(i->>'impact', '')::numeric
  FROM jsonb_array_elements(p_items) AS i
  ON CONFLICT (key) DO UPDATE SET
    category = EXCLUDED.category,
    kind = EXCLUDED.kind,
    severity = EXCLUDED.severity,
    title = EXCLUDED.title,
    detail = EXCLUDED.detail,
    fix = EXCLUDED.fix,
    page = EXCLUDED.page,
    query = EXCLUDED.query,
    metrics = EXCLUDED.metrics,
    impact = EXCLUDED.impact,
    active = true,
    last_seen_at = now(),
    status = CASE WHEN s.status = 'resolved' THEN 'open' ELSE s.status END,
    resolved_at = CASE WHEN s.status = 'resolved' THEN NULL ELSE s.resolved_at END,
    updated_at = now();
  GET DIAGNOSTICS n = ROW_COUNT;

  UPDATE public.seo_insights SET
    active = false,
    status = CASE WHEN status IN ('open', 'in_progress') THEN 'resolved' ELSE status END,
    resolved_at = CASE WHEN status IN ('open', 'in_progress') THEN now() ELSE resolved_at END,
    updated_at = now()
  WHERE source = p_source
    AND active
    AND key NOT IN (SELECT i->>'key' FROM jsonb_array_elements(p_items) AS i);

  RETURN n;
END;
$$;
REVOKE ALL ON FUNCTION public.apply_seo_insights(TEXT, JSONB) FROM public;
GRANT EXECUTE ON FUNCTION public.apply_seo_insights(TEXT, JSONB) TO authenticated, service_role;
