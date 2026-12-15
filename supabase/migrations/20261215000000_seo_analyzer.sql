-- SEO analyzer (/admin/seo-analyzer), powered by Firecrawl.
--
-- * api_keys holds third-party API keys pasted in /admin (Firecrawl first), encrypted by the
--   Netlify functions (AES-256-GCM, netlify/lib/google.ts encrypt) before storage. RLS on and no
--   policies: only the server (service role) can read or write it. The browser never sees a key.
-- * seo_audits keeps every finished audit report so it can be reopened and compared later.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.api_keys (
  provider TEXT PRIMARY KEY CHECK (provider IN ('firecrawl')),
  key_enc TEXT NOT NULL,
  key_hint TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.seo_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  url TEXT NOT NULL,
  domain TEXT NOT NULL,
  keyword TEXT,
  score SMALLINT NOT NULL,
  pages SMALLINT NOT NULL DEFAULT 0,
  issues SMALLINT NOT NULL DEFAULT 0,
  report JSONB NOT NULL
);
CREATE INDEX IF NOT EXISTS seo_audits_domain_idx ON public.seo_audits (domain, created_at DESC);
CREATE INDEX IF NOT EXISTS seo_audits_created_idx ON public.seo_audits (created_at DESC);
ALTER TABLE public.seo_audits ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Admins can view seo_audits" ON public.seo_audits;
  DROP POLICY IF EXISTS "Admins can add seo_audits" ON public.seo_audits;
  DROP POLICY IF EXISTS "Admins can delete seo_audits" ON public.seo_audits;
  CREATE POLICY "Admins can view seo_audits" ON public.seo_audits FOR SELECT TO authenticated USING (public.is_admin());
  CREATE POLICY "Admins can add seo_audits" ON public.seo_audits FOR INSERT TO authenticated WITH CHECK (public.is_admin());
  CREATE POLICY "Admins can delete seo_audits" ON public.seo_audits FOR DELETE TO authenticated USING (public.is_admin());
END $$;
