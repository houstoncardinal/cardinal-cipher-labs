-- A Google PageSpeed Insights API key (pasted in /admin/connections), stored alongside the Firecrawl
-- key. Without one, PageSpeed requests share Google's anonymous daily quota, which is usually used up.
ALTER TABLE public.api_keys DROP CONSTRAINT IF EXISTS api_keys_provider_check;
ALTER TABLE public.api_keys ADD CONSTRAINT api_keys_provider_check CHECK (provider IN ('firecrawl', 'pagespeed'));
