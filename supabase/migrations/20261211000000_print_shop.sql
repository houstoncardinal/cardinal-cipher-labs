-- Print shop (Gelato print-on-demand): settings, orders, a price cache and the storage bucket for
-- customer artwork and print files. Customers never read these tables directly: the print-api
-- Netlify function (service role) validates everything, and only admins can read orders.

-- ── Settings (single row) ────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.print_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  markup_pct NUMERIC NOT NULL DEFAULT 60 CHECK (markup_pct >= 0 AND markup_pct <= 500),
  product_markup JSONB NOT NULL DEFAULT '{}'::jsonb,          -- { "business-cards": 80, … } overrides
  disabled_products TEXT[] NOT NULL DEFAULT '{}',
  shipping_markup_pct NUMERIC NOT NULL DEFAULT 0 CHECK (shipping_markup_pct >= 0 AND shipping_markup_pct <= 200),
  auto_submit BOOLEAN NOT NULL DEFAULT false,                  -- false: paid orders wait for admin review
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT print_settings_product_markup_obj CHECK (jsonb_typeof(product_markup) = 'object')
);
INSERT INTO public.print_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.print_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage print settings" ON public.print_settings;
CREATE POLICY "Admins manage print settings" ON public.print_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ── Orders ───────────────────────────────────────────────────────────────────────────────────────
CREATE SEQUENCE IF NOT EXISTS public.print_order_number START 1001;

CREATE TABLE IF NOT EXISTS public.print_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number INT NOT NULL UNIQUE DEFAULT nextval('public.print_order_number'),
  -- Lets the customer open their order page without an account (sent only to them)
  access_token TEXT NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN (
    'pending_payment', 'awaiting_invoice', 'paid', 'submitted', 'in_production', 'shipped', 'delivered', 'canceled', 'refunded', 'failed'
  )),
  email TEXT NOT NULL CHECK (char_length(email) <= 254),
  name TEXT NOT NULL CHECK (char_length(name) <= 120),
  phone TEXT CHECK (char_length(phone) <= 40),
  company TEXT CHECK (char_length(company) <= 120),
  shipping_address JSONB NOT NULL,
  items JSONB NOT NULL CHECK (jsonb_typeof(items) = 'array' AND jsonb_array_length(items) BETWEEN 1 AND 25),
  shipping_method TEXT NOT NULL DEFAULT 'normal' CHECK (shipping_method IN ('normal', 'express')),
  shipping_label TEXT,
  delivery_estimate JSONB,
  currency TEXT NOT NULL DEFAULT 'USD',
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  shipping NUMERIC(10, 2) NOT NULL CHECK (shipping >= 0),
  tax NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (tax >= 0),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  cost_items NUMERIC(10, 2),           -- what Gelato charges you, at checkout time
  cost_shipping NUMERIC(10, 2),
  customer_notes TEXT CHECK (char_length(customer_notes) <= 2000),
  stripe_session_id TEXT,
  stripe_payment_intent TEXT,
  paid_at TIMESTAMPTZ,
  gelato_order_id TEXT,
  gelato_status TEXT,
  submitted_at TIMESTAMPTZ,
  tracking JSONB NOT NULL DEFAULT '[]'::jsonb,
  events JSONB NOT NULL DEFAULT '[]'::jsonb,                  -- [{ at, type, note }]
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS print_orders_created_idx ON public.print_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS print_orders_status_idx ON public.print_orders (status);
CREATE INDEX IF NOT EXISTS print_orders_stripe_idx ON public.print_orders (stripe_session_id);
CREATE INDEX IF NOT EXISTS print_orders_gelato_idx ON public.print_orders (gelato_order_id);

ALTER TABLE public.print_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read print orders" ON public.print_orders;
CREATE POLICY "Admins read print orders" ON public.print_orders FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS "Admins update print orders" ON public.print_orders;
CREATE POLICY "Admins update print orders" ON public.print_orders FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS print_orders_touch ON public.print_orders;
CREATE TRIGGER print_orders_touch BEFORE UPDATE ON public.print_orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS print_settings_touch ON public.print_settings;
CREATE TRIGGER print_settings_touch BEFORE UPDATE ON public.print_settings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ── Gelato price cache (service role only) ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.print_price_cache (
  product_uid TEXT NOT NULL,
  country TEXT NOT NULL,
  tiers JSONB NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (product_uid, country)
);
ALTER TABLE public.print_price_cache ENABLE ROW LEVEL SECURITY;

-- ── Storage: customer artwork, previews and print files ──────────────────────────────────────────
-- Public read (Gelato downloads print files by URL; paths are random UUIDs). No write policies:
-- uploads only happen through signed upload URLs issued by the print-api function.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('print-files', 'print-files', true, 104857600, ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;
