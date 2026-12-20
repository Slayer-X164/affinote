import "server-only";
import { AwsClient } from "aws4fetch";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { RequestError, uuid } from "@/lib/checkout/access";
import { validWebP } from "./webp";

export const maxPhotoBytes = 512 * 1024;
export const maxThumbBytes = 32 * 1024;

function bucket() {
  const {
    R2_ACCOUNT_ID: account,
    R2_BUCKET: name,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
  } = process.env;
  if (
    !account ||
    !/^[a-f0-9]{32}$/i.test(account) ||
    !name ||
    !/^[a-z0-9-]{3,63}$/.test(name) ||
    !accessKeyId ||
    !secretAccessKey
  )
    throw new RequestError(
      503,
      "Photo uploads are unavailable. Please try again later.",
    );
  const client = new AwsClient({
    accessKeyId,
    secretAccessKey,
    region: "auto",
    service: "s3",
    retries: 1,
  });
  const base = "https://" + account + ".r2.cloudflarestorage.com/" + name + "/";
  return {
    async grant(key: string, size: number) {
      const signed = await client.sign(base + key + "?X-Amz-Expires=300", {
        method: "PUT",
        headers: {
          "Content-Type": "image/webp",
          "Content-Length": String(size),
          "If-None-Match": "*",
        },
        aws: { signQuery: true, allHeaders: true },
      });
      return signed.url;
    },
    async request(key: string, init: RequestInit = {}) {
      const response = await client.fetch(base + key, {
        ...init,
        cache: "no-store",
        // Reject redirects below without forwarding the signed request.
        redirect: "manual",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok && response.status !== 404 && response.status !== 412) {
        console.error(
          "photo_storage_failed",
          init.method ?? "GET",
          response.status,
        );
        throw new RequestError(
          503,
          "Couldn’t reach photo storage. Please retry.",
        );
      }
      return response;
    },
  };
}

// Paid photos belong to an account. A guest may only finish their own
// uploads for a free template from the browser that requested the grant.
export async function photoOwner(userId?: string, issue = false) {
  let identity = "user:" + userId;
  if (!userId) {
    const jar = await cookies();
    let guest = jar.get("gift_upload")?.value;
    if (!uuid.safeParse(guest).success) {
      if (!issue)
        throw new RequestError(422, "Photo upload expired. Please retry.");
      guest = crypto.randomUUID();
      jar.set("gift_upload", guest, {
        httpOnly: true,
        sameSite: "lax",
        path: "/api",
        maxAge: 86400,
        secure: process.env.NEXT_PUBLIC_BASE_URL?.startsWith("https:"),
      });
    }
    identity = "guest:" + guest;
  }
  return createHash("sha256").update(identity).digest("hex");
}

function fileName(id: string, thumb: boolean) {
  return id + (thumb ? ".thumb.webp" : ".webp");
}

export async function grantPhoto(
  template: string,
  owner: string,
  size: number,
  thumbSize?: number,
) {
  const store = bucket();
  const id = crypto.randomUUID();
  const prefix = "staging/" + owner + "/" + template + "/";
  const upload = await store.grant(prefix + fileName(id, false), size);
  const thumbnail = thumbSize
    ? await store.grant(prefix + fileName(id, true), thumbSize)
    : undefined;
  return { ref: "/api/media/" + id, upload, thumbnail };
}

function assertOwner(response: Response, owner: string, template: string) {
  if (
    response.headers.get("x-amz-meta-owner") !== owner ||
    response.headers.get("x-amz-meta-template") !== template
  )
    throw new RequestError(400, "Choose your photo again.");
}

async function stagedBytes(
  owner: string,
  template: string,
  id: string,
  thumb: boolean,
) {
  const staged = await bucket().request(
    "staging/" + owner + "/" + template + "/" + fileName(id, thumb),
  );
  if (staged.status === 404)
    throw new RequestError(422, "Photo upload expired. Please retry.");
  const size = Number(staged.headers.get("content-length"));
  if (
    !staged.ok ||
    staged.headers.get("content-type") !== "image/webp" ||
    !size ||
    size > (thumb ? maxThumbBytes : maxPhotoBytes)
  ) {
    await staged.body?.cancel();
    throw new RequestError(400, "Invalid photo upload.");
  }
  const bytes = await staged.arrayBuffer();
  if (bytes.byteLength !== size || !validWebP(bytes, thumb))
    throw new RequestError(400, "Choose a valid WebP photo.");
  return bytes;
}

// Paid checkout validates the staged object without making it permanent. The
// capture handler promotes it after the provider confirms payment.
export async function validatePhoto(
  id: string,
  template: string,
  owner: string,
  thumb: boolean,
) {
  await stagedBytes(owner, template, id, thumb);
}

// Validate the exact bytes that will become permanent. A client can only
// write to staging. Retries and draft reuse cannot overwrite a saved photo.
export async function ensurePhoto(
  id: string,
  template: string,
  owner: string,
  thumb: boolean,
) {
  const store = bucket();
  const name = fileName(id, thumb);
  const finalKey = "photos/" + name;
  const current = await store.request(finalKey, { method: "HEAD" });
  if (current.ok) return assertOwner(current, owner, template);
  if (current.status !== 404) throw new Error("Unexpected storage response");
  const bytes = await stagedBytes(owner, template, id, thumb);
  const written = await store.request(finalKey, {
    method: "PUT",
    headers: {
      "Content-Type": "image/webp",
      "If-None-Match": "*",
      "x-amz-meta-owner": owner,
      "x-amz-meta-template": template,
    },
    body: bytes,
  });
  if (written.status === 412) {
    const existing = await store.request(finalKey, { method: "HEAD" });
    if (existing.ok) return assertOwner(existing, owner, template);
  }
  if (!written.ok) throw new Error("Could not save photo");
}

export async function readPhoto(id: string, thumb: boolean) {
  return bucket().request("photos/" + fileName(id, thumb));
}
