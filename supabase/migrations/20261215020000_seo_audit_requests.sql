-- Free SEO audit follow-ups: one-click requests a visitor makes after unlocking their report
-- (video walkthrough, fixed-price quote, 30-day re-check). Written only by the seo-audit function.
ALTER TABLE public.seo_audits ADD COLUMN IF NOT EXISTS requests JSONB NOT NULL DEFAULT '[]'::jsonb;
