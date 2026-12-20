import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next auto-externalizes `pg`; OpenNext/Workers cannot load that external
  // module at runtime, so keep the driver in the server bundle.
  transpilePackages: ["pg"],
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
