# Private R2 photo storage

New uploads use the R2 S3 API. Existing ImageKit links still load directly. Keep the ImageKit account, existing files and `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` available. The app no longer needs the ImageKit signing keys. No SQL migration or backfill is needed.

## Configure before releasing the editor

1. Create a dedicated, private R2 bucket in the default jurisdiction. Leave public access, the development URL and custom domains disabled. Use separate buckets and credentials for testing and production.
2. In the bucket's [CORS settings](https://developers.cloudflare.com/r2/buckets/cors/), paste [cors.json](cors.json). It includes the production site and the two common local origins. Remove the local origins from the production bucket if local browsers should not be allowed to use its presigned URLs. Keep the exact editor origin, including the port, for each environment.
3. Add a [lifecycle rule](https://developers.cloudflare.com/r2/buckets/object-lifecycles/) that expires **only** objects with the prefix `staging/` after one day. Keep `photos/` outside every expiry rule. For example, with an authenticated Wrangler CLI and the intended bucket name in `R2_BUCKET`, run

   ```sh
   npx wrangler r2 bucket lifecycle add "$R2_BUCKET" --name expire-staging --prefix staging/ --expire-days 1
   ```

4. Create [R2 S3 credentials](https://developers.cloudflare.com/r2/api/tokens/) from the Cloudflare dashboard. Open **R2 → Overview → Manage R2 API Tokens → Create API token**, choose **Object Read & Write**, and scope the token to this bucket. Copy the Access Key ID and Secret Access Key immediately because the secret is shown once. Configure the following server variables in local `.env` and the application Worker. Use Worker secrets for the credentials. No public key or bucket binding is required.

   | Name | Value |
   | --- | --- |
   | `R2_ACCOUNT_ID` | Cloudflare account ID |
   | `R2_BUCKET` | Private bucket name |
   | `R2_ACCESS_KEY_ID` | R2 S3 access key ID |
   | `R2_SECRET_ACCESS_KEY` | R2 S3 secret access key |

5. Deploy the application as one release. Test a standard template and a Christmas gift. Confirm a draft reopens with its photos and the browser cannot read them after logout. Verify a published gift and its thumbnail open signed out. Verify an older ImageKit gift separately. Misconfigured storage blocks new photo submissions while existing ImageKit gifts and text-only submissions continue to work.

## Connect the application

For local development, copy the values into the ignored `.env` file in the repository root.

```sh
R2_ACCOUNT_ID=your-32-character-account-id
R2_BUCKET=affinote-photos-dev
R2_ACCESS_KEY_ID=your-access-key-id
R2_SECRET_ACCESS_KEY=your-secret-access-key
```

For the deployed Worker, set all four values as Worker secrets so each environment is isolated. Run these commands from the repository root after authenticating with `wrangler login` and selecting the correct Cloudflare account.

```sh
npx wrangler secret put R2_ACCESS_KEY_ID --config wrangler.toml
npx wrangler secret put R2_SECRET_ACCESS_KEY --config wrangler.toml
npx wrangler secret put R2_ACCOUNT_ID --config wrangler.toml
npx wrangler secret put R2_BUCKET --config wrangler.toml
```

Each command prompts for the value without echoing it. Repeat them for the production Worker. The account ID is visible in **Workers & Pages → Overview** or in the R2 S3 endpoint. Keep the bucket name identical to the bucket used in the CORS and lifecycle configuration. The secret key, access key and account ID are server-only values. They must not use a `NEXT_PUBLIC_` prefix or be placed in the browser bundle.

## Storage and recovery

A guest can edit locally. Saving or checking out requests five-minute [presigned PUT URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) from `POST /api/photos`. The browser sends the compressed WebP directly to staging. For Christmas, it also creates a 126 × 81 thumbnail. Each request signs the size, type and create-only condition. Never log signed URLs.

Before writing a draft or purchase, the server checks the owner, template, WebP container, dimensions and size. Draft saves promote validated uploads to immutable `photos/` objects so they can be reopened. Paid checkout keeps the upload in `staging/` while the order is unpaid, then the verified capture handler promotes it to `photos/`. The saved JSON contains stable `/api/media/<uuid>` references. Only the owner can read them directly. The recipient page adds the gift ID at render time and the media route checks that the published gift uses the exact photo. Thumbnail requests use `thumb=1`.

Staging expiry does not affect permanent copies. The service never deletes permanent photos automatically. Before removing any orphan, compare its ID with **both** `gift_drafts.data` and `template_instance.data`, including unpaid orders. Keep thumbnails with their originals and allow time for in-flight checkouts and retries. Keep the media route, its credentials and the bucket active if rolling back the editor.

Run `npm run test:checkout` for isolated upload, access and payment tests. These use simulated storage and do not contact Cloudflare.
