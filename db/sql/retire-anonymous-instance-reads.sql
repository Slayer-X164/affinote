-- Only after the server-side /v/[id] reader has been deployed and verified.
-- Older versions of the recipient page use the anonymous Supabase client.
BEGIN;
DROP POLICY IF EXISTS "Anyone can read templates" ON public.template_instance;
REVOKE SELECT ON public.template_instance FROM anon;
REVOKE SELECT (id,template_id,paid,data) ON public.template_instance FROM anon;
COMMIT;
