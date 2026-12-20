import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next auto-externalizes `pg`; OpenNext/Workers cannot load that external
  // module at runtime, so keep the driver in the server bundle.
  transpilePackages: ["pg"],
  // Let OpenNext select pg-cloudflare's workerd export. Next's Node build
  // otherwise bundles an empty stub in place of CloudflareSocket.
  serverExternalPackages: ["pg-cloudflare"],
  outputFileTracingIncludes: {
    "/*": ["./node_modules/pg-cloudflare/dist/index.js"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "media.tenor.com" },
      { protocol: "https", hostname: "ik.imagekit.io" },
    ],
  },

  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};

export default nextConfig;
