import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/v/",        
          "/payment",
          "/api/", "/admin",
        ],
      },
    ],
    sitemap: "https://affinote.site/sitemap.xml",
  };
}
