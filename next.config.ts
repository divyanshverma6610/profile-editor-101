import type { NextConfig } from "next";
// @ts-expect-error The build helper is a native Node ES module.
import { buildWorker } from "./scripts/build-worker.mjs";

const nextConfig: NextConfig = {
  devIndicators: false,
  compiler: {
    runAfterProductionCompile: async ({ distDir }) => { await buildWorker(distDir); },
  },
  async headers() {
    return ["/sw.js", "/manifest.json"].map(source => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
    }));
  },
};
export default nextConfig;
