-- After deploying the server-only recipient reader and draining the old
-- checkout writers. Run before enabling reconciliation or new checkout.
BEGIN;
SET LOCAL lock_timeout = '3s';
LOCK TABLE public.template_instance IN SHARE ROW EXCLUSIVE MODE;
DROP POLICY IF EXISTS "Anyone can read templates" ON public.template_instance;
REVOKE SELECT ON public.template_instance FROM anon;
REVOKE SELECT (id,template_id,paid,data) ON public.template_instance FROM anon;

-- Capture guest orders created between the schema and application releases.
-- The old checkout could replace an unpaid order on a retry.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.payment_attempts a JOIN public.template_instance g ON g.id=a.instance_id
    WHERE a.legacy AND a.state='pending' AND a.order_id IS DISTINCT FROM g.razorpay_order_id
  ) THEN
    RAISE EXCEPTION 'Reconcile replaced pending orders before finalizing';
  END IF;
END $$;

INSERT INTO public.payment_attempts(instance_id,order_id,legacy,state)
SELECT g.id,g.razorpay_order_id,true,CASE WHEN g.paid THEN 'captured' ELSE 'pending' END
FROM public.template_instance g
WHERE g.checkout_key IS NULL AND nullif(btrim(g.razorpay_order_id),'') IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.payment_attempts a
                  WHERE a.instance_id=g.id AND a.order_id=g.razorpay_order_id);

UPDATE public.payment_attempts a SET state='captured'
FROM public.template_instance g
WHERE g.id=a.instance_id AND g.razorpay_order_id=a.order_id
  AND a.legacy AND a.state='pending' AND g.paid;

UPDATE public.template_instance SET legacy_guest=true
WHERE checkout_key IS NULL AND user_id IS NULL AND NOT legacy_guest
  AND email IS NOT NULL AND nullif(btrim(razorpay_order_id),'') IS NOT NULL;
COMMIT;
