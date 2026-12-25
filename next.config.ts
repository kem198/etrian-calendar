import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 開発サーバーを LAN や ngrok 経由で実機から開くための許可。本番には効かない
  allowedDevOrigins: ["192.168.*.*", "*.ngrok-free.app"],
};

export default nextConfig;
