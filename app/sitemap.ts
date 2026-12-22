import type { MetadataRoute } from "next";
import {storefront} from "@/lib/admin/store";
export const dynamic="force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
 const {items:Templates}=await storefront();
  const baseUrl = "https://affinote.site";

  const staticRoutes = ["", "/privacy", "/terms", ...Templates.map(({ id }) => `/edit/${id}`)];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
