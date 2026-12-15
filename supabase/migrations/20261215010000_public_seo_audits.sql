-- Public SEO audit tool (/seo-audit): any visitor can audit a site; the full report unlocks with
-- their name and email (a lead). Audits run through the seo-audit Netlify function (service role),
-- which enforces the limits in seo_tool_settings. Visitors never read or write these tables directly.
-- Safe to run more than once.

ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'admin';
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'done';
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS ip_hash TEXT;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS job_id TEXT;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS serp JSONB;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS lead_name TEXT;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS lead_email TEXT;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS lead_phone TEXT;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS lead_company TEXT;
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS unlocked_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.seo_audits ALTER COLUMN report DROP NOT NULL;
ALTER TABLE public.seo_audits ALTER COLUMN score SET DEFAULT 0;

ALTER TABLE public.seo_audits DROP CONSTRAINT IF EXISTS seo_audits_source_check;
ALTER TABLE public.seo_audits ADD CONSTRAINT seo_audits_source_check CHECK (source IN ('admin', 'public'));
ALTER TABLE public.seo_audits DROP CONSTRAINT IF EXISTS seo_audits_status_check;
ALTER TABLE public.seo_audits ADD CONSTRAINT seo_audits_status_check CHECK (status IN ('running', 'done', 'failed'));

CREATE INDEX IF NOT EXISTS seo_audits_public_idx ON public.seo_audits (source, created_at DESC);
CREATE INDEX IF NOT EXISTS seo_audits_ip_idx ON public.seo_audits (ip_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS seo_audits_url_idx ON public.seo_audits (url, created_at DESC);

-- Limits for the public tool, edited in /admin/seo-analyzer. One row.
CREATE TABLE IF NOT EXISTS public.seo_tool_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  public_enabled BOOLEAN NOT NULL DEFAULT true,
  daily_limit INTEGER NOT NULL DEFAULT 20 CHECK (daily_limit BETWEEN 0 AND 1000),
  per_visitor_limit INTEGER NOT NULL DEFAULT 3 CHECK (per_visitor_limit BETWEEN 1 AND 50),
  max_pages INTEGER NOT NULL DEFAULT 10 CHECK (max_pages BETWEEN 3 AND 25),
  allow_keyword BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
INSERT INTO public.seo_tool_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.seo_tool_settings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Admins can view seo_tool_settings" ON public.seo_tool_settings;
  DROP POLICY IF EXISTS "Admins can update seo_tool_settings" ON public.seo_tool_settings;
  CREATE POLICY "Admins can view seo_tool_settings" ON public.seo_tool_settings FOR SELECT TO authenticated USING (public.is_admin());
  CREATE POLICY "Admins can update seo_tool_settings" ON public.seo_tool_settings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
END $$;
