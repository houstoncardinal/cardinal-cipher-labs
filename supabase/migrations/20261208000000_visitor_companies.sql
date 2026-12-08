-- Company-level visitor identification: the network a visitor browses from (via IPinfo, looked
-- up server-side in the `track` function) plus its website domain and a network type, so the
-- admin can see which businesses are visiting even when nobody fills out a form.
--   network_type: 'business' | 'education' | 'government' | 'isp' (home/mobile internet)
--                 | 'hosting' (cloud, VPN or proxy: often bots or privacy relays)

ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS organization_domain TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS network_type TEXT
  CHECK (network_type IS NULL OR network_type IN ('business', 'education', 'government', 'isp', 'hosting'));
CREATE INDEX IF NOT EXISTS visitors_org_domain_idx ON public.visitors (organization_domain) WHERE organization_domain IS NOT NULL;

DROP FUNCTION IF EXISTS public.track_pageview(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT);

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
  p_organization TEXT,
  p_organization_domain TEXT DEFAULT NULL,
  p_network_type TEXT DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.visitors AS v (
    id, visit_count, pageview_count, last_session_id, first_page, first_referrer, utm_source, utm_medium, utm_campaign,
    last_page, city, region, country, timezone, device, browser, os, language, organization, organization_domain, network_type
  ) VALUES (
    p_visitor_id, 1, 1, p_session_id, p_path, NULLIF(p_referrer, ''), NULLIF(p_utm_source, ''), NULLIF(p_utm_medium, ''), NULLIF(p_utm_campaign, ''),
    p_path, p_city, p_region, p_country, p_timezone, p_device, p_browser, p_os, p_language, p_organization, p_organization_domain, p_network_type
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
    -- a new session can come from a different network (office vs home); keep the most recent one
    organization = COALESCE(p_organization, v.organization),
    organization_domain = COALESCE(p_organization_domain, v.organization_domain),
    network_type = COALESCE(p_network_type, v.network_type),
    utm_source = COALESCE(v.utm_source, NULLIF(p_utm_source, '')),
    utm_medium = COALESCE(v.utm_medium, NULLIF(p_utm_medium, '')),
    utm_campaign = COALESCE(v.utm_campaign, NULLIF(p_utm_campaign, ''));

  INSERT INTO public.page_views (visitor_id, session_id, path, title, referrer, utm_source, utm_medium, utm_campaign)
  VALUES (p_visitor_id, p_session_id, p_path, p_title, NULLIF(p_referrer, ''), NULLIF(p_utm_source, ''), NULLIF(p_utm_medium, ''), NULLIF(p_utm_campaign, ''));
END;
$$;
REVOKE ALL ON FUNCTION public.track_pageview(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.track_pageview(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO service_role;
