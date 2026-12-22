import type { Draft } from "@/components/editor/EditorLayout";
import type { Template } from "@/components/editor/fields";
import {
  slug,
  mediaRef,
  type Config,
} from "@/components/templates/christmas-together/schema";
import { Templates } from "@/data/template";

export function mapPhotos(
  template: Template,
  data: Draft,
  change: (source: string, field: string) => string,
): Draft {
  if (template.id === slug) {
    const config = data as Config;
    return {
      ...config,
      memories: config.memories.map((entry, i) => ({
        ...entry,
        photo: change(entry.photo, "memory-" + i),
      })),
    };
  }
  const result = { ...data } as Record<string, string>;
  for (const field of template.fields) {
    if (field.type === "image" && result[field.name])
      result[field.name] = change(result[field.name], field.name);
  }
  return result;
}

export function recipientPhotos<T extends Draft>(
  templateId: string,
  data: T,
  giftId: string,
): T {
  const template = Templates.find((t) => t.id === templateId.split("--")[0]);
  if (!template || !data) return data;
  return mapPhotos(template, data, (source) =>
    mediaRef.safeParse(source).success ? source + "?gift=" + giftId : source,
  ) as T;
}

// Only designated photo fields count. Pasting a private URL into a message
// cannot publish the object behind it.
export function includesPhoto(
  templateId: string,
  data: unknown,
  source: string,
) {
  const template = Templates.find((t) => t.id === templateId.split("--")[0]);
  if (!template || !data || typeof data !== "object") return false;
  if (templateId === slug) {
    const memories = (data as Config).memories;
    return (
      Array.isArray(memories) &&
      memories.some((memory) => memory?.photo === source)
    );
  }
  return template.fields.some(
    (field) =>
      field.type === "image" &&
      (data as Record<string, unknown>)[field.name] === source,
  );
}

export function photoRefs(templateId: string, data: unknown) {
  const template = Templates.find((t) => t.id === templateId.split("--")[0]);
  if (!template || !data || typeof data !== "object") return [];
  const values: unknown[] =
    templateId === slug
      ? Array.isArray((data as Config).memories)
        ? (data as Config).memories.map((memory) => memory?.photo)
        : []
      : template.fields
          .filter((field) => field.type === "image")
          .map((field) => (data as Record<string, unknown>)[field.name]);
  return [
    ...new Set(
      values
        .filter((value): value is string => typeof value === "string")
        .map((value) => mediaRef.safeParse(value))
        .filter((result) => result.success)
        .map((result) => result.data.slice("/api/media/".length)),
    ),
  ];
}
