-- Google sign-in keys (OAuth client) saved from /admin/connections, so connecting Google needs no
-- Netlify settings or redeploy. The secret is encrypted by the Netlify functions before storage.
-- No policies: only the server (service role) can read or write it.
CREATE TABLE IF NOT EXISTS public.google_app (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  client_id TEXT NOT NULL,
  client_secret_enc TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.google_app ENABLE ROW LEVEL SECURITY;
