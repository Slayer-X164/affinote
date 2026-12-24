CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"template_id" text NOT NULL,
	"review" text NOT NULL,
	"stars" smallint NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"show_profile" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_user_template_unique" UNIQUE("user_id","template_id"),
	CONSTRAINT "reviews_stars_check" CHECK ("reviews"."stars" between 1 and 5),
	CONSTRAINT "reviews_text_check" CHECK ("reviews"."review" ~ '[^[:space:]]'),
	CONSTRAINT "reviews_status_check" CHECK ("reviews"."status" in ('pending', 'approved', 'rejected'))
);
--> statement-breakpoint
ALTER TABLE "reviews" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reviews_status_created_at_idx" ON "reviews" USING btree ("status","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "reviews_template_status_idx" ON "reviews" USING btree ("template_id","status");--> statement-breakpoint
DROP POLICY IF EXISTS "Anyone can read templates" ON "template_instance";--> statement-breakpoint
REVOKE SELECT ON TABLE public.template_instance FROM anon;--> statement-breakpoint
REVOKE SELECT (id, template_id, paid, data) ON TABLE public.template_instance FROM anon;