-- Itemized quotes on leads: what a visitor added to an à la carte quote (e.g. Graphic Design),
-- stored as structured lines plus the estimate shown to them.
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS quote_items JSONB;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS quote_estimate NUMERIC(12, 2);

-- Sane sizes for anything the public form can send
ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_quote_items_shape;
ALTER TABLE public.leads ADD CONSTRAINT leads_quote_items_shape CHECK (
  quote_items IS NULL OR (jsonb_typeof(quote_items) = 'array' AND jsonb_array_length(quote_items) <= 60 AND length(quote_items::text) <= 20000)
);
ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_quote_estimate_range;
ALTER TABLE public.leads ADD CONSTRAINT leads_quote_estimate_range CHECK (quote_estimate IS NULL OR quote_estimate BETWEEN 0 AND 10000000);
