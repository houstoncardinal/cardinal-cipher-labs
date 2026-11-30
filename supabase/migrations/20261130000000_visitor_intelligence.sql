-- Visitor intelligence: first-party website analytics, journeys, and identification.
--
-- * Every page view is recorded by the `track` Netlify function (server-side, service role key),
--   so the public website key can neither read nor write these tables.
-- * A visitor becomes "identified" when they submit a form (their lead is linked to their full
--   browsing history) or when an identification provider posts a match to the `visitor-webhook`
--   function.
-- * Raw IP addresses are never stored; only the approximate location Netlify derives from them.

CREATE TABLE IF NOT EXISTS public.visitors (
  id UUID PRIMARY KEY,                       -- anonymous id from the browser (localStorage), or random for provider records
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),   -- first seen
  last_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  visit_count INTEGER NOT NULL DEFAULT 0,    -- sessions
  pageview_count INTEGER NOT NULL DEFAULT 0,
  last_session_id TEXT,

  -- First touch
  first_page TEXT,
  first_referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  last_page TEXT,

  -- Approximate location and device (no raw IP)
  city TEXT,
  region TEXT,
  country TEXT,
  timezone TEXT,
  device TEXT,
  browser TEXT,
  os TEXT,
  language TEXT,
  organization TEXT,                         -- network owner (company network or ISP), when a lookup token is configured

  -- Identity (from a form submission or an identification provider)
  identity_source TEXT CHECK (identity_source IN ('form', 'provider')),
  identified_at TIMESTAMP WITH TIME ZONE,
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  job_title TEXT,
  linkedin_url TEXT,
  company_domain TEXT,
  provider_name TEXT,
  provider_payload JSONB,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,

  -- Admin workflow
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'ignored')),
  notes TEXT
);

CREATE INDEX IF NOT EXISTS visitors_last_seen_idx ON public.visitors (last_seen DESC);
CREATE INDEX IF NOT EXISTS visitors_identified_idx ON public.visitors (identified_at DESC) WHERE identified_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.page_views (
  id BIGSERIAL PRIMARY KEY,
  visitor_id UUID NOT NULL REFERENCES public.visitors(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  path TEXT NOT NULL,
  title TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT
);

CREATE INDEX IF NOT EXISTS page_views_visitor_idx ON public.page_views (visitor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS page_views_created_idx ON public.page_views (created_at DESC);

-- Leads remember which visitor submitted them
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS visitor_id UUID;

-- ── Access: admins only. No anon/website access at all (tracking goes through the function). ──
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view visitors" ON public.visitors;
DROP POLICY IF EXISTS "Admins can update visitors" ON public.visitors;
DROP POLICY IF EXISTS "Admins can delete visitors" ON public.visitors;
DROP POLICY IF EXISTS "Admins can view page views" ON public.page_views;
DROP POLICY IF EXISTS "Admins can delete page views" ON public.page_views;
CREATE POLICY "Admins can view visitors" ON public.visitors FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can update visitors" ON public.visitors FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can delete visitors" ON public.visitors FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can view page views" ON public.page_views FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can delete page views" ON public.page_views FOR DELETE TO authenticated USING (public.is_admin());

-- ── Record one page view atomically (called by the track function with the service role key) ──
CREATE OR REPLACE FUNCTION public.track_pageview(
  p_visitor_id UUID,
  p_session_id TEXT,
  p_path TEXT,
  p_title TEXT,
  p_referrer TEXT,
  p_utm_source TEXT,
  p_utm_medium TEXT,
  p_utm_campaign TEXT,
  p_city TEXT,
  p_region TEXT,
  p_country TEXT,
  p_timezone TEXT,
  p_device TEXT,
  p_browser TEXT,
  p_os TEXT,
  p_language TEXT,
  p_organization TEXT
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.visitors AS v (
    id, visit_count, pageview_count, last_session_id, first_page, first_referrer, utm_source, utm_medium, utm_campaign,
    last_page, city, region, country, timezone, device, browser, os, language, organization
  ) VALUES (
    p_visitor_id, 1, 1, p_session_id, p_path, NULLIF(p_referrer, ''), NULLIF(p_utm_source, ''), NULLIF(p_utm_medium, ''), NULLIF(p_utm_campaign, ''),
    p_path, p_city, p_region, p_country, p_timezone, p_device, p_browser, p_os, p_language, p_organization
  )
  ON CONFLICT (id) DO UPDATE SET
    last_seen = now(),
    pageview_count = v.pageview_count + 1,
    visit_count = v.visit_count + CASE WHEN v.last_session_id IS DISTINCT FROM p_session_id THEN 1 ELSE 0 END,
    last_session_id = p_session_id,
    last_page = p_path,
    city = COALESCE(p_city, v.city),
    region = COALESCE(p_region, v.region),
    country = COALESCE(p_country, v.country),
    timezone = COALESCE(p_timezone, v.timezone),
    device = COALESCE(p_device, v.device),
    browser = COALESCE(p_browser, v.browser),
    os = COALESCE(p_os, v.os),
    language = COALESCE(p_language, v.language),
    organization = COALESCE(p_organization, v.organization),
    -- keep the first-touch campaign, but record one if the visitor arrived without one before
    utm_source = COALESCE(v.utm_source, NULLIF(p_utm_source, '')),
    utm_medium = COALESCE(v.utm_medium, NULLIF(p_utm_medium, '')),
    utm_campaign = COALESCE(v.utm_campaign, NULLIF(p_utm_campaign, ''));

  INSERT INTO public.page_views (visitor_id, session_id, path, title, referrer, utm_source, utm_medium, utm_campaign)
  VALUES (p_visitor_id, p_session_id, p_path, p_title, NULLIF(p_referrer, ''), NULLIF(p_utm_source, ''), NULLIF(p_utm_medium, ''), NULLIF(p_utm_campaign, ''));
END;
$$;
REVOKE ALL ON FUNCTION public.track_pageview(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.track_pageview(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO service_role;

-- ── When a lead arrives with a visitor id, identify that visitor and link the lead ──
CREATE OR REPLACE FUNCTION public.identify_visitor_from_lead() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.visitor_id IS NOT NULL THEN
    UPDATE public.visitors SET
      lead_id = NEW.id,
      identity_source = 'form',
      identified_at = COALESCE(identified_at, now()),
      name = NEW.name,
      email = NEW.email,
      phone = COALESCE(NEW.phone, phone),
      company = COALESCE(NEW.company, company)
    WHERE id = NEW.visitor_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS leads_identify_visitor ON public.leads;
CREATE TRIGGER leads_identify_visitor AFTER INSERT ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.identify_visitor_from_lead();

-- Keep 13 months of page views (enough for year-over-year), then let them go
CREATE OR REPLACE FUNCTION public.prune_page_views() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.page_views WHERE created_at < now() - interval '13 months';
$$;
REVOKE ALL ON FUNCTION public.prune_page_views() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.prune_page_views() TO service_role;
