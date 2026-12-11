-- Stripe keys for the print shop, pasted in /admin/print-settings and stored encrypted (AES-256-GCM,
-- netlify/lib/google.ts encrypt). Service role only: RLS on, no policies.
CREATE TABLE IF NOT EXISTS public.print_secrets (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  stripe_secret_enc TEXT,
  stripe_account TEXT,
  stripe_mode TEXT CHECK (stripe_mode IN ('test', 'live')),
  stripe_webhook_id TEXT,
  stripe_webhook_secret_enc TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.print_secrets ENABLE ROW LEVEL SECURITY;
