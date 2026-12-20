# Affinote purchase and delivery rollout

**Status as of 20 December 2026** — Checkout and payment reliability are implemented locally. The [release checklist](../db/README.md#checkout-cutover) covers the SQL, server settings, webhook and scheduled Worker. The owner and checkout schema migrations have been applied to the configured Supabase database. Do not reapply `checkout.sql`. The current recipient page still needs anonymous access to published gift content. After deploying the server-side reader and draining old writers, run [finalize-checkout.sql](../db/sql/finalize-checkout.sql) before starting the scheduled Worker. Real-provider staging checks and application deployment remain pending.

Guests edit locally, then sign in to save or pay. New delivery jobs use the verified Google address while delivery remains enabled. Set `CHECKOUT_DELIVERY_EMAILS=false` after the recovery and sharing checks pass. Existing jobs and contact mail continue independently. New uploads use private R2 after [bucket configuration](../cloudflare/photos/README.md). Existing ImageKit addresses remain unchanged. WhatsApp and QR sharing, the public cache rollout and load tests are deferred.

Start with Google sign-in and server-side sessions. Use the authenticated account to secure checkout, drafts and purchase history before changing payment processing. Then migrate uploads, add sharing, optimize database access and test the complete flow.

[View the system design diagram (JPEG, 4800 × 5300)](./purchase-system-design.jpeg)

## Buyer journey

1. Visitors can browse and edit without signing in. Instagram can open the landing page and recipient links. Keep the current external-browser prompt for editing and payment. Start Google sign-in in the system browser.
2. On **Continue to payment**, preserve the draft and local photos. Redirect to Google only if the buyer has no valid session. Restore the draft on return, validate it, upload missing photos and save it under the buyer's account. A cancelled login returns the buyer to editing.
3. Show the confirmed price and create a recoverable order before opening Razorpay. After a UPI app switch or closed tab, **My Gifts** shows the order as pending or ready. A pending buyer can check status without paying again.
4. Returning buyers who sign in with the Google account they used for delivery automatically see eligible previous guest purchases in **My Gifts**, even on a new phone. Provide **Find a missing gift** for exceptions.
5. After capture, show **View gift**, **Share on WhatsApp**, **Download QR card** and **Copy link** on the success page and in My Gifts. Recipients need no account. Anyone with the gift link or QR can view the gift.
6. Retire purchase emails only after cross-device recovery passes the rollout checks. Keep guest access for free claims and leave contact-form email independent.

## 1. Authenticate buyers and secure endpoints

### 1a. Implement Google sign-in and server-side sessions

**First milestone** — A guest can start Google sign-in, return to the app, read their own session and sign out. Verify this in staging before enabling checkout enforcement.

- Use the existing [Drizzle schema](../db/schema/index.ts) and [server database helper](../db/index.ts). The [baseline](../db/migrations/0000_existing_auth.sql) records the existing Supabase tables. Review the deployed policies and permissions and use additive migrations for changes. Provision the baseline tables separately in an empty staging database.
- Configure separate Google clients and Supabase credentials for staging and production. Use synthetic gifts and separate Razorpay test credentials and R2 storage as those integrations come online.
- Before enabling sign-in, record checkout completion, request latency, error rates, Worker CPU and database load for comparison after each phase.
- Add proposed routes `GET /api/auth/google`, `GET /api/auth/google/callback`, `GET /api/auth/session` and `POST /api/auth/logout`. Return only the minimal profile needed by the UI. Mark authentication and private responses `Cache-Control: private, no-store`.
- Use a Workers-compatible OIDC library, authorization code flow, state, nonce, PKCE and a fixed callback URL. Validate the ID token and identify the buyer by issuer and subject. Never match purchases by typed email alone. See [Google OIDC](https://developers.google.com/identity/openid-connect/openid-connect).
- Store revocable sessions in Supabase with expiry and rotation on login. Send only an opaque session identifier in a Secure, HttpOnly, SameSite=Lax host-only cookie. Protect writes against CSRF, validate return paths and invalidate sessions on logout. See [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
- Resolve Google identities through the unique `auth_identities(provider, provider_user_id)` pair. Use the validated Google subject as the provider user ID. Create the user and identity together in a transaction and handle concurrent callbacks. If an email belongs to a different identity, stop and require verified recovery. Reject soft-deleted accounts.
- Add shared server helpers for optional session lookup, required sign-in and resource ownership. Check the session against `sessions` on protected requests. Reject expired or revoked sessions, clear the cookie on logout and schedule expired-session cleanup.

**Pass when** repeat sign-in resolves to the same user, invalid or replayed callbacks fail, and logout or expiry immediately blocks private API access. Test on the deployed staging Worker as well as locally.

### 1b. Bind purchases to accounts and enforce access

- Inspect and import the existing `template_instance` definition before generating the owner migration. Extend the Drizzle table filter and split schema. Add a nullable `user_id` referencing `users.id` and explicitly identify pre-login guest orders at cutover. Preserve existing links and in-flight orders.
- Preserve anonymous drafts and image blobs in IndexedDB across the redirect. Handle unavailable storage before redirecting. Save signed-in drafts separately from immutable purchased snapshots. Offer resume and discard. Keep typing local and sync changed drafts on explicit save or checkout.
- Move paid-template photo selection to local previews before enforcing upload authentication. Use the R2 grant endpoint for new uploads. Make **Continue to payment** resume the saved draft after Google sign-in and handle cancellation without creating an order.
- Enforce [authorization on every request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) in [route handlers and the data access layer](https://nextjs.org/docs/app/guides/authentication). Scope private reads and writes by the session's user ID, including privileged database calls. Review RLS and direct database API grants. Never trust an owner ID, email or visitor ID supplied by the browser.

| Route or action | Server access rule |
| --- | --- |
| `/`, `/edit/[templateID]` and its local preview | Guests may browse and edit. Require sign-in to save a private draft or start a paid checkout. |
| `/payment`, `/success` and `/free-affinote` | Require the buyer's session and ownership to show paid order details. Keep free claims accessible to guests. |
| `/api/create-instance` | Resolve the template server-side. Assign the signed-in owner for paid templates. Permit validated free claims without a Google account. |
| `/api/razorpay/create-order`, `/api/razorpay/verify-order`, `/api/payment-status` | Require the session owner of the specific instance. Validate the order association during verification. |
| `/api/razorpay-webhook` | Verify Razorpay's signature on the raw body, independently of browser sessions. Continue processing orders opened before login was required. |
| `/api/history`, private drafts and My Gifts | Return only the current user's records. Replace the visitor ID lookup with paginated owner history. |
| `/api/imagekit/upload`, `/api/imagekit-auth` and `/api/photos` | Disable unused signing routes. Scope uploads to an authenticated owner or a restricted free-template guest grant. Validate files and limit requests. |
| `/v/[id]` and published media | Allow signed-out recipients with a valid published link. Expose only the gift content, keeping account, draft and payment details private. |
| `/api/get-price`, `/api/paid-users`, `/api/contact` | Keep public with input validation and rate limits. Return public pricing or aggregate data only. |

- Add **My Gifts** to the navbar with Drafts, Pending and Ready states. After a session expires during payment, prompt the buyer to sign in again and resume the existing order. Keep legacy orders recoverable through signed webhooks and phase 1c.
- Roll out the UI and server enforcement together. Verify guest editing, free claims, protected uploads, paid checkout and recipient access with direct HTTP tests. Expect 401 for missing or invalid sessions on protected APIs and 404 for resources outside the buyer's account.

**Pass when** the draft and photos survive the redirect, a second account cannot read or modify the first buyer's private records, and signed-out recipients can still open published gifts. Verify that a signed webhook can complete an in-flight payment after logout and that the buyer can recover it on a new device without returning to the original tab.

### 1c. Restore previous guest purchases on Google sign-in

**Example** — A customer used the same Gmail address for three purchases before accounts existed. They sign in with that Gmail account on a new phone. All three original gifts appear immediately, with their original links, images and purchase dates. No old device or new checkout is needed.

- **Prepare the data.** Use the guest orders marked during the phase 1b migration, including orders that were awaiting capture at cutover. Audit counts and sample the payment records before enabling automatic linking. Exclude free claims, which also use `paid=true`. Reconcile missing or conflicting payment records separately.
- **Verify the returning account.** Use the validated Google ID token on the server. Require a verified email for which [Google is authoritative](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token), such as Gmail or verified Google Workspace with a hosted-domain claim. The historical field is a delivery address entered at checkout. Let eligible mailbox holders recover the original view and share links. Require independent purchase evidence for disputed, shared or reassigned addresses and any transfer of ownership.
- **Match conservatively.** Compare the verified address with `template_instance.email` after trimming whitespace and normalizing case. Preserve the original value. Do not strip dots, plus tags or infer aliases. Use a partial index on the normalized email for unowned legacy purchases. Never accept a lookup email or owner ID from the browser.
- **Link once.** On each successful sign-in, atomically assign the server-resolved account ID to all matching, still-unowned, confirmed legacy purchases. Guard the update against concurrent claims and record the linking reason and timestamp. Keep the original instance IDs and payloads. Query history by owner ID thereafter. Repeated sign-ins must never duplicate or reassign gifts. Retry a failed recovery on the next authenticated history load and include late captures.
- **Handle exceptions privately.** For another checkout address, a third-party Google email, a typo, an ownership conflict or an uncertain payment, offer support-assisted recovery using independently verified purchase evidence. Do not reveal which addresses have purchases. A shared gift link, visitor ID or typed address alone cannot claim a purchase.

**Pass when** multiple purchases on one verified address appear on first sign-in, repeat and concurrent logins are safe, old links still open, and unmatched, unverified, unpaid, free and already-owned records stay untouched. Test a delayed capture and a failed linking transaction before retiring email.

## 2. Make payment completion reliable

Keep the phase 1 ownership checks in place. Update the Razorpay routes, payment status endpoint, checkout and success components together. Check for duplicate provider IDs and orders in progress before applying uniqueness constraints.

- Record one order attempt per provider order, including the instance, authoritative price in paise, currency and state. Reuse an active attempt on duplicate clicks. Preserve previous attempts for delayed callbacks. Check both provider and database responses before opening checkout.
- Bind verification to the server-stored order and matching instance. Verify the checkout signature using the stored order ID and the webhook signature over the raw request body. Confirm capture, order, amount and currency before unlocking. A valid checkout callback can still be pending. Follow [Razorpay checkout verification](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/).
- Use one transactional Supabase function for both paths. Deduplicate webhook events and payment IDs, mark a matching purchase paid once, and record a single pending delivery job while email is enabled. Return success for already-applied matches. Flag conflicting captures for reconciliation.
- Acknowledge webhooks after durable processing. Retry transient failures, reconcile stale orders against Razorpay and alert on unresolved captures. Handle [duplicate and out-of-order events](https://razorpay.com/docs/webhooks/best-practices/). Never downgrade a paid gift on a later failure.
- Move existing email sends outside the webhook response. Retry pending jobs with a stable delivery key and record errors. Keep the gift immediately available even when sending is delayed. Use bounded, non-overlapping status checks with backoff, stop on confirmation and offer manual refresh.

**Pass when** either handler can finish first, concurrent duplicates produce one entitlement, wrong-order and wrong-amount confirmations unlock nothing, and a closed tab or temporary database outage recovers without a second purchase.

## 3. Move new customer photos to private R2

**Implemented locally.** Configure the private bucket, server credentials, CORS and staging lifecycle before release. Only the staged copies expire automatically. Permanent files remain in place until their references have been reconciled. The upload and signing endpoints for ImageKit return HTTP 410. No database migration is needed for this phase.

- Switch the shared upload helper and both editors. Reuse the local previews from phase 1b, WebP compression and the existing two-photo Christmas limit. Upload on checkout or explicit cloud save. Preserve guest free-template uploads with narrowly scoped guest authorization.
- Issue short-lived, single-object [presigned PUT URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) for random staging keys. Restrict [CORS](https://developers.cloudflare.com/r2/buckets/cors/) to required origins and methods. Rate-limit grants and verify ownership, actual file type, size and dimensions before accepting an upload.
- Promote verified files to immutable keys when a draft is explicitly saved. For paid checkout, validate the staged upload and promote it only after the server accepts the payment capture. Persist object references. Serve photos and thumbnails through an authorized media endpoint for owners or valid published gifts. Keep expiring credentials out of stored templates and QR codes.
- Update the Christmas schema, village thumbnails, photo viewer and standard template renderers. Apply ImageKit transformations only to legacy ImageKit sources. Generate R2 thumbnails locally. Leave existing ImageKit URLs and static catalog assets intact.
- Expire abandoned staging uploads. Reconcile references before deleting unclaimed files. Protect saved drafts, pending orders and published gifts. Disable obsolete upload and signing endpoints after older clients have drained.

**Pass when** legacy and new photos work in preview and published gifts, interrupted uploads resume safely, and expired staging files cannot break a purchase.

## 4. Add WhatsApp and custom QR downloads

- Share the canonical HTTPS `/v/[id]` URL through a [WhatsApp share link](https://faq.whatsapp.com/5913398998672934) with editable text. The buyer chooses the recipient and sends it. Keep copy and native sharing fallbacks.
- Generate a scannable QR and branded PNG card in the browser. Use template artwork, optional recipient name and a short greeting. Offer QR-only download too. Keep a [clear margin around the QR](https://www.qrcode.com/en/howto/code.html) and high contrast. Encode only the recipient URL.
- Reuse the controls on paid success, My Gifts and the free claim page. Confirm that Android and iOS can scan saved and WhatsApp-compressed cards and open the same gift while signed out.

**Email retirement gate** — Demonstrate UPI recovery, legacy guest purchase linking, cross-device history and sharing in staging and a limited production rollout. Reconcile outstanding email jobs and honor delivery promises for old orders. Preserve historical delivery addresses for recovery. Then remove the required delivery-email field, API validation, success-page email claims and new delivery jobs. Keep Google sign-in and contact mail independent. Avoid introducing a new email provider for a temporary flow.

## 5. Reduce database work and cache public data

- Cache the paid count for five minutes in a shared cache and coalesce refreshes. Verify actual cache hits on OpenNext. Clarify whether the count represents paid orders or distinct paying customers, since free claims currently set `paid=true`.
- Combine the checkout instance and price reads. Cache public display pricing briefly, then verify the authoritative price at order creation. Ask the buyer to reconfirm changes.
- Use measured query plans to choose indexes for order and payment lookups, account history sorted by creation time, and stale pending orders. Avoid redundant indexes. Keep sessions, pending status, history, private media and personalized responses out of shared caches.
- Test the upload and checkout limits with shared mobile IPs. Combine account or guest limits with broader IP safeguards. Review Worker requests, CPU, Supabase compute, Redis commands and R2 operations against the actual account budgets.

## 6. Load-test, release and roll back

Use [staging load tests](https://supabase.com/docs/guides/deployment/going-into-prod) and separate browser tests. Exercise session expiry, account isolation and legacy purchase recovery under load. Test the complete path from landing through sign-in, upload, order, capture, webhook, success, history, QR and recipient view. Use realistic local provider simulations at volume and a few real Google test-user, staging R2 and Razorpay test-mode journeys. Keep bulk tests away from production, real payment rails and customer communications.

| Scenario | Proposed workload | What to measure |
| --- | --- | --- |
| Reel traffic | Ramp through 100, 1,000 and 10,000 active visitor/editor sessions | Cache hits, request volume, upload errors, Worker CPU, mobile preview performance |
| Buyers | 1,000 then 10,000 completed checkouts over 10 minutes, about 1.7 then 16.7 per second on average | Throughput, p95 latency, provider throttling, database saturation and unresolved orders |
| Burst and recovery | Short spikes, slow captures, duplicate webhooks, closed tabs, expired sessions and upload retries | Backlog drain, correct ownership and recovery after service restoration |

- Model browser think time and two photos per Christmas purchase. Use k6 for HTTP load and a small real-browser suite for UI, game rendering and QR decoding. Separate active editors from purchase throughput. If a simultaneous checkout burst is the target, run synchronized submissions at 100, 1,000 and 10,000 against isolated infrastructure with simulated providers. Record dropped iterations and stop on data inconsistencies, sustained errors or a preset spend ceiling.
- Proposed release targets are zero duplicate or missing entitlements after reconciliation, zero unauthorized reads, under 1% unexpected application errors and p95 below one second for internal APIs excluding external provider waits. Report end-to-end timings separately. Publish measured limits and costs before claiming capacity.
- Roll out by feature flag to a small cohort, then expand. On regression, pause new checkout attempts while continuing capture reconciliation, restore the previous upload path for new files, and keep both media readers. Preserve ownership checks, existing links and payment records. Retire email last.

## Checks throughout the rollout

- Set explicit sender and recipient fixtures in `components/templates/christmas-together/config.test.mjs` so the personalization test is independent of changing template defaults.
- Track checkout attempts, captures, pending age, failed uploads and recovery outcomes with internal correlation IDs. Exclude personal messages, full share URLs, tokens and photo URLs from logs.
- Start a repeatable purchase test in phase 1a. Run it after each phase, then run the full load profile in phase 6.
