-- Apply once after template-instance-owner.sql. If the old app is still
-- serving traffic, run finalize-checkout.sql when those writers have drained.
-- Stop and reconcile any duplicate provider IDs before retrying this migration.
BEGIN;
SET LOCAL lock_timeout = '3s';
ALTER TABLE public.template_instance ENABLE ROW LEVEL SECURITY;
-- Only preserve reads for the existing anonymous /v reader, and only
-- for already published gifts. Never re-enable a retired reader.
DO $$
DECLARE
  old_reader boolean := has_table_privilege('anon','public.template_instance','SELECT')
    AND EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='template_instance'
        AND policyname='Anyone can read templates' AND cmd='SELECT'
        AND roles=ARRAY['anon']::name[] AND qual='true'
    );
BEGIN
  REVOKE ALL ON public.template_instance FROM PUBLIC, anon, authenticated;
  IF old_reader THEN
    ALTER POLICY "Anyone can read templates" ON public.template_instance USING (paid IS TRUE);
    GRANT SELECT (id,template_id,paid,data) ON public.template_instance TO anon;
  END IF;
END $$;
ALTER TABLE public.auth_identities ADD COLUMN recovery_email varchar(255);
ALTER TABLE public.template_instance
  ADD COLUMN legacy_guest boolean NOT NULL DEFAULT false,
  ADD COLUMN linked_at timestamptz,
  ADD COLUMN link_reason text,
  ADD COLUMN checkout_key uuid;
UPDATE public.template_instance SET legacy_guest = true
WHERE user_id IS NULL AND email IS NOT NULL AND nullif(btrim(razorpay_order_id),'') IS NOT NULL;
CREATE UNIQUE INDEX instance_checkout_key ON public.template_instance(user_id,checkout_key);
CREATE UNIQUE INDEX instance_payment ON public.template_instance(payment_id) WHERE nullif(btrim(payment_id),'') IS NOT NULL;
CREATE UNIQUE INDEX instance_order ON public.template_instance(razorpay_order_id) WHERE nullif(btrim(razorpay_order_id),'') IS NOT NULL;
CREATE INDEX instance_history ON public.template_instance(user_id,created_at DESC NULLS LAST,id DESC);

CREATE TABLE public.gift_drafts (
  id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES public.users(id),
  template_id text NOT NULL, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gift_draft_owner ON public.gift_drafts(user_id,updated_at DESC);

CREATE TABLE public.payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.template_instance(id),
  order_id text UNIQUE, amount integer CHECK(amount > 0),
  currency text NOT NULL DEFAULT 'INR' CHECK(currency='INR'),
  state text NOT NULL CHECK(state IN ('creating','pending','captured','failed','review')),
  legacy boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  check_after timestamptz NOT NULL DEFAULT now() + interval '2 minutes',
  CHECK(legacy OR amount IS NOT NULL)
);
CREATE UNIQUE INDEX active_attempt ON public.payment_attempts(instance_id)
  WHERE state IN ('creating','pending','captured','review');
CREATE INDEX due_attempt ON public.payment_attempts(check_after) WHERE state IN ('creating','pending');
-- Original order receipts are instance UUIDs. Verify the historical amount
-- against the provider's order before accepting any late capture.
INSERT INTO public.payment_attempts(instance_id,order_id,legacy,state)
SELECT id,razorpay_order_id,true,CASE WHEN paid THEN 'captured' ELSE 'pending' END
FROM public.template_instance WHERE nullif(btrim(razorpay_order_id),'') IS NOT NULL;

CREATE TABLE public.capture_events (
  event_id text PRIMARY KEY, order_id text NOT NULL, payment_id text NOT NULL,
  result text NOT NULL, received_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.delivery_jobs (
  instance_id uuid PRIMARY KEY REFERENCES public.template_instance(id),
  attempts integer NOT NULL DEFAULT 0, next_try timestamptz NOT NULL DEFAULT now(),
  delivered_at timestamptz, last_error text
);
ALTER TABLE public.gift_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.capture_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_jobs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.gift_drafts, public.payment_attempts, public.capture_events, public.delivery_jobs FROM PUBLIC, anon, authenticated;

-- Call only from the server after verifying the provider signature and capture.
CREATE FUNCTION public.confirm_capture(p_order text, p_payment text, p_amount integer,
  p_currency text, p_event text, p_instance uuid)
RETURNS text LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE
  a public.payment_attempts%ROWTYPE;
  gift public.template_instance%ROWTYPE;
  prior public.capture_events%ROWTYPE;
  outcome text := 'conflict';
BEGIN
  IF p_payment IS NULL OR p_order IS NULL OR p_event IS NULL OR p_amount IS NULL OR p_currency IS NULL THEN
    RAISE EXCEPTION 'Incomplete confirmation';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_payment, 0));
  SELECT * INTO a FROM public.payment_attempts WHERE order_id=p_order FOR UPDATE;
  IF NOT FOUND THEN RETURN 'unknown'; END IF;
  SELECT * INTO STRICT gift FROM public.template_instance WHERE id=a.instance_id FOR UPDATE;
  SELECT * INTO prior FROM public.capture_events WHERE event_id=p_event;
  IF FOUND THEN
    IF prior.order_id<>p_order OR prior.payment_id<>p_payment
      OR (p_instance IS NOT NULL AND gift.id<>p_instance)
      OR p_currency<>a.currency OR p_amount<>a.amount THEN RETURN 'conflict'; END IF;
    RETURN prior.result;
  END IF;
  IF (p_instance IS NULL OR gift.id=p_instance) AND p_currency=a.currency
     AND gift.razorpay_order_id=p_order AND p_amount>0 AND
     (a.amount=p_amount OR (a.legacy AND a.amount IS NULL AND gift.paid AND gift.payment_id=p_payment)) THEN
    IF gift.paid AND gift.payment_id=p_payment THEN
      outcome := 'paid';
    ELSIF NOT gift.paid AND a.state='pending'
      AND NOT EXISTS(SELECT 1 FROM public.template_instance WHERE payment_id=p_payment) THEN
      UPDATE public.template_instance SET paid=true,payment_id=p_payment WHERE id=gift.id;
      UPDATE public.payment_attempts SET state='captured' WHERE id=a.id;
      IF nullif(btrim(gift.email),'') IS NOT NULL THEN
        INSERT INTO public.delivery_jobs(instance_id) VALUES(gift.id) ON CONFLICT DO NOTHING;
      END IF;
      outcome := 'paid';
    END IF;
  END IF;
  INSERT INTO public.capture_events(event_id,order_id,payment_id,result)
    VALUES(p_event,p_order,p_payment,outcome);
  RETURN outcome;
END $$;
REVOKE EXECUTE ON FUNCTION public.confirm_capture(text,text,integer,text,text,uuid)
  FROM PUBLIC, anon, authenticated;
COMMIT;
