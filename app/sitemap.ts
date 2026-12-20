import type { MetadataRoute } from "next";
import { Templates } from "@/data/template";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://affinote.site";

  const staticRoutes = ["", "/privacy", "/terms", ...Templates.map(({ id }) => `/edit/${id}`)];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
