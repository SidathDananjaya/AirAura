import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // A stray package-lock.json in the home folder would otherwise be picked as the workspace root.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
