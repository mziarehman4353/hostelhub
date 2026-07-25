import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
};

// next-pwa injects a Webpack configuration incompatible with Next.js 16's
// default Turbopack build. The manifest keeps the app installable for now.
export default nextConfig;
