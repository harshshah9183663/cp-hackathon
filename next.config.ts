import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["music-metadata"],
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;
