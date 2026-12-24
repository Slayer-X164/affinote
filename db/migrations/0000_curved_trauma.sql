CREATE TYPE "public"."user_role_enum" AS ENUM('CUSTOMER', 'ADMIN');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255),
	"email" varchar(255) NOT NULL,
	"avatar" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"role" "user_role_enum" DEFAULT 'CUSTOMER' NOT NULL,
	CONSTRAINT "users_email_key" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "auth_identities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"provider_user_id" varchar(255) NOT NULL,
	"recovery_email" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_login_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "auth_identities" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "template_instance" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" text NOT NULL,
	"data" jsonb,
	"paid" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"visitor_id" text,
	"payment_id" text,
	"razorpay_order_id" text,
	"email" text,
	"user_id" uuid,
	"checkout_key" uuid,
	"legacy_guest" boolean DEFAULT false NOT NULL,
	"linked_at" timestamp with time zone,
	"link_reason" text
);
--> statement-breakpoint
ALTER TABLE "template_instance" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "gift_drafts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"template_id" text NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gift_drafts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payment_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"instance_id" uuid NOT NULL,
	"order_id" text,
	"amount" integer,
	"currency" text DEFAULT 'INR' NOT NULL,
	"state" text NOT NULL,
	"legacy" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"check_after" timestamp with time zone DEFAULT now()+interval '2 minutes' NOT NULL,
	CONSTRAINT "payment_attempts_order_id_key" UNIQUE("order_id"),
	CONSTRAINT "payment_attempts_amount_check" CHECK ("payment_attempts"."amount">0),
	CONSTRAINT "payment_attempts_currency_check" CHECK ("payment_attempts"."currency"='INR'),
	CONSTRAINT "payment_attempts_state_check" CHECK ("payment_attempts"."state" in ('creating','pending','captured','failed','review')),
	CONSTRAINT "payment_attempts_check" CHECK ("payment_attempts"."legacy" or "payment_attempts"."amount" is not null)
);
--> statement-breakpoint
ALTER TABLE "payment_attempts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "capture_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"payment_id" text NOT NULL,
	"result" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "capture_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "delivery_jobs" (
	"instance_id" uuid PRIMARY KEY NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_try" timestamp with time zone DEFAULT now() NOT NULL,
	"delivered_at" timestamp with time zone,
	"last_error" text
);
--> statement-breakpoint
ALTER TABLE "delivery_jobs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "store_config" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "store_config" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "store_visits" (
	"day" date DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata'::text))::date NOT NULL,
	"visit" uuid NOT NULL,
	"template" text NOT NULL,
	"source" text NOT NULL,
	CONSTRAINT "store_visits_pkey" PRIMARY KEY("day","visit","template")
);
--> statement-breakpoint
ALTER TABLE "store_visits" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "admin_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor" uuid NOT NULL,
	"action" text NOT NULL,
	"reference" text NOT NULL,
	"revision" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "admin_activity" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "auth_identities" ADD CONSTRAINT "auth_identities_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_instance" ADD CONSTRAINT "template_instance_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_drafts" ADD CONSTRAINT "gift_drafts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_attempts" ADD CONSTRAINT "payment_attempts_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "public"."template_instance"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "delivery_jobs" ADD CONSTRAINT "delivery_jobs_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "public"."template_instance"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_activity" ADD CONSTRAINT "admin_activity_actor_fkey" FOREIGN KEY ("actor") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "auth_identities_provider_user_id_unique_idx" ON "auth_identities" USING btree ("provider" text_ops,"provider_user_id" text_ops);--> statement-breakpoint
CREATE INDEX "auth_identities_user_id_idx" ON "auth_identities" USING btree ("user_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" USING btree ("expires_at" timestamptz_ops);--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id" uuid_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "instance_checkout_key" ON "template_instance" USING btree ("user_id","checkout_key");--> statement-breakpoint
CREATE UNIQUE INDEX "instance_payment" ON "template_instance" USING btree ("payment_id") WHERE nullif(btrim("template_instance"."payment_id"),'') is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "instance_order" ON "template_instance" USING btree ("razorpay_order_id") WHERE nullif(btrim("template_instance"."razorpay_order_id"),'') is not null;--> statement-breakpoint
CREATE INDEX "instance_history" ON "template_instance" USING btree ("user_id","created_at" DESC NULLS LAST,"id" DESC);--> statement-breakpoint
CREATE INDEX "template_instance_user_id_idx" ON "template_instance" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "template_instance_unowned_email_idx" ON "template_instance" USING btree (lower(btrim("email"))) WHERE "template_instance"."user_id" is null and "template_instance"."paid";--> statement-breakpoint
CREATE INDEX "template_instance_paid_idx" ON "template_instance" USING btree ("paid");--> statement-breakpoint
CREATE INDEX "template_instance_created_at_idx" ON "template_instance" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "template_instance_template_id_idx" ON "template_instance" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "gift_draft_owner" ON "gift_drafts" USING btree ("user_id","updated_at" DESC);--> statement-breakpoint
CREATE UNIQUE INDEX "active_attempt" ON "payment_attempts" USING btree ("instance_id") WHERE "payment_attempts"."state" in ('creating','pending','captured','review');--> statement-breakpoint
CREATE INDEX "due_attempt" ON "payment_attempts" USING btree ("check_after") WHERE "payment_attempts"."state" in ('creating','pending');--> statement-breakpoint
REVOKE ALL ON TABLE public.template_instance, public.gift_drafts, public.payment_attempts, public.capture_events, public.delivery_jobs, public.store_config, public.admin_activity, public.store_visits FROM PUBLIC;--> statement-breakpoint
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.users FROM PUBLIC;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE public.template_instance, public.gift_drafts, public.payment_attempts, public.capture_events, public.delivery_jobs, public.store_config, public.admin_activity, public.store_visits FROM anon;
    REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.users FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE public.template_instance, public.gift_drafts, public.payment_attempts, public.capture_events, public.delivery_jobs, public.store_config, public.admin_activity, public.store_visits FROM authenticated;
    REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.users FROM authenticated;
  END IF;
END $$;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    GRANT SELECT (id, template_id, paid, data) ON public.template_instance TO anon;
  END IF;
END $$;--> statement-breakpoint
CREATE POLICY "Anyone can read templates" ON public.template_instance AS PERMISSIVE FOR SELECT TO anon USING (paid IS TRUE);--> statement-breakpoint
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
END $$;--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION public.confirm_capture(text,text,integer,text,text,uuid) FROM PUBLIC;