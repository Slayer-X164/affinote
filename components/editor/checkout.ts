import { mapPhotos } from "@/lib/media/references";
import type { Draft } from "./EditorLayout";
import type { Template } from "./fields";
import {
  slug,
  mediaRef,
} from "@/components/templates/christmas-together/schema";

export type Intent = "checkout" | "save";
export type Snapshot = {
  templateId: string;
  draft: Draft;
  intent: Intent;
  checkoutKey: string;
  draftId?: string;
  dashboard: boolean;
  owner?: string;
};
type LocalRecord = Snapshot & { created: number; photos: Record<string, Blob> };

async function storage<T>(action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("affinote-checkout", 1);
    open.onupgradeneeded = () => {
      const store = open.result.createObjectStore("pending");
      store.createIndex("created", "created");
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => resolve(open.result);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction("pending", "readwrite");
      const store = tx.objectStore("pending");
      const expired = store
        .index("created")
        .openCursor(IDBKeyRange.upperBound(Date.now() - 86400000));
      expired.onsuccess = () => {
        const cursor = expired.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
      const request = action(store);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function preserve(template: Template, snapshot: Snapshot) {
  const photos: Record<string, Blob> = {};
  const pending: Promise<void>[] = [];
  mapPhotos(template, snapshot.draft, (src, field) => {
    if (src.startsWith("blob:"))
      pending.push(
        fetch(src)
          .then((r) => r.blob())
          .then((blob) => {
            photos[field] = blob;
          }),
      );
    return src;
  });
  await Promise.all(pending);
  const key = crypto.randomUUID();
  const record: LocalRecord = { ...snapshot, photos, created: Date.now() };
  try {
    await storage((s) => s.add(record, key));
  } catch {
    throw new Error(
      "Enable browser storage to keep your edits while signing in.",
    );
  }
  return key;
}

export async function restore(
  template: Template,
  key: string,
  preview: (blob: Blob) => string,
) {
  const record: LocalRecord | undefined = await storage((s) => s.get(key));
  if (
    !record ||
    record.templateId !== template.id ||
    record.created < Date.now() - 86400000
  )
    throw new Error(
      "This local draft expired. Check My Gifts for saved gifts.",
    );
  record.draft = mapPhotos(template, record.draft, (src, field) =>
    record.photos[field] ? preview(record.photos[field]) : src,
  );
  return record;
}
export function forget(key: string) {
  return storage((s) => s.delete(key));
}

export class SignInRequired extends Error {}
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...init });
  if (response.status === 401) throw new SignInRequired();
  const result = await response.json();
  if (response.status === 422) throw new UploadExpired(result.error);
  if (!response.ok)
    throw new Error(result.error || "Unable to save. Try again.");
  return result;
}

export class UploadExpired extends Error {}

async function thumbnail(photo: Blob) {
  const image = await createImageBitmap(photo);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 126;
    canvas.height = 81;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Couldn’t create a photo preview.");
    const scale = Math.max(
      canvas.width / image.width,
      canvas.height / image.height,
    );
    const w = image.width * scale,
      h = image.height * scale;
    ctx.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob?.type === "image/webp"
            ? resolve(blob)
            : reject(new Error("Couldn’t create a photo preview.")),
        "image/webp",
        0.82,
      ),
    );
  } finally {
    image.close();
  }
}

async function put(url: string, file: Blob) {
  try {
    const res = await fetch(url, {
      method: "PUT",
      body: file,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "image/webp", "If-None-Match": "*" },
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) throw new Error();
  } catch {
    throw new Error(
      "Photo upload interrupted. Your edits are here. Try again.",
    );
  }
}

export async function uploadPhotos(
  template: Template,
  draft: Draft,
  cache: Map<string, string>,
) {
  const fields = new Map<string, string>();
  mapPhotos(template, draft, (src, field) => {
    if (src.startsWith("blob:")) fields.set(src, field);
    return src;
  });
  for (const [src, field] of fields) {
    if (cache.has(src)) continue;
    const blob = await (await fetch(src)).blob();
    const thumb = template.id === slug ? await thumbnail(blob) : undefined;
    const grant = await request<{
      ref: string;
      upload: string;
      thumbnail?: string;
    }>("/api/photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        template: template.id,
        field,
        size: blob.size,
        thumbSize: thumb?.size,
      }),
    });
    if (!mediaRef.safeParse(grant.ref).success || (thumb && !grant.thumbnail))
      throw new Error("Couldn’t prepare photo upload.");
    await put(grant.upload, blob);
    if (thumb && grant.thumbnail) await put(grant.thumbnail, thumb);
    cache.set(src, grant.ref);
  }
  return mapPhotos(template, draft, (src) => cache.get(src) ?? src);
}
