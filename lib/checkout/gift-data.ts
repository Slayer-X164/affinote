import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { Templates } from "@/data/template";
import {
  mediaRef,
  configSchema,
  draftSchema,
  slug,
} from "@/components/templates/christmas-together/schema";
import { fieldError, type Template } from "@/components/editor/fields";
import { ensurePhoto, photoOwner, validatePhoto } from "@/lib/media/r2";
import { RequestError } from "./access";

export function templateFor(id: unknown) {
  if(typeof id !== 'string' || !/^[a-z0-9_]+(?:-[a-z0-9_]+)*(?:--[a-f0-9]{16})?$/.test(id)) throw new RequestError(404,"Template not found.");
  const template = Templates.find((t) => t.id === id.split('--')[0] && (id===t.id||(!t.isFree&&t.id!==slug)));
  if (!template) throw new RequestError(404, "Template not found.");
  return {...template,id};
}
function uploadFolder(template: Template, owner?: string) {
  const key = owner
    ? createHash("sha256").update(owner).digest("hex").slice(0, 32)
    : "free";
  return "/template-images/" + key + "/" + template.id;
}
export async function giftData(
  template: Template,
  raw: unknown,
  owner?: string,
  partial = false,
  promotePhotos = true,
) {
  const data = z.record(z.string(), z.unknown()).parse(raw);
  const uploads = new Set<string>();
  function photo(value: string) {
    if (mediaRef.safeParse(value).success) {
      uploads.add(value.slice("/api/media/".length));
      return;
    }
    if (
      template.id === slug &&
      /^\/christmas-together\/postcard[1-3]\.png$/.test(value)
    )
      return;
    // Keep photos saved by the previous owner-scoped ImageKit uploader.
    const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.replace(
      /\/$/,
      "",
    );
    const prefix = endpoint + uploadFolder(template, owner) + "/";
    if (
      !endpoint ||
      !value.startsWith(prefix) ||
      !/^[a-zA-Z0-9_-]+\.webp$/.test(value.slice(prefix.length))
    )
      throw new RequestError(400, "Choose your photo again.");
  }
  async function finalizeMedia() {
    if (!uploads.size) return;
    const scope = await photoOwner(owner);
    // At most five standard photos, or two Christmas photos plus thumbnails.
    await Promise.all(
      [...uploads].map(async (id) => {
        const save = promotePhotos ? ensurePhoto : validatePhoto;
        await save(id, template.id, scope, false);
        if (template.id === slug) await save(id, template.id, scope, true);
      }),
    );
  }
  if (template.id === slug) {
    if (!Array.isArray(data.memories) || data.memories.length > 2)
      throw new RequestError(400, "Choose up to two memories.");
    const config = (partial ? draftSchema : configSchema).parse(data);
    for (const memory of config.memories) photo(memory.photo);
    await finalizeMedia();
    return config;
  }
  const cleaned: Record<string, string> = {};
  for (const field of template.fields) {
    const value = z
      .string()
      .max(5000)
      .parse(data[field.name] ?? "");
    if (!partial && !value.trim())
      throw new RequestError(400, "Complete all gift fields.");
    const error = fieldError(field, value);
    if (error) throw new RequestError(400, error);
    if (field.type === "image" && value) photo(value);
    cleaned[field.name] = value;
  }
  await finalizeMedia();
  return cleaned;
}
