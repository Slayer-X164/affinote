# Drizzle and Supabase

Production Worker requests use the `HYPERDRIVE` binding in `wrangler.toml`. The deployed Worker gets its connection string from Cloudflare at runtime.

Keep `DATABASE_URL` in `.env` for local Node development, Drizzle commands and tests. Run `npm run build` and then `npm run preview` to test the Worker. The preview script passes `DATABASE_URL` to Wrangler before OpenNext starts. To use a separate preview database, set `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` in your shell, `.env.local` or `.env`. **Preview reads and writes go to the selected database.** Use a development database when testing changes.

Local Supabase connections use [Supabase's public CA](https://supabase.com/docs/guides/platform/ssl-enforcement) in `db/supabase-ca.crt`. In preview, Wrangler's local proxy handles TLS. For deployment, OpenNext initializes the same proxy to inspect bindings, using an unused loopback URL so the build does not need database credentials.

Import `withDb` from `@/db` in server code. It opens a connection for the callback and closes it afterward. Use `db.transaction` inside the callback for atomic updates.

```ts
import { withDb } from "@/db";

const user = await withDb((db) =>
  db.query.users.findFirst({
    columns: { id: true, role: true },
    where: (users, { eq }) => eq(users.id, userId),
  }),
);
```

The split schema covers identity, sessions, template instances, private drafts, payment attempts, capture events and delivery jobs. Maintain each table in its own file under `db/schema/` and export it from `index.ts`.

- `npm run db:pull` writes a fresh copy of the database definitions into the ignored `.drizzle/` folder for review. Copy intentional changes into the split source files.
- `npm run db:generate` compares the split definitions with the previous snapshot and writes SQL migrations and snapshots under `db/migrations/`. Commit these files.
- `npm run db:migrate` applies pending SQL migrations to the database selected by `DATABASE_URL`.
- `npm run db:check` checks migration history consistency.

Migration `0000` records the pulled 11-table Supabase schema. Migration `0001` brings it to the checked-in TypeScript schema by creating `reviews` and retiring the legacy anonymous read policy on `template_instance`.

On a new, empty Supabase database, `npm run db:migrate` applies both migrations. The current Supabase database already has Drizzle history; `0000` is timestamped at its latest existing migration so Drizzle skips that baseline, while `0001` is pending. Do not execute `0000`'s SQL or add/remove migration-history rows manually. Migration `0001` creates `reviews` and removes the old anonymous read policy. Before applying it to an existing database, verify the server-side reader is active and complete the applicable checkout finalization/reconciliation steps below; test on staging first. The `0000` timestamp is specific to the current database history and must be resynchronized before adopting a different database.

The scripts under `db/sql/` document one-time production rollout and data-reconciliation steps for databases that predate this migration history. They are not applied by `db:migrate` and should not be replayed on a new database.

## Gift ownership rollout

1. [Prepare the existing table](sql/template-instance-owner.sql) with a nullable owner referencing `users.id`, an owner index and a partial index for matching unowned purchases. The script is safe to repeat and does not assign owners.
2. Deploy the server-side recipient page with `SUPABASE_URL` and `SUPABASE_SECRET_KEY` available only on the server. Verify that a paid `/v/[id]` link opens while signed out and that unpaid content stays private.
3. If the reader is deployed first, [retire anonymous table reads](sql/retire-anonymous-instance-reads.sql) after verifying it. For a database-first release, use [finalize-checkout.sql](sql/finalize-checkout.sql) after deployment instead. It also imports orders written during the transition. Check that anonymous table queries fail and shared links still open.

After the checkout migration, Google sign-in links eligible Gmail and Google Workspace purchases. The server records the Google-authoritative address in `auth_identities.recovery_email` so history and dashboard requests can retry failed claims or pick up late captures. Existing Gmail sessions can also retry. Recovery matches trimmed, case-insensitive addresses on unowned paid rows with both payment and order references. It preserves the original email, gift content and URL. Third-party addresses without a Google hosted-domain claim, conflicting accounts and incomplete payment records require separate review.

## Checkout cutover

Use separate staging credentials, a backup and synthetic orders first. The checkout release needs both the SQL and updated application. The SQL scripts are explicit migrations for an existing Supabase installation. Do not apply a second generated migration for these tables.

1. Prepare the owner column as described above. Keep webhook retries enabled. When the current anonymous reader is still active, the migration narrows its existing access to four fields on published rows only. The old reader can still enumerate published gift content until step 5. Deploy the server reader promptly.
2. Review duplicate nonblank payment and order IDs, historical delivery addresses, paid rows lacking payment evidence and orders still in progress. Resolve conflicting identifiers with Razorpay before proceeding. The migration fails atomically on duplicates. Check the existing catalog has one price in rupees per template ID.
3. Apply [checkout.sql](sql/checkout.sql) **once** with a database administrator. It flags unowned historical orders with delivery addresses, preserves their IDs, imports provider orders and creates the confirmation function. The server database role must be able to read and write the protected tables and execute the function. Keep those permissions away from browser roles. The migration records the existing paid flag without independently verifying historical captures with Razorpay.
4. Configure the app using [.env.example](../.env.example). Set the canonical origin, Google credentials, database and Supabase secrets, Upstash, the legacy ImageKit URL endpoint, [private R2 uploads](../cloudflare/photos/README.md), Resend and matching Razorpay key pair, public key ID and separate webhook signing secret. Use a strong random server-only `CHECKOUT_CRON_SECRET` shared with the scheduled Worker. Set `CHECKOUT_PAUSED=true` while checking the deployment. Deploy the app and configure Razorpay to send `payment.captured` and `order.paid` to `/api/razorpay-webhook`. Enable automatic capture in the provider account.
5. Verify the server-side recipient reader and drain old writers. Run [finalize-checkout.sql](sql/finalize-checkout.sql) before starting reconciliation. It removes anonymous access and catches up any guest orders or late confirmations written by the previous release. Verify anonymous table access fails and published links still work. Investigate any replaced pending order with Razorpay before finalizing.
6. Configure the [maintenance Worker](../workers/checkout-maintenance/wrangler.toml) separately. Match its service binding and request hostname to the target environment before deploying. The checked-in binding names the production app. Set its secret using `wrangler secret put CHECKOUT_CRON_SECRET --config workers/checkout-maintenance/wrangler.toml`. Deploy with `wrangler deploy --config workers/checkout-maintenance/wrangler.toml`. The [cron trigger](https://developers.cloudflare.com/workers/configuration/cron-triggers/) calls the app once per minute via a [service binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/). An external scheduler can instead POST to `/api/internal/checkout-maintenance` with the same secret as a bearer token. Use one scheduler per environment.
7. Verify the scheduled handler, authorized uploads, signed-out published links and cross-account denial. Unpause staging and test Google sign-in and cancellation, saving and resuming photos, Razorpay test payments, closing the tab during UPI, duplicate webhooks, legacy recovery and sign-in from a second device. Only unpause production after checking the cutover there. Monitor failed scheduled invocations, the age of due attempts and unsent jobs. No production capacity is assumed.

### Recovery and rollback

- `CHECKOUT_PAUSED=true` stops paid snapshot creation and order initiation while leaving verification, webhooks, recovery, draft saves and existing links online. Keep the new capture handler running during rollback. Restoring the old writer would bypass the reservation and owner checks.
- A receipt is reserved before calling Razorpay. A timeout leaves it reserved. The scheduled job searches the original creation window for a single matching receipt and verifies amount and currency. A missing or ambiguous match, or a window containing 500 or more orders, requires review. Check Razorpay against the attempt UUID before releasing an unresolved reservation. Never ask a buyer to pay again while a capture is uncertain.
- Review `capture_events` with result `conflict` and logs for `capture_conflict`, `legacy_order_conflict`, `reconciliation_required` and `stale_order`. Verify legacy amounts using the original order and its instance UUID receipt. Scheduled runs check up to five attempts and five delivery jobs and clear up to 500 expired sessions. This is a bounded starting configuration. Monitor backlog before raising traffic.
- Delivery stays enabled by default during the staged rollout. The account email comes from the verified session. The editor has no email field. After purchase recovery and sharing are proven, set `CHECKOUT_DELIVERY_EMAILS=false` to omit delivery addresses on new snapshots. Existing promises stay queued. Delivery retries use the same Resend idempotency key per gift. Investigate undelivered jobs with eight attempts before any manual resend.
- Run `npm run test:checkout` for local Postgres migration, route and scheduler tests. Provider responses, mail and rate limits are simulated. The suite intentionally generates rejection and retry logs. Run `node --test components/editor/editor.test.mjs components/templates/christmas-together/config.test.mjs` for the editor and Christmas configuration checks on a Node version with TypeScript support.

## Admin panel

Apply [admin.sql](sql/admin.sql) after the checkout schema on each database before deploying the app. This migration creates three tables with RLS and removes direct browser writes to the price and user tables. The application uses the existing trusted Postgres connection. Keep the server credentials private.

Google sign-in sends active accounts with the `ADMIN` role in `public.users` to `/admin` and customers to `/dashboard`. Signing in during checkout returns either role to the editor, payment or success page. Admins can open their personal dashboard from the account menu. Role changes are managed in Supabase and checked against the current database session on each admin request. The storefront URL in NEXT_PUBLIC_BASE_URL must match the origin used for saves.

Templates reuse an existing standard renderer. The first part of a variant ID identifies its renderer and the suffix distinguishes its price, published state and purchase history. Unpublishing hides the item and blocks new purchases while retaining paid links. Store settings apply to new orders. Deployment flags can still pause checkout or disable delivery. Publishing the homepage saves a revision in admin_activity. Drafts stay separate from the live configuration.

Reporting uses India Standard Time. The hero and dashboard Total Orders share a five-minute cache and count each paid gift with a nonblank payment ID once, including guest purchases without order IDs. The Orders list also shows pending and failed attempts. Revenue includes paid gifts with a payment ID whether or not an order ID was stored. When attempts exist, only the captured attempt contributes revenue. Guest imports use the gift creation date because their attempt timestamps reflect the migration. Reports prefer the amount recorded in paise and mark estimates based on catalog prices when that amount is missing. The first price change in the admin panel preserves the previous price in `store_config` for those estimates. Estimates never change checkout or payment records. Gifts with no available price are excluded from revenue.

Conversion counts distinct daily tab visits that led to a paid checkout divided by tracked visits. Matching uses the tab identifier, design and checkout creation day in IST. Orders that predate this tracking or lack a matching visit still contribute to sales. The log view combines admin history, payment and delivery records, and account creation events. It refreshes every 30 seconds while live on the first page.
